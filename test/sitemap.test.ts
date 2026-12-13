import assert from "node:assert/strict";
import test from "node:test";
import { clampDay, latestDay, urlEntry, urlsetXml } from "../src/lib/sitemap.ts";

test("lastmod keeps real catalog days and drops future dates", () => {
  const today = "2026-12-13";
  assert.equal(clampDay("2026-12-12", today), "2026-12-12");
  assert.equal(clampDay("2026-12-12T15:04:00Z", today), "2026-12-12");
  assert.equal(clampDay("2026-12-14", today), undefined);
  assert.equal(clampDay("not-a-date", today), undefined);
  assert.equal(latestDay(["2026-12-10", "2026-12-12T03:00:00Z", "2027-01-01"], today), "2026-12-12");
  assert.equal(latestDay(["2099-01-01"], today), undefined);
});

test("sitemap urls include the catalog day and not a future day", () => {
  const xml = urlsetXml([
    urlEntry("/servers/acme/seo/", true, "2026-12-10"),
    urlEntry("/servers/acme/future/", false, "2099-01-01"),
  ]);
  assert.match(xml, /<loc>https:\/\/justmcp\.openany\.si\/servers\/acme\/seo\/<\/loc>\n    <lastmod>2026-12-10<\/lastmod>/);
  assert.doesNotMatch(xml, /2099-01-01/);
  assert.equal(xml.includes("<lastmod>"), true);
});
