import assert from "node:assert/strict";
import test from "node:test";
import { siteCollections } from "../src/content/collections.ts";
import { allListings } from "../src/lib/load.ts";
import { sitemapGroups } from "../src/lib/sitemap-build.ts";

const banned = /marketplace|市场|\bfirst\b|(?<!read-)\bonly\b|\bbest\b|#1|最好|第一|唯一|保证/i;

function page(slug: string) {
  const found = siteCollections().find((item) => item.slug === slug);
  assert.ok(found, slug);
  return found;
}

function listing(id: string) {
  const [owner, slug] = id.split("/");
  return allListings().find((item) => item.owner === owner && item.slug === slug);
}

test("Xiaohongshu and Douyin task pages answer the official question and label posting", () => {
  for (const slug of ["xiaohongshu", "douyin-tiktok"]) {
    const item = page(slug);
    assert.equal(item.updated, "2026-12-17");
    assert.equal(item.listed_order, true);
    assert.match(item.lede_en, /2026-12-17/);
    assert.match(item.lede_zh, /2026-12-17/);
    assert.ok(item.lead_links && item.lead_links.length >= 3, slug);
    const blob = [
      item.lede_en,
      item.lede_zh,
      item.detail_en,
      item.detail_zh,
      item.decision_en,
      item.decision_zh,
      ...item.criteria_en,
      ...item.criteria_zh,
      ...item.faq_en.flatMap((entry) => [entry.q, entry.a]),
      ...item.faq_zh.flatMap((entry) => [entry.q, entry.a]),
      ...item.members.flatMap((member) => [
        member.note_en,
        member.note_zh,
        member.posts_en,
        member.posts_zh,
        member.access_en,
        member.access_zh,
        member.risk_en,
        member.risk_zh,
      ]),
    ].join("\n");
    assert.equal(banned.test(blob), false, blob.match(banned)?.[0]);
    assert.notEqual(item.members[0]?.id.startsWith("siopenany/"), true, slug);
    assert.ok(item.members.some((member) => member.id.startsWith("siopenany/")), slug);
    for (const member of item.members) {
      assert.ok(member.posts_en && member.posts_zh, member.id);
      assert.ok(
        member.install_zh && (member.install_zh.includes("mcpServers") || member.install_zh.includes("claude mcp add")),
        member.id,
      );
      assert.ok(listing(member.id), member.id);
    }
  }

  const xhs = page("xiaohongshu");
  assert.match(xhs.lede_en, /does not publish a public MCP/i);
  assert.match(xhs.lede_zh, /没有公开发布/);
  assert.deepEqual(
    xhs.members.map((member) => member.id),
    ["xpzouying/xiaohongshu-mcp", "algovate/xhs-mcp", "siopenany/xiaohongshu-research-mcp"],
  );
  assert.ok(xhs.lead_links?.some((link) => link.href === "https://openaccount.xiaohongshu.com/docs/quick-start"));

  const douyin = page("douyin-tiktok");
  assert.match(douyin.lede_en, /has an official MCP/);
  assert.match(douyin.lede_en, /unclear/);
  assert.match(douyin.lede_zh, /并不清楚/);
  assert.ok(douyin.lead_links?.some((link) => link.href === "https://mcpcoverage.com/apps/douyin/"));
  assert.ok(douyin.members.some((member) => member.id === "evil0ctal/douyin-tiktok-download-api"));
  assert.ok(douyin.members.some((member) => member.id === "kuhakucai/douyin-mcp"));
});

test("new Xiaohongshu and Douyin listings stay noindex under the indexing cap", () => {
  const ids = [
    "xpzouying/xiaohongshu-mcp",
    "algovate/xhs-mcp",
    "evil0ctal/douyin-tiktok-download-api",
    "kuhakucai/douyin-mcp",
  ];
  for (const id of ids) {
    const server = listing(id);
    assert.ok(server, id);
    assert.equal(server?.thin, true, id);
    assert.equal(server?.indexable, false, id);
  }
  const guides = sitemapGroups("2026-12-17").guides.join("\n");
  const servers = sitemapGroups("2026-12-17").servers.join("\n");
  assert.match(guides, /\/best\/xiaohongshu\//);
  assert.match(guides, /\/best\/douyin-tiktok\//);
  assert.equal(guides.includes("/best/douyin/"), false);
  for (const id of ids) assert.equal(servers.includes(`/servers/${id}/`), false, id);
});
