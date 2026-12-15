import assert from "node:assert/strict";
import test from "node:test";
import { applyDirectory, taskChipIds, type DirectoryEntry } from "../src/lib/directory.ts";
import { allListings, listedServerCount } from "../src/lib/load.ts";

function entry(partial: Partial<DirectoryEntry> & Pick<DirectoryEntry, "id" | "tasks">): DirectoryEntry {
  const [owner, slug] = partial.id.split("/");
  return {
    owner: owner || "acme",
    slug: slug || "one",
    name: partial.id,
    summary: partial.summary || "Reads a public record.",
    href: `/servers/${partial.id}/`,
    letter: "A",
    categories: [],
    collections: [],
    added: "2026-01-01",
    thin: false,
    haystack: `${partial.id} ${partial.summary || ""} ${partial.tasks.join(" ")}`.toLowerCase(),
    ...partial,
  };
}

test("task chips pin the homepage examples and drop rare tasks", () => {
  const chips = taskChipIds([
    ["keyword research", "xiaohongshu"],
    ["keyword research", "email verification"],
    ["market data"],
    ["web search"],
    ["web search"],
    ["web search"],
    ["web search"],
    ["one off task"],
    ["keyword research", "keyword research"],
  ]);
  assert.deepEqual(chips.slice(0, 4), ["keyword research", "xiaohongshu", "email verification", "market data"]);
  assert.ok(chips.includes("web search"));
  assert.equal(chips.includes("one off task"), false);
});

test("collection, task, and search filters combine", () => {
  const items = [
    entry({
      id: "acme/seo",
      tasks: ["keyword research"],
      categories: ["seo-keywords"],
      collections: ["seo"],
      summary: "Pull ranked keywords.",
      haystack: "acme/seo pull ranked keywords. keyword research",
    }),
    entry({
      id: "acme/shop",
      tasks: ["keyword research", "product research"],
      categories: ["ecommerce-sourcing"],
      collections: ["sourcing"],
      summary: "Read a product sample.",
      haystack: "acme/shop read a product sample. keyword research product research",
    }),
    entry({
      id: "acme/mail",
      tasks: ["email verification"],
      categories: ["leads-companies-jobs"],
      collections: ["email"],
      summary: "Check an email address.",
      haystack: "acme/mail check an email address. email verification",
    }),
  ];
  const seoKeywords = applyDirectory(items, { view: "cat:seo-keywords", task: "keyword research", q: "ranked" });
  assert.deepEqual(seoKeywords.map((item) => item.id), ["acme/seo"]);
  const emailOnly = applyDirectory(items, { view: "col:email", task: "", q: "" });
  assert.deepEqual(emailOnly.map((item) => item.id), ["acme/mail"]);
  const missed = applyDirectory(items, { view: "col:email", task: "keyword research", q: "" });
  assert.equal(missed.length, 0);
});

test("recent view sorts by listing date and still honors the task chip", () => {
  const items = [
    entry({ id: "acme/old", tasks: ["web search"], added: "2026-01-01" }),
    entry({ id: "acme/new", tasks: ["web search"], added: "2026-12-01" }),
    entry({ id: "acme/mid", tasks: ["sql"], added: "2026-06-01" }),
  ];
  const recent = applyDirectory(items, { view: "recent", task: "web search", q: "" });
  assert.deepEqual(recent.map((item) => item.id), ["acme/new", "acme/old"]);
});

test("default All MCP order is newest catalog added date, then slug", () => {
  const items = [
    entry({
      id: "siopenany/academic-paper-research-mcp",
      tasks: ["web search"],
      added: "2026-12-10",
      listed: "2026-12-13",
      summary: "A long complete description with tools, prompts, limits, and a FAQ.",
    }),
    entry({ id: "acme/older", tasks: ["web search"], added: "2026-12-01", listed: "2026-12-13" }),
    entry({ id: "github/github-mcp-server", tasks: ["web search"], added: "2026-12-12", listed: "2026-01-01", summary: "Short." }),
    entry({ id: "cloudflare/cloudflare", tasks: ["sql"], added: "2026-12-12", listed: "2026-01-01", summary: "Short." }),
  ];
  const all = applyDirectory(items, { view: "all", task: "", q: "" });
  assert.deepEqual(
    all.map((item) => item.id),
    ["cloudflare/cloudflare", "github/github-mcp-server", "siopenany/academic-paper-research-mcp", "acme/older"],
  );
  const searched = applyDirectory(items, { view: "all", task: "web search", q: "" });
  assert.deepEqual(searched.map((item) => item.id), [
    "github/github-mcp-server",
    "siopenany/academic-paper-research-mcp",
    "acme/older",
  ]);
});

test("an unknown sidebar value does not drop listings", () => {
  const items = [entry({ id: "acme/one", tasks: ["web search"] })];
  assert.equal(applyDirectory(items, { view: "nope", task: "", q: "" }).length, 1);
});

test("listed server count is the unique non-deprecated catalog", () => {
  const ids = new Set(
    allListings()
      .filter((server) => server.status !== "deprecated")
      .map((server) => `${server.owner}/${server.slug}`),
  );
  assert.equal(listedServerCount(), ids.size);
  assert.ok(ids.size > 0);
});
