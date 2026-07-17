import fs from "node:fs";
import path from "node:path";
import { registerPlaybooks, type PlaybookInput, type PlaybookResult } from "../../sdk/src/index.ts";

export interface VendorPackMeta {
  vendorId: string;
  title?: string;
  endpoints?: string[];
  errorCategories?: string[];
  hasOpenApi: boolean;
}

interface JsonPlaybook {
  id: string;
  errorCategory?: string;
  messageIncludes?: string[];
  conclusion: string;
  suggestions: string[];
  confidence?: number;
}

function loadJson<T>(file: string): T | null {
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as T;
  } catch {
    return null;
  }
}

export function resolveVendorsDir(cwd = process.cwd()): string {
  const candidates = [
    process.env.OBS_VENDORS_DIR,
    path.join(cwd, "vendors"),
    path.resolve(cwd, "../../vendors"),
    path.resolve(__dirname, "../../../vendors"),
  ].filter(Boolean) as string[];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return path.join(cwd, "vendors");
}

export function listVendorPacks(vendorsDir: string): VendorPackMeta[] {
  if (!fs.existsSync(vendorsDir)) return [];
  return fs
    .readdirSync(vendorsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_") && !d.name.startsWith("."))
    .map((d) => {
      const dir = path.join(vendorsDir, d.name);
      const errorMap = loadJson<Record<string, string>>(path.join(dir, "error-map.json")) || {};
      const fieldMap = loadJson<{ endpoints?: string[] }>(path.join(dir, "field-map.json"));
      const readmeTitle = loadJson<{ title?: string }>(path.join(dir, "meta.json"));
      return {
        vendorId: d.name,
        title: readmeTitle?.title || d.name,
        endpoints: fieldMap?.endpoints,
        errorCategories: [...new Set(Object.values(errorMap))],
        hasOpenApi: fs.existsSync(path.join(dir, "openapi.yaml")),
      };
    });
}

export function getVendorPack(vendorsDir: string, vendorId: string) {
  const dir = path.join(vendorsDir, vendorId);
  if (!fs.existsSync(dir)) return null;
  return {
    vendorId,
    meta: loadJson(path.join(dir, "meta.json")),
    errorMap: loadJson<Record<string, string>>(path.join(dir, "error-map.json")) || {},
    playbooks: loadJson<JsonPlaybook[]>(path.join(dir, "playbooks.json")) || [],
    fieldMap: loadJson(path.join(dir, "field-map.json")),
    openapi: fs.existsSync(path.join(dir, "openapi.yaml"))
      ? fs.readFileSync(path.join(dir, "openapi.yaml"), "utf8")
      : null,
  };
}

export function mapVendorError(vendorsDir: string, vendorId: string | undefined, status?: number, message?: string) {
  if (!vendorId) return undefined;
  const pack = getVendorPack(vendorsDir, vendorId);
  if (!pack) return undefined;
  if (status != null && pack.errorMap[String(status)]) return pack.errorMap[String(status)];
  if (message) {
    for (const [k, v] of Object.entries(pack.errorMap)) {
      if (k.startsWith("msg:") && message.includes(k.slice(4))) return v;
    }
  }
  return undefined;
}

export function loadVendorPlaybooksIntoSdk(vendorsDir: string) {
  const packs = listVendorPacks(vendorsDir);
  const compiled: Array<{
    id: string;
    match: (i: PlaybookInput) => boolean;
    result: (i: PlaybookInput) => PlaybookResult;
  }> = [];

  for (const meta of packs) {
    const pack = getVendorPack(vendorsDir, meta.vendorId);
    if (!pack) continue;
    for (const pb of pack.playbooks) {
      compiled.push({
        id: pb.id,
        match: (i) => {
          if (i.vendorId && i.vendorId !== meta.vendorId) return false;
          if (pb.errorCategory && i.errorCategory !== pb.errorCategory) return false;
          if (pb.messageIncludes?.length) {
            const msg = i.message || "";
            if (!pb.messageIncludes.some((s) => msg.includes(s))) return false;
          }
          return Boolean(pb.errorCategory || pb.messageIncludes?.length);
        },
        result: () => ({
          playbookId: pb.id,
          conclusion: pb.conclusion,
          suggestions: pb.suggestions,
          confidence: pb.confidence ?? 0.8,
        }),
      });
    }
  }
  registerPlaybooks(compiled);
}

