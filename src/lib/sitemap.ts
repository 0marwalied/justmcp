import { site } from "../site.config.ts";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function utcDay(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** A real YYYY-MM-DD that is not after `today`. Anything else is dropped. */
export function clampDay(value: string | undefined, today = utcDay()): string | undefined {
  const day = String(value || "").slice(0, 10);
  if (!DAY.test(day) || day > today) return undefined;
  return day;
}

/** Latest real day among catalog `added` / `updated` values. */
export function latestDay(values: Array<string | undefined>, today = utcDay()): string | undefined {
  let latest = "";
  for (const value of values) {
    const day = clampDay(value, today);
    if (day && day > latest) latest = day;
  }
  return latest || undefined;
}

export function absolute(path: string): string {
  return new URL(path, site.url).toString();
}

export function urlEntry(enPath: string, hasZh: boolean, lastmod?: string): string {
  const en = absolute(enPath);
  const zh = absolute(enPath === "/" ? "/zh/" : `/zh${enPath}`);
  const alternates = [
    { hreflang: "en", href: en },
    { hreflang: "x-default", href: en },
  ];
  if (hasZh) alternates.splice(1, 0, { hreflang: "zh-Hans", href: zh });
  const locs = hasZh ? [en, zh] : [en];
  const day = clampDay(lastmod);
  return locs
    .map((loc) => {
      const links = alternates
        .map((alt) => `    <xhtml:link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}"/>`)
        .join("\n");
      const mod = day ? `\n    <lastmod>${day}</lastmod>` : "";
      return `  <url>\n    <loc>${loc}</loc>${mod}\n${links}\n  </url>`;
    })
    .join("\n");
}

export function urlsetXml(blocks: string[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${blocks.join("\n")}
</urlset>
`;
}

export function sitemapIndexXml(files: string[], lastmod?: string): string {
  const day = clampDay(lastmod);
  const mod = day ? `<lastmod>${day}</lastmod>` : "";
  const body = files
    .map((file) => `  <sitemap><loc>${site.url}${file}</loc>${mod}</sitemap>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</sitemapindex>
`;
}

export const SITEMAP_FILES = ["/sitemap-core.xml", "/sitemap-servers.xml", "/sitemap-skills.xml", "/sitemap-guides.xml"];
