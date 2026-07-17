export interface PlaybookInput {
  errorCategory: string;
  vendorId?: string;
  message?: string;
}

export interface PlaybookResult {
  conclusion: string;
  suggestions: string[];
  playbookId?: string;
  confidence?: number;
}

const PLAYBOOKS: Array<{ id: string; match: (i: PlaybookInput) => boolean; result: (i: PlaybookInput) => PlaybookResult }> = [
  {
    id: "pb_auth_invalid",
    match: (i) => i.errorCategory === "auth",
    result: (i) => ({
      playbookId: "pb_auth_invalid",
      conclusion: "API Key invalid or expired",
      confidence: 0.9,
      suggestions: [
        "Check the vendor API key / credential configuration",
        i.vendorId ? `Verify credentials for vendor ${i.vendorId}` : "",
      ].filter(Boolean),
    }),
  },
  {
    id: "pb_rate_limit",
    match: (i) => i.errorCategory === "rate_limit",
    result: () => ({
      playbookId: "pb_rate_limit",
      conclusion: "Vendor rate limit (429)",
      confidence: 0.95,
      suggestions: ["Wait 60s and retry", "Switch backup model/vendor", "Lower concurrency"],
    }),
  },
  {
    id: "pb_oss_localhost",
    match: (i) => (i.message || "").includes("localhost") || (i.message || "").includes("127.0.0.1"),
    result: () => ({
      playbookId: "pb_oss_localhost",
      conclusion: "Reference media uses a local URL; external APIs cannot fetch it",
      confidence: 0.85,
      suggestions: ["Use a publicly reachable HTTPS URL for reference assets", "Upload assets to object storage first"],
    }),
  },
  {
    id: "pb_timeout_poll",
    match: (i) => i.errorCategory === "timeout",
    result: () => ({
      playbookId: "pb_timeout_poll",
      conclusion: "Async task timed out",
      confidence: 0.8,
      suggestions: ["Check vendor task status", "Increase poll timeout or use a sync vendor API"],
    }),
  },
  {
    id: "pb_content_filter",
    match: (i) => i.errorCategory === "content_filter",
    result: () => ({
      playbookId: "pb_content_filter",
      conclusion: "Content policy blocked the request",
      confidence: 0.85,
      suggestions: ["Revise the prompt and retry", "Try another model"],
    }),
  },
  {
    id: "pb_quota",
    match: (i) => i.errorCategory === "quota_exceeded",
    result: () => ({
      playbookId: "pb_quota",
      conclusion: "Quota exceeded",
      confidence: 0.9,
      suggestions: ["Top up the vendor account", "Switch vendor"],
    }),
  },
  {
    id: "pb_provider_down",
    match: (i) => i.errorCategory === "provider_down",
    result: () => ({
      playbookId: "pb_provider_down",
      conclusion: "Vendor unavailable (502/503/504)",
      confidence: 0.85,
      suggestions: ["Retry later", "Failover to a backup vendor", "Check vendor status page"],
    }),
  },
];

let extraPlaybooks: typeof PLAYBOOKS = [];

export function registerPlaybooks(list: typeof PLAYBOOKS) {
  extraPlaybooks = list;
}

export function diagnosePlaybook(input: PlaybookInput): PlaybookResult {
  for (const pb of [...extraPlaybooks, ...PLAYBOOKS]) {
    if (pb.match(input)) return pb.result(input);
  }
  return {
    playbookId: "pb_unknown",
    conclusion: "Unknown error; inspect the full trace",
    confidence: 0.3,
    suggestions: ["Copy the traceId and review payload details"],
  };
}

export function listPlaybookIds() {
  return [...extraPlaybooks, ...PLAYBOOKS].map((p) => p.id);
}
