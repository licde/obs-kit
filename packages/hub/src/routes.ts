import express from "express";
import { z } from "zod";
import type { Observability } from "../../sdk/src/index.ts";
import {
  getEventById,
  getIncidents,
  getTraceEvents,
  insertEvents,
  isReady,
  purgeOlderThan,
  queryLogs,
} from "./store.js";
import {
  aggregateVendorStats,
  assistantForTrace,
  diagnoseTrace,
  listRecommendations,
  rowToLogEvent,
  similarByFingerprint,
} from "./analyze.js";
import { getVendorPack, listVendorPacks } from "./vendors.js";

function ok(data: unknown) {
  return { code: 0, message: "ok", data };
}

function fail(code: number, message: string) {
  return { code, message, data: null };
}

const ingestSchema = z.object({
  eventId: z.string().optional().nullable(),
  level: z.enum(["trace", "debug", "info", "warn", "error", "fatal"]),
  category: z.enum(["http", "ai_call", "vendor", "system", "task", "client", "audit"]),
  message: z.string(),
  traceId: z.string().optional().nullable(),
  module: z.string().optional().nullable(),
  vendorId: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  appId: z.string().optional().nullable(),
  projectId: z.number().optional().nullable(),
  payload: z.record(z.string(), z.unknown()).optional().nullable(),
  refs: z.record(z.union([z.string(), z.number()])).optional().nullable(),
});

export function createV1Router(opts: { obs: Observability; vendorsDir: string }) {
  const { obs, vendorsDir } = opts;
  const router = express.Router();

  router.get("/health", (_req, res) => {
    const q = obs.getQueueStats();
    res.json(
      ok({
        status: "up",
        dropped: q.dropped,
        queueDepth: q.depth,
        switches: obs.getSwitches(),
      }),
    );
  });

  router.get("/ready", (_req, res) => {
    if (!isReady()) {
      res.status(503).json(fail(503, "store not ready"));
      return;
    }
    res.json(ok({ ready: true }));
  });

  router.post("/ingest", async (req, res) => {
    const parsed = ingestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(fail(400, parsed.error.message));
      return;
    }
    const b = parsed.data;
    await obs.log({
      level: b.level,
      category: b.category,
      message: b.message,
      traceId: b.traceId ?? undefined,
      module: b.module ?? undefined,
      vendorId: b.vendorId ?? undefined,
      model: b.model ?? undefined,
      projectId: b.projectId ?? undefined,
      eventId: b.eventId ?? undefined,
      payload: b.payload ?? undefined,
      refs: b.refs ?? undefined,
    });
    res.json(ok({ accepted: true }));
  });

  router.post("/ingest/batch", async (req, res) => {
    const body = z.object({ events: z.array(ingestSchema) }).safeParse(req.body);
    if (!body.success) {
      res.status(400).json(fail(400, body.error.message));
      return;
    }
    const events = body.data.events.map((e) => ({
      schemaVersion: 1 as const,
      ts: Date.now(),
      appId: e.appId || obs.appId,
      level: e.level,
      category: e.category,
      message: e.message,
      traceId: e.traceId ?? undefined,
      module: e.module ?? undefined,
      vendorId: e.vendorId ?? undefined,
      model: e.model ?? undefined,
      projectId: e.projectId ?? undefined,
      eventId: e.eventId ?? undefined,
      payload: e.payload ?? undefined,
      refs: e.refs ?? undefined,
    }));
    // Direct batch path for throughput; also mirrors through obs for fingerprint when single-path preferred
    const result = insertEvents(events);
    res.json(ok(result));
  });

  router.post("/query", (req, res) => {
    const result = queryLogs({
      level: req.body?.level,
      category: req.body?.category,
      vendorId: req.body?.vendorId,
      model: req.body?.model,
      traceId: req.body?.traceId,
      appId: req.body?.appId,
      projectId: req.body?.projectId,
      keyword: req.body?.keyword,
      from: req.body?.from,
      to: req.body?.to,
      limit: req.body?.limit,
      offset: req.body?.offset,
      includePayload: Boolean(req.body?.includePayload),
    });
    res.json(ok(result));
  });

  router.get("/events/:id", (req, res) => {
    const row = getEventById(Number(req.params.id));
    if (!row) {
      res.status(404).json(fail(404, "not found"));
      return;
    }
    res.json(ok(row));
  });

  router.get("/trace/:traceId", (req, res) => {
    res.json(ok(diagnoseTrace(obs, req.params.traceId, vendorsDir)));
  });

  router.get("/incidents", (req, res) => {
    const limit = Number(req.query.limit || 50);
    res.json(ok(getIncidents(limit)));
  });

  router.post("/diagnose", (req, res) => {
    const traceId = String(req.body?.traceId || "");
    if (!traceId) {
      res.status(400).json(fail(400, "traceId required"));
      return;
    }
    res.json(ok(diagnoseTrace(obs, traceId, vendorsDir)));
  });

  router.post("/similar", (req, res) => {
    const fp = String(req.body?.errorFingerprint || "");
    if (!fp) {
      res.status(400).json(fail(400, "errorFingerprint required"));
      return;
    }
    res.json(ok(similarByFingerprint(fp, Number(req.body?.limit || 20))));
  });

  router.post("/aggregate", async (req, res) => {
    res.json(ok(await aggregateVendorStats(Number(req.body?.days || 7))));
  });

  router.get("/recommend/list", async (_req, res) => {
    res.json(ok(await listRecommendations(obs)));
  });

  router.get("/switches", (_req, res) => {
    res.json(ok(obs.getSwitches()));
  });

  router.post("/switches", (req, res) => {
    obs.updateSwitches(req.body || {});
    if (req.body?.profile) obs.applyProfile(req.body.profile);
    res.json(ok(obs.getSwitches()));
  });

  router.get("/vendors", (_req, res) => {
    res.json(ok(listVendorPacks(vendorsDir)));
  });

  router.get("/vendors/:vendorId", (req, res) => {
    const pack = getVendorPack(vendorsDir, req.params.vendorId);
    if (!pack) {
      res.status(404).json(fail(404, "vendor pack not found"));
      return;
    }
    const { openapi, ...rest } = pack;
    res.json(ok({ ...rest, openapiBytes: openapi?.length || 0 }));
  });

  router.post("/maintenance/purge", (req, res) => {
    const days = Number(req.body?.days ?? obs.getSwitches().retentionDays ?? 30);
    res.json(ok({ deleted: purgeOlderThan(days) }));
  });

  router.get("/assistant/:traceId", (req, res) => {
    res.json(ok(assistantForTrace(req.params.traceId)));
  });

  return router;
}

export { getTraceEvents, rowToLogEvent };

