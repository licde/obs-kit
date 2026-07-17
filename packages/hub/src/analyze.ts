import type { LogEvent } from "../../sdk/src/index.ts";
import {
  aggregateVendors,
  buildRecommendations,
  findSimilar,
  computeHealthScore,
  estimateCostUsd,
  buildAssistantSummary,
  type Observability,
} from "../../sdk/src/index.ts";
import { getTraceEvents, queryLogs } from "./store.js";
import { mapVendorError } from "./vendors.js";

export function rowToLogEvent(row: Record<string, unknown>): LogEvent {
  const refs = row.refs ? JSON.parse(String(row.refs)) : row.entityRefs ? JSON.parse(String(row.entityRefs)) : undefined;
  return {
    schemaVersion: 1,
    ts: Number(row.ts),
    level: row.level as LogEvent["level"],
    category: row.category as LogEvent["category"],
    message: String(row.message || ""),
    traceId: row.traceId ? String(row.traceId) : undefined,
    appId: String(row.appId || "app"),
    module: row.module ? String(row.module) : undefined,
    vendorId: row.vendorId ? String(row.vendorId) : undefined,
    model: row.model ? String(row.model) : undefined,
    projectId: row.projectId != null ? Number(row.projectId) : undefined,
    taskId: row.taskId != null ? Number(row.taskId) : undefined,
    errorFingerprint: row.errorFingerprint ? String(row.errorFingerprint) : undefined,
    eventId: row.eventId ? String(row.eventId) : undefined,
    payload: row.payload ? JSON.parse(String(row.payload)) : undefined,
    refs,
    entityRefs: refs,
  };
}

export async function fetchRecentAiEvents(days = 7, limit = 500) {
  const from = Date.now() - days * 86400000;
  const { rows } = queryLogs({ category: "ai_call", from, limit, includePayload: true });
  return rows.map((r) => rowToLogEvent(r as Record<string, unknown>));
}

export function diagnoseTrace(obs: Observability, traceId: string, vendorsDir: string) {
  const rows = getTraceEvents(traceId) as Record<string, unknown>[];
  const events = rows.map((r) => rowToLogEvent(r));
  const err = events.find((e) => e.level === "error" || e.level === "fatal");
  if (err) {
    const mapped = mapVendorError(
      vendorsDir,
      err.vendorId,
      typeof err.payload?.status === "number" ? err.payload.status : undefined,
      err.message,
    );
    if (mapped && err.payload) {
      err.payload = { ...err.payload, errorCategory: err.payload.errorCategory || mapped };
    }
  }
  return { traceId, events, diagnosis: obs.diagnose(traceId, events) };
}

export function similarByFingerprint(fingerprint: string, limit = 20) {
  const { rows } = queryLogs({ limit: 500, includePayload: true });
  const events = rows.map((r) => rowToLogEvent(r as Record<string, unknown>));
  return findSimilar(events, fingerprint).slice(0, limit);
}

export async function aggregateVendorStats(days = 7) {
  const events = await fetchRecentAiEvents(days);
  return aggregateVendors(events);
}

export async function listRecommendations(obs: Observability) {
  const events = await fetchRecentAiEvents(7);
  const recommendations = buildRecommendations(events, obs.getSwitches());
  const healthScore = computeHealthScore(events);
  const cost = estimateCostUsd(events);
  const queue = obs.getQueueStats();
  if (queue.dropped > 0) {
    recommendations.unshift({
      id: "rec_backpressure",
      category: "performance",
      title: "Write queue dropped events",
      reason: `${queue.dropped} events dropped; depth=${queue.depth}. Consider profile=performance or higher maxQueue.`,
      confidence: 0.8,
      impact: "high",
      safe: true,
      action: { type: "apply_profile", payload: { profile: "performance" } },
    });
  }
  return { recommendations, healthScore, cost, queue };
}

export function assistantForTrace(traceId: string) {
  const rows = getTraceEvents(traceId) as Record<string, unknown>[];
  const events = rows.map((r) => rowToLogEvent(r));
  return buildAssistantSummary(traceId, events);
}

