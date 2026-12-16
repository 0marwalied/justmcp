export type WorkerRoute = "redirect" | "mcp" | "registry" | "views" | "api" | "asset";

/**
 * /mcp and /mcp/ are the directory endpoint. /mcp/<service>/ is a static hub page.
 * /v0.1/ is the registry API. Neither is a prefix match for hub URLs.
 */
export function workerRoute(pathname: string): WorkerRoute {
  if (pathname === "/sitemap-pages.xml") return "redirect";
  if (pathname === "/servers/midplaneai/gateway" || pathname === "/servers/midplaneai/gateway/") return "redirect";
  if (pathname === "/mcp" || pathname === "/mcp/") return "mcp";
  if (pathname === "/v0.1" || pathname.startsWith("/v0.1/")) return "registry";
  if (pathname === "/api/views" || pathname.startsWith("/api/views/")) return "views";
  if (pathname.startsWith("/api/")) return "api";
  return "asset";
}
