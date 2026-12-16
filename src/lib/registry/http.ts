import type { RegistryServer } from "./convert.ts";
import { pageServers, RegistryQueryError, versionFor, versionsFor } from "./query.ts";

const CORS: Record<string, string> = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "Authorization, Content-Type",
  "access-control-max-age": "86400",
};

export function userAgentFamily(userAgent: string | null): string {
  const ua = userAgent || "";
  if (/github[- ]?copilot|copilot-chat/i.test(ua)) return "github-copilot";
  if (/\bcode\/|vscode|visual studio code/i.test(ua)) return "vscode";
  if (/^curl\//i.test(ua)) return "curl";
  if (/mozilla|chrome|safari|firefox|edg\//i.test(ua)) return "browser";
  return ua ? "other" : "none";
}

interface RegistryRoute {
  kind: "list" | "versions" | "version" | "unknown";
  name?: string;
  version?: string;
}

export function parseRegistryPath(pathname: string): RegistryRoute {
  let path = pathname;
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  if (path === "/v0.1/servers") return { kind: "list" };
  const prefix = "/v0.1/servers/";
  if (!path.startsWith(prefix)) return { kind: "unknown" };
  const rest = path.slice(prefix.length);
  const marker = "/versions";
  const index = rest.indexOf(marker);
  if (index <= 0) return { kind: "unknown" };
  let name = rest.slice(0, index);
  try {
    name = decodeURIComponent(name);
  } catch {
    return { kind: "unknown" };
  }
  const tail = rest.slice(index + marker.length);
  if (tail === "") return { kind: "versions", name };
  if (!tail.startsWith("/") || tail.slice(1).includes("/")) return { kind: "unknown" };
  let version = tail.slice(1);
  if (!version) return { kind: "unknown" };
  try {
    version = decodeURIComponent(version);
  } catch {
    return { kind: "unknown" };
  }
  return { kind: "version", name, version };
}

function jsonResponse(body: unknown, status: number, cache: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS,
      "content-type": "application/json; charset=utf-8",
      "cache-control": cache,
      "x-robots-tag": "noindex",
    },
  });
}

function textResponse(body: string, status: number, contentType: string): Response {
  return new Response(body, {
    status,
    headers: {
      ...CORS,
      "content-type": contentType,
      "cache-control": "public, max-age=60",
      "x-robots-tag": "noindex",
    },
  });
}

export function handleRegistry(
  request: Request,
  entries: RegistryServer[],
  log: (line: string) => void = console.log,
): Response {
  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const route = parseRegistryPath(url.pathname);
  const family = userAgentFamily(request.headers.get("user-agent"));
  const finish = (response: Response) => {
    log(`justmcp_registry method=${method} route=${route.kind} status=${response.status} ua=${family}`);
    if (method === "HEAD") {
      return new Response(null, { status: response.status, headers: response.headers });
    }
    return response;
  };

  if (method === "OPTIONS") return finish(new Response(null, { status: 204, headers: { ...CORS, "x-robots-tag": "noindex" } }));
  if (method !== "GET" && method !== "HEAD") {
    return finish(
      new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...CORS, allow: "GET, HEAD, OPTIONS", "content-type": "application/json; charset=utf-8", "x-robots-tag": "noindex" },
      }),
    );
  }

  try {
    if (route.kind === "list") {
      return finish(jsonResponse(pageServers(entries, url), 200, "public, max-age=300, stale-while-revalidate=86400"));
    }
    if (route.kind === "versions" && route.name) {
      const list = versionsFor(entries, route.name);
      if (!list) return finish(jsonResponse({ error: "Server not found" }, 404, "public, max-age=60"));
      return finish(jsonResponse(list, 200, "public, max-age=300, stale-while-revalidate=86400"));
    }
    if (route.kind === "version" && route.name && route.version) {
      const known = entries.some((entry) => entry.server.name === route.name);
      const match = versionFor(entries, route.name, route.version);
      if (!match) {
        return finish(jsonResponse({ error: known ? "Server version not found" : "Server not found" }, 404, "public, max-age=60"));
      }
      return finish(jsonResponse(match, 200, "public, max-age=300, stale-while-revalidate=86400"));
    }
    return finish(jsonResponse({ error: "Not found" }, 404, "public, max-age=60"));
  } catch (error) {
    if (error instanceof RegistryQueryError) return finish(textResponse(error.body, error.status, error.contentType));
    return finish(jsonResponse({ error: "Registry error" }, 500, "no-store"));
  }
}
