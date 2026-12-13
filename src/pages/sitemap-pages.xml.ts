import type { APIRoute } from "astro";
import { sitemapGroups } from "../lib/sitemap-build.ts";
import { urlsetXml } from "../lib/sitemap.ts";

export const GET: APIRoute = () => {
  const groups = sitemapGroups();
  return new Response(urlsetXml([...groups.core, ...groups.servers, ...groups.skills, ...groups.guides]), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
