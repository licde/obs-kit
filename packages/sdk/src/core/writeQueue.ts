import type { LogEvent, LogSink } from "../types";

export interface WriteQueueOptions {
  maxBatch?: number;
  flushMs?: number;
  maxQueue?: number;
}

export class WriteQueue {
  private queue: LogEvent[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private sinks: LogSink[] = [];
  private readonly maxBatch: number;
  private readonly flushMs: number;
  private readonly maxQueue: number;
  dropped = 0;
  private flushing = false;

  constructor(opts: WriteQueueOptions = {}) {
    this.maxBatch = opts.maxBatch ?? 50;
    this.flushMs = opts.flushMs ?? 200;
    this.maxQueue = opts.maxQueue ?? 5000;
  }

  get depth() {
    return this.queue.length;
  }

  setSinks(sinks: LogSink[]) {
    this.sinks = sinks;
  }

  start() {
    if (this.timer) return;
    this.timer = setInterval(() => void this.flush(), this.flushMs);
    if (this.timer.unref) this.timer.unref();
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  enqueue(event: LogEvent) {
    if (this.queue.length >= this.maxQueue) {
      this.dropped += 1;
      return;
    }
    this.queue.push(event);
    if (this.queue.length >= this.maxBatch) void this.flush();
  }

  async flush() {
    if (this.flushing || !this.queue.length) return;
    this.flushing = true;
    try {
      const batch = this.queue.splice(0, this.maxBatch);
      for (const sink of this.sinks) {
        try {
          if (typeof sink.writeBatch === "function") {
            await sink.writeBatch(batch);
          } else {
            for (const event of batch) {
              await sink(event);
            }
          }
        } catch (e) {
          console.error("[obs writeQueue sink error]", e);
        }
      }
    } finally {
      this.flushing = false;
    }
  }
}
