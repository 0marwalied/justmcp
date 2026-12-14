import assert from "node:assert/strict";
import test from "node:test";
import { allListings, displayName, displaySummary } from "../src/lib/load.ts";
import { directorySearch, type DirectoryEntry } from "../src/lib/directory.ts";
import { prepareQuery, retryQueries, searchNotice } from "../src/lib/search-text.ts";

function entries(locale: "en" | "zh"): DirectoryEntry[] {
  return allListings()
    .filter((server) => server.status !== "deprecated")
    .map((server) => {
      const name = displayName(server, locale);
      const summary = displaySummary(server, locale);
      return {
        id: `${server.owner}/${server.slug}`,
        owner: server.owner,
        slug: server.slug,
        name,
        summary,
        href: `/servers/${server.owner}/${server.slug}/`,
        letter: "A",
        tasks: server.tasks ?? [],
        categories: server.categories ?? [],
        collections: [],
        added: server.added || "",
        haystack: "",
      };
    });
}

const en = entries("en");
const zh = entries("zh");
const academic = "siopenany/academic-paper-research-mcp";
const github = "github/github-mcp-server";
const redis = "redis/mcp-redis";

function ids(query: string, locale: "en" | "zh" = "en") {
  return directorySearch(locale === "zh" ? zh : en, { view: "all", task: "", q: query });
}

test("intent phrases match the academic paper listing", () => {
  for (const query of ["find academic papers", "find academic paper", "academic papers", "search for papers", "paper search"]) {
    const result = ids(query);
    assert.equal(result.mode, "all", query);
    assert.ok(result.items.some((item) => item.id === academic), query);
    assert.equal(result.items.some((item) => item.id === redis), false, query);
  }
  assert.equal(prepareQuery("find academic papers").phrase, "academic paper");
  assert.equal(prepareQuery("search for papers").phrase, "paper");
  assert.equal(prepareQuery("paper search").phrase, "paper");
});

test("github and redis still match those names", () => {
  const githubResult = ids("github");
  assert.equal(githubResult.mode, "all");
  assert.ok(githubResult.items.some((item) => item.id === github));
  const redisResult = ids("redis");
  assert.equal(redisResult.mode, "all");
  assert.ok(redisResult.items.some((item) => item.id === redis));
  assert.equal(redisResult.items.some((item) => item.id === academic), false);
});

test("a query with an extra unknown token falls back, ranked by tokens hit", () => {
  const result = ids("academic papers zzzzznotaword");
  assert.equal(result.mode, "any");
  assert.equal(result.items[0]?.id, academic);
  assert.equal(
    searchNotice(result.raw, result.phrase, false),
    "No exact match for “academic papers zzzzznotaword”. Showing close matches for “academic paper zzzzznotaword”.",
  );
});

test("gibberish shows no listings and retry chips for the normalized query", () => {
  const result = ids("zzzzqqqplugh");
  assert.equal(result.mode, "none");
  assert.equal(result.items.length, 0);
  assert.deepEqual(retryQueries(result.raw), ["zzzzqqqplugh"]);
});

test("a Chinese lookup query keeps the paper word", () => {
  const result = ids("查找论文", "zh");
  assert.equal(result.mode, "all");
  assert.ok(result.items.some((item) => item.id === academic));
  assert.equal(prepareQuery("查找论文").phrase, "论文");
});

test("a task chip still narrows search results", () => {
  const result = directorySearch(en, { view: "all", task: "sql", q: "find academic papers" });
  assert.equal(result.items.some((item) => item.id === academic), false);
});
