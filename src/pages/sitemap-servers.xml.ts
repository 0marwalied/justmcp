import type { APIRoute } from "astro";
import { sitemapGroups } from "../lib/sitemap-build.ts";
import { urlsetXml } from "../lib/sitemap.ts";

export const GET: APIRoute = () => {
  return new Response(urlsetXml(sitemapGroups().servers), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
