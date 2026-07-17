import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import type { LogEvent } from "../../sdk/src/index.ts";
import { createSqliteSink } from "../../sdk/src/index.ts";

let db: Database.Database | null = null;
let dataDir = "./data";
const seenEventIds = new Set<string>();

export function getDataDir() {
  return dataDir;
}

export function initStore(dir: string) {
  dataDir = dir;
  fs.mkdirSync(dir, { recursive: true });
  const dbPath = path.join(dir, "obs.sqlite");
  db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS log_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ts INTEGER NOT NULL,
      level TEXT NOT NULL,
      category TEXT NOT NULL,
      traceId TEXT DEFAULT '',
      appId TEXT NOT NULL,
      module TEXT,
      projectId INTEGER,
      vendorId TEXT,
      model TEXT,
      message TEXT NOT NULL,
      errorFingerprint TEXT,
      payload TEXT,
      taskId INTEGER,
      refs TEXT,
      eventId TEXT
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_log_events_eventId ON log_events(eventId) WHERE eventId IS NOT NULL AND eventId != '';
    CREATE INDEX IF NOT EXISTS idx_log_events_ts ON log_events(ts DESC);
    CREATE INDEX IF NOT EXISTS idx_log_events_trace ON log_events(traceId);
    CREATE INDEX IF NOT EXISTS idx_log_events_fp ON log_events(errorFingerprint);
    CREATE INDEX IF NOT EXISTS idx_log_events_level_cat_ts ON log_events(level, category, ts DESC);
    CREATE INDEX IF NOT EXISTS idx_log_events_app ON log_events(appId, ts DESC);
    CREATE VIRTUAL TABLE IF NOT EXISTS log_events_fts USING fts5(message, payload, content='log_events', content_rowid='id');
  `);
  return db;
}

export function getDb() {
  if (!db) throw new Error("store not initialized");
  return db;
}

function insertOne(database: Database.Database, event: LogEvent) {
  if (event.eventId) {
    if (seenEventIds.has(event.eventId)) return { inserted: false };
    const existing = database.prepare("SELECT id FROM log_events WHERE eventId = ?").get(event.eventId);
    if (existing) {
      seenEventIds.add(event.eventId);
      return { inserted: false };
    }
  }
  const refs = event.refs || event.entityRefs;
  const info = database
    .prepare(
      `INSERT INTO log_events (ts, level, category, traceId, appId, module, projectId, vendorId, model, message, errorFingerprint, payload, taskId, refs, eventId)
       VALUES (@ts, @level, @category, @traceId, @appId, @module, @projectId, @vendorId, @model, @message, @errorFingerprint, @payload, @taskId, @refs, @eventId)`,
    )
    .run({
      ts: event.ts,
      level: event.level,
      category: event.category,
      traceId: event.traceId || "",
      appId: event.appId,
      module: event.module || null,
      projectId: event.projectId ?? null,
      vendorId: event.vendorId || null,
      model: event.model || null,
      message: event.message,
      errorFingerprint: event.errorFingerprint || null,
      payload: event.payload ? JSON.stringify(event.payload) : null,
      taskId: event.taskId ?? null,
      refs: refs ? JSON.stringify(refs) : null,
      eventId: event.eventId || null,
    });
  if (event.eventId) seenEventIds.add(event.eventId);
  try {
    database
      .prepare(`INSERT INTO log_events_fts(rowid, message, payload) VALUES (?, ?, ?)`)
      .run(info.lastInsertRowid, event.message, event.payload ? JSON.stringify(event.payload) : "");
  } catch {
    /* fts optional */
  }
  return { inserted: true, id: Number(info.lastInsertRowid) };
}

export function insertEvents(events: LogEvent[]) {
  const database = getDb();
  const tx = database.transaction((batch: LogEvent[]) => {
    let accepted = 0;
    let skipped = 0;
    for (const e of batch) {
      const r = insertOne(database, e);
      if (r.inserted) accepted += 1;
      else skipped += 1;
    }
    return { accepted, skipped };
  });
  return tx(events);
}

export function createDbSink() {
  return createSqliteSink(
    async (event) => {
      insertEvents([event]);
    },
    true,
    async (events) => {
      insertEvents(events);
    },
  );
}

export interface LogQuery {
  level?: string;
  category?: string;
  vendorId?: string;
  model?: string;
  traceId?: string;
  appId?: string;
  projectId?: number;
  keyword?: string;
  from?: number;
  to?: number;
  limit?: number;
  offset?: number;
  includePayload?: boolean;
}

export function queryLogs(q: LogQuery) {
  const database = getDb();
  const limit = Math.min(q.limit ?? 50, 200);
  const offset = q.offset ?? 0;
  const where: string[] = [];
  const params: Record<string, unknown> = {};

  if (q.level) {
    where.push("level = @level");
    params.level = q.level;
  }
  if (q.category) {
    where.push("category = @category");
    params.category = q.category;
  }
  if (q.vendorId) {
    where.push("vendorId = @vendorId");
    params.vendorId = q.vendorId;
  }
  if (q.model) {
    where.push("model = @model");
    params.model = q.model;
  }
  if (q.traceId) {
    where.push("traceId = @traceId");
    params.traceId = q.traceId;
  }
  if (q.appId) {
    where.push("appId = @appId");
    params.appId = q.appId;
  }
  if (q.projectId != null) {
    where.push("projectId = @projectId");
    params.projectId = q.projectId;
  }
  if (q.from) {
    where.push("ts >= @from");
    params.from = q.from;
  }
  if (q.to) {
    where.push("ts <= @to");
    params.to = q.to;
  }
  if (q.keyword) {
    const kw = q.keyword.replace(/"/g, "");
    const ids = database.prepare(`SELECT rowid AS id FROM log_events_fts WHERE log_events_fts MATCH ? LIMIT 500`).all(kw) as {
      id: number;
    }[];
    if (!ids.length) return { rows: [], total: 0 };
    where.push(`id IN (${ids.map((r) => r.id).join(",")})`);
  }

  const clause = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const total = (database.prepare(`SELECT COUNT(*) AS c FROM log_events ${clause}`).get(params) as { c: number }).c;
  const cols = q.includePayload
    ? "*"
    : "id, ts, level, category, traceId, appId, module, projectId, vendorId, model, message, errorFingerprint, taskId, eventId";
  const rows = database
    .prepare(`SELECT ${cols} FROM log_events ${clause} ORDER BY ts DESC LIMIT @limit OFFSET @offset`)
    .all({ ...params, limit, offset });
  return { rows, total };
}

export function getTraceEvents(traceId: string) {
  return getDb().prepare(`SELECT * FROM log_events WHERE traceId = ? ORDER BY ts ASC`).all(traceId);
}

export function getEventById(id: number) {
  return getDb().prepare(`SELECT * FROM log_events WHERE id = ?`).get(id);
}

export function getIncidents(limit = 50) {
  const errors = getDb()
    .prepare(`SELECT * FROM log_events WHERE level IN ('error','fatal') ORDER BY ts DESC LIMIT ?`)
    .all(limit);
  return { errors, tasks: [] as unknown[] };
}

export function purgeOlderThan(days: number) {
  const cutoff = Date.now() - days * 86400000;
  return getDb().prepare(`DELETE FROM log_events WHERE ts < ?`).run(cutoff).changes;
}

export function isReady() {
  try {
    getDb().prepare("SELECT 1").get();
    return true;
  } catch {
    return false;
  }
}

