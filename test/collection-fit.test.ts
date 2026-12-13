import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { collectionText, fitsCollection } from "../scripts/lib/collection-fit.mjs";
import { collectionFor } from "../scripts/lib/classify.mjs";
import { siteCollections } from "../src/content/collections.ts";

const imported = JSON.parse(readFileSync(new URL("../src/data/imported-servers.json", import.meta.url), "utf8")) as {
  owner: string;
  slug: string;
  name?: string;
  collection?: string;
  summary_en: string;
  description_en?: string;
}[];

function ids(slug: string): string[] {
  return siteCollections().find((item) => item.slug === slug)!.members.map((member) => member.id);
}

test("SEO task pages reject domain buying and app UX testing", () => {
  const domain = "domains your AI agent can buy, point and monitor, with health checks";
  const ux = "a flock of AI users tests your deployed app and reports where real people get stuck";
  assert.equal(fitsCollection("seo", domain), false);
  assert.equal(fitsCollection("seo", ux), false);
  assert.equal(collectionFor("seo-keywords", domain), "");
  assert.equal(collectionFor("seo-keywords", "keyword research and backlink summaries for a domain"), "seo");
  const seo = ids("seo");
  assert.equal(seo.includes("cooldk/domains"), false);
  assert.equal(seo.includes("canaryusers-ai/canaryusers"), false);
  assert.equal(seo.includes("autorfp/mcp"), false);
  assert.equal(seo.includes("plune-ai/cli"), false);
  assert.equal(seo.includes("linklyai/linkly-ai"), false);
  assert.ok(seo.includes("siopenany/competitor-seo-research-mcp"));
  assert.ok(seo.includes("aimentiontracker/mcp"));
});

test("every /best/ page drops community servers that do not fit the task", () => {
  const rejected = {
    crypto: ["askgina/perps", "thecartai/cartai-mcp-server", "elfa-ai/mcp"],
    databases: ["wilsonbright/mcp", "host0-ai/host0", "kneelinghorse/reasonbook"],
    email: ["adgrowofficial/leads", "mikelovatt/pipefire", "agent-operating-system/emailwarmup"],
    scraping: ["cloudbrowser-ai/mcp", "kamilmm21/monity"],
    "web-search": ["bittlebitsai/bittlebits"],
    sourcing: ["agent-bev/bev-door", "bros-ai/mcp", "cappz-ai/cappz-market"],
  };
  for (const [slug, bad] of Object.entries(rejected)) {
    const page = new Set(ids(slug));
    for (const id of bad) assert.equal(page.has(id), false, `${id} should not be on /best/${slug}/`);
  }
  assert.ok(ids("crypto").includes("askgina/gina"));
  assert.ok(ids("databases").includes("haymon-ai/database"));
  assert.ok(ids("databases").includes("haymon-ai/dbmcp"));
  assert.ok(ids("email").includes("jwconsultancyteam/limitguard"));
  assert.ok(ids("scraping").includes("fouradata/mcp"));
  assert.ok(ids("web-search").includes("modellix/web-tools"));
  assert.ok(ids("sourcing").includes("siopenany/amazon-review-research-mcp"));
});

test("stored collection labels match the task rule", () => {
  for (const row of imported) {
    if (!row.collection) continue;
    assert.equal(
      fitsCollection(row.collection, collectionText(row)),
      true,
      `${row.owner}/${row.slug} is labeled ${row.collection} without a task match`,
    );
  }
});
