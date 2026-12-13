import type { APIRoute } from "astro";
import { sitemapGroups } from "../lib/sitemap-build.ts";
import { SITEMAP_FILES, sitemapIndexXml } from "../lib/sitemap.ts";

export const GET: APIRoute = () => {
  const { contentDay } = sitemapGroups();
  return new Response(sitemapIndexXml(SITEMAP_FILES, contentDay), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
