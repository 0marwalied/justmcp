import { siteCollections } from "../content/collections.ts";
import { forPages } from "../content/for-pages.ts";
import { ALTERNATIVE_PAGES, MATCH_PAIRS } from "../content/matchups.ts";
import { GUIDES } from "../content/guides.ts";
import { SKILLS } from "../data/skills.ts";
import { allListings, CATEGORIES, categoryIndexable, listingsInCategory } from "./load.ts";
import { latestDay, urlEntry, utcDay } from "./sitemap.ts";

export function sitemapGroups(today = utcDay()) {
  const listings = allListings().filter((server) => server.status !== "deprecated");
  const serverDay = (server: { added?: string; last_updated?: string; registry_updated?: string }) =>
    latestDay([server.added, server.last_updated, server.registry_updated], today);
  const skillDay = (skill: { added?: string; updated?: string }) => latestDay([skill.added, skill.updated], today);
  const contentDay = latestDay(
    [...listings.map(serverDay), ...SKILLS.map(skillDay), ...siteCollections().map((item) => item.updated)],
    today,
  ) || today;
  const byId = new Map(listings.map((server) => [`${server.owner}/${server.slug}`, server]));
  const core = [
    urlEntry("/", true, contentDay),
    urlEntry("/all/", true, contentDay),
    urlEntry("/collections/", true, contentDay),
    urlEntry("/best/", true, contentDay),
    urlEntry("/skills/", true, latestDay(SKILLS.map(skillDay), today)),
    urlEntry("/connect/", true, contentDay),
    urlEntry("/submit/", true, contentDay),
    urlEntry("/about/", true, contentDay),
    urlEntry("/what-is-mcp/", true, contentDay),
    urlEntry("/for/", true, contentDay),
    urlEntry("/tools/mcp-config-generator/", true, contentDay),
  ];
  const servers = listings
    .filter((server) => server.indexable)
    .map((server) => urlEntry(`/servers/${server.owner}/${server.slug}/`, server.hasZh, serverDay(server)));
  const skills = SKILLS.filter((skill) => skill.indexable !== false).map((skill) =>
    urlEntry(`/skills/${skill.slug}/`, true, skillDay(skill)),
  );
  const guides = [
    ...CATEGORIES.filter((item) => categoryIndexable(item.slug)).map((item) =>
      urlEntry(`/category/${item.slug}/`, true, latestDay(listingsInCategory(item.slug).map(serverDay), today)),
    ),
    ...siteCollections().map((item) =>
      urlEntry(
        `/best/${item.slug}/`,
        true,
        latestDay([item.updated, ...item.members.map((member) => serverDay(byId.get(member.id) || {}))], today),
      ),
    ),
    urlEntry("/compare/", true, contentDay),
    ...MATCH_PAIRS.map((pair) => urlEntry(`/compare/${pair.slug}/`, true, contentDay)),
    urlEntry("/alternatives/", true, contentDay),
    ...ALTERNATIVE_PAGES.map((page) => urlEntry(`/alternatives/${page.slug}/`, true, contentDay)),
    ...GUIDES.map((item) => urlEntry(`/use-with/${item.slug}/`, true, contentDay)),
    urlEntry("/use-with/mcp-registry/", true, contentDay),
    ...forPages().map((page) => urlEntry(`/for/${page.client}/${page.task}/`, true, contentDay)),
  ];
  return { core, servers, skills, guides, contentDay };
}
