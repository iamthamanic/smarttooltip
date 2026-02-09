/**
 * Default fetch-based adapter for tooltip API.
 * Expects backend: GET /tooltips?targets[]=type:key&locale=de and POST /tooltips with JSON body.
 */
import type { TooltipRecord, UpsertTooltipBody } from "./types";

export interface FetchAdapterOptions {
  baseUrl: string;
  tooltipsPath?: string;
  locale?: string;
  fetch?: typeof globalThis.fetch;
}

function buildTooltipsUrl(baseUrl: string, path: string, targets: string[], locale: string): string {
  const base = baseUrl.replace(/\/$/, "");
  const p = path.startsWith("/") ? path : `/${path}`;
  const url = base ? `${base}${p}` : p;
  const sep = url.includes("?") ? "&" : "?";
  const params = new URLSearchParams();
  targets.forEach((t) => params.append("targets[]", t));
  params.set("locale", locale);
  return `${url}${sep}${params.toString()}`;
}

export function createFetchAdapter(options: FetchAdapterOptions) {
  const {
    baseUrl,
    tooltipsPath = "/api/ui/tooltips",
    locale = "de",
    fetch = globalThis.fetch,
  } = options;

  return {
    async getTooltip(tKey: string, loc = locale): Promise<TooltipRecord | null> {
      const url = buildTooltipsUrl(baseUrl, tooltipsPath, [tKey], loc);
      const res = await fetch(url);
      if (!res.ok) return null;
      const data = await res.json();
      const rows = Array.isArray(data) ? data : data?.data ?? [];
      const row = rows.find((r: TooltipRecord) => `${r.target_type}:${r.target_key}` === tKey);
      return row ?? null;
    },

    async upsertTooltip(body: UpsertTooltipBody): Promise<TooltipRecord | void> {
      const base = baseUrl.replace(/\/$/, "");
      const p = tooltipsPath.startsWith("/") ? tooltipsPath : `/${tooltipsPath}`;
      const url = base ? `${base}${p}` : p;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error(await res.text().catch(() => res.statusText));
      return res.json().catch(() => undefined);
    },
  };
}
