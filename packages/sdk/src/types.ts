export type LogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

export type LogCategory = "http" | "ai_call" | "vendor" | "system" | "task" | "client" | "audit";

export type AiErrorCategory =
  | "auth"
  | "rate_limit"
  | "timeout"
  | "provider_down"
  | "invalid_request"
  | "content_filter"
  | "quota_exceeded"
  | "unknown";

/** Open dictionary for host-specific entity ids (no domain schema baked in). */
export type EntityRefs = Record<string, string | number>;

export interface LogEvent {
  schemaVersion: 1;
  ts: number;
  level: LogLevel;
  category: LogCategory;
  message: string;
  traceId?: string;
  spanSeq?: number;
  spanId?: string;
  appId: string;
  appVersion?: string;
  instanceId?: string;
  module?: string;
  vendorId?: string;
  model?: string;
  projectId?: number;
  taskId?: number;
  errorFingerprint?: string;
  eventId?: string;
  /** @deprecated prefer `refs` */
  entityRefs?: EntityRefs;
  refs?: EntityRefs;
  payload?: Record<string, unknown>;
}

export interface SwitchConfig {
  enabled: boolean;
  level: LogLevel;
  transports: { stdout: boolean; file: boolean; sqlite: boolean };
  categories: Partial<Record<LogCategory, boolean>>;
  modules: Record<string, boolean>;
  vendors: Record<string, boolean>;
  features: {
    trace: boolean;
    sampler: boolean;
    redact: boolean;
    promptDebug: boolean;
    recommend: boolean;
    fingerprint: boolean;
    playbook: boolean;
  };
  retentionDays: number;
  logDir?: string;
}

export interface Recommendation {
  id: string;
  category: "security" | "performance" | "simplicity" | "integration" | "vendor";
  title: string;
  reason: string;
  confidence: number;
  impact: "low" | "medium" | "high";
  safe: boolean;
  action?: { type: string; payload: Record<string, unknown> };
}

export type LogSink = ((event: LogEvent) => void | Promise<void>) & {
  writeBatch?: (events: LogEvent[]) => void | Promise<void>;
};
