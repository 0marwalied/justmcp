import type { RegistryServer } from "./convert.ts";

export interface ServerList {
  servers: RegistryServer[];
  metadata: { count: number; nextCursor?: string };
}

const DEFAULT_LIMIT = 30;
const MAX_LIMIT = 100;

export class RegistryQueryError extends Error {
  status: number;
  body: string;
  contentType: string;

  constructor(status: number, body: string, contentType: string) {
    super(body);
    this.status = status;
    this.body = body;
    this.contentType = contentType;
  }
}

function encodeCursor(name: string): string {
  const bytes = new TextEncoder().encode(JSON.stringify({ n: name }));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeCursor(cursor: string): string | undefined {
  try {
    const padded = cursor.replace(/-/g, "+").replace(/_/g, "/");
    const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
    const binary = atob(padded + pad);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as { n?: unknown };
    return typeof parsed.n === "string" && parsed.n ? parsed.n : undefined;
  } catch {
    return undefined;
  }
}

function haystack(entry: RegistryServer): string {
  const listing = entry._meta["si.openany.justmcp/listing"];
  const packages = (entry.server.packages ?? []).map((item) => item.identifier).join(" ");
  const remotes = (entry.server.remotes ?? []).map((item) => item.url).join(" ");
  return [entry.server.name, entry.server.title, entry.server.description, packages, remotes, listing.owner, listing.slug]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function parseLimit(raw: string | null): number {
  if (raw === null || raw.trim() === "") return DEFAULT_LIMIT;
  if (!/^\d+$/.test(raw.trim())) throw new RegistryQueryError(400, JSON.stringify({ error: "Invalid limit" }), "application/json; charset=utf-8");
  const limit = Number(raw);
  if (limit < 1 || limit > MAX_LIMIT) {
    throw new RegistryQueryError(400, JSON.stringify({ error: "Invalid limit" }), "application/json; charset=utf-8");
  }
  return limit;
}

function updatedMillis(entry: RegistryServer): number | undefined {
  const stamp = entry._meta["io.modelcontextprotocol.registry/official"].updatedAt;
  if (!stamp) return undefined;
  const parsed = Date.parse(stamp);
  return Number.isNaN(parsed) ? undefined : parsed;
}

export function filterServers(entries: RegistryServer[], url: URL): RegistryServer[] {
  const params = url.searchParams;
  let rows = entries;
  const version = params.get("version");
  if (version && version !== "latest") rows = rows.filter((entry) => entry.server.version === version);
  const search = (params.get("search") || "").trim().toLowerCase();
  if (search) {
    const tokens = search.split(/\s+/).filter(Boolean);
    rows = rows.filter((entry) => {
      const text = haystack(entry);
      return tokens.every((token) => text.includes(token));
    });
  }
  const since = params.get("updated_since");
  if (since) {
    const parsed = Date.parse(since);
    if (Number.isNaN(parsed)) {
      throw new RegistryQueryError(400, JSON.stringify({ error: "Invalid updated_since" }), "application/json; charset=utf-8");
    }
    rows = rows.filter((entry) => {
      const updated = updatedMillis(entry);
      return updated !== undefined && updated >= parsed;
    });
  }
  return rows;
}

export function pageServers(entries: RegistryServer[], url: URL): ServerList {
  const limit = parseLimit(url.searchParams.get("limit"));
  const rows = filterServers(entries, url);
  const cursor = url.searchParams.get("cursor");
  let start = 0;
  if (cursor) {
    const name = decodeCursor(cursor);
    const index = name ? rows.findIndex((entry) => entry.server.name === name) : -1;
    if (!name || index === -1) {
      throw new RegistryQueryError(400, "Invalid cursor parameter", "text/plain; charset=utf-8");
    }
    start = index + 1;
  }
  const page = rows.slice(start, start + limit);
  const last = page[page.length - 1];
  const metadata: ServerList["metadata"] = { count: page.length };
  if (last && start + page.length < rows.length) metadata.nextCursor = encodeCursor(last.server.name);
  return { servers: page, metadata };
}

export function versionsFor(entries: RegistryServer[], name: string): ServerList | undefined {
  const servers = entries.filter((entry) => entry.server.name === name);
  if (!servers.length) return undefined;
  return { servers, metadata: { count: servers.length } };
}

export function versionFor(entries: RegistryServer[], name: string, version: string): RegistryServer | undefined {
  const matches = entries.filter((entry) => entry.server.name === name);
  if (!matches.length) return undefined;
  if (version === "latest") return matches[matches.length - 1];
  return matches.find((entry) => entry.server.version === version);
}
