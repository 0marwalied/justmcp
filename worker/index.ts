import listingIds from "./listing-ids.json";
import catalog from "./mcp-catalog.json";
import registryCatalog from "./registry-catalog.json";
import { handleMcp, type McpCatalog } from "../src/lib/mcp/server.ts";
import { handleRegistry } from "../src/lib/registry/http.ts";
import type { RegistryServer } from "../src/lib/registry/convert.ts";
import { handleViews, type ViewsEnv } from "../src/lib/views.ts";

const allow = new Set(listingIds);

export interface Env extends ViewsEnv {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/sitemap-pages.xml") {
      return Response.redirect(new URL("/sitemap.xml", url.origin), 301);
    }
    if (url.pathname === "/servers/midplaneai/gateway" || url.pathname === "/servers/midplaneai/gateway/") {
      return Response.redirect(new URL("/servers/llmrelevance/gateway/", url.origin), 301);
    }
    if (url.pathname === "/mcp" || url.pathname === "/mcp/") {
      return handleMcp(request, catalog as McpCatalog);
    }
    if (url.pathname === "/v0.1" || url.pathname.startsWith("/v0.1/")) {
      return handleRegistry(request, registryCatalog.servers as RegistryServer[]);
    }
    if (url.pathname === "/api/views" || url.pathname.startsWith("/api/views/")) {
      return handleViews(request, env, allow);
    }
    if (url.pathname.startsWith("/api/")) {
      return new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
    }
    return env.ASSETS.fetch(request);
  },
};
