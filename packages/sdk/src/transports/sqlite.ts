import type { LogEvent, LogSink } from "../types";

export type SqliteWriter = (event: LogEvent) => void | Promise<void>;
export type SqliteBatchWriter = (events: LogEvent[]) => void | Promise<void>;

export function createSqliteSink(
  writer: SqliteWriter | null,
  enabled = true,
  batchWriter?: SqliteBatchWriter | null,
): LogSink {
  if (!enabled || !writer) {
    const noop: LogSink = async () => {};
    return noop;
  }
  const sink: LogSink = async (event) => writer(event);
  if (batchWriter) {
    sink.writeBatch = async (events) => batchWriter(events);
  } else {
    sink.writeBatch = async (events) => {
      for (const e of events) await writer(e);
    };
  }
  return sink;
}
