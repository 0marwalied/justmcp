import type { APIRoute } from "astro";
import { SKILLS } from "../data/skills.ts";
import { allListings } from "../lib/load.ts";
import { latestDay, sitemapIndexXml, utcDay } from "../lib/sitemap.ts";

export const GET: APIRoute = () => {
  const today = utcDay();
  const lastmod = latestDay(
    [
      ...allListings().map((server) => server.added),
      ...allListings().map((server) => server.last_updated),
      ...SKILLS.map((skill) => skill.added),
      ...SKILLS.map((skill) => skill.updated),
    ],
    today,
  );
  return new Response(sitemapIndexXml(lastmod), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
