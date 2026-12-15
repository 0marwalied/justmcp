import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  alternativesTitle,
  clientTitle,
  compareTitle,
  fetchLead,
  serverAnswer,
  serverTitle,
  skillHeading,
  skillPageDescription,
  skillPageTitle,
  skillTitle,
} from "../src/lib/titles.ts";
import { displayName, allListings } from "../src/lib/load.ts";
import { worktreeAnswer, worktreeFaqs } from "../src/content/git-worktree.ts";
import { GUIDES } from "../src/content/guides.ts";

const banned = /marketplace|市场/;

test("server titles stay within 60 characters and keep MCP", () => {
  const short = serverTitle("Fetch", "en");
  assert.equal(short, "Fetch MCP Server: Setup, Tools & Auth | JustMCP");
  assert.ok(short.length <= 60);
  const long = serverTitle("A Very Long Official Documentation Lookup Server Name", "en");
  assert.ok(long.length <= 60, long);
  assert.match(long, /MCP/);
  assert.match(long, /\| JustMCP$/);
  const zh = serverTitle("Fetch", "zh");
  assert.match(zh, /MCP/);
  assert.match(zh, /安装/);
  assert.ok(zh.length <= 60, zh);
  assert.equal(banned.test(`${short} ${long} ${zh}`), false);
});

test("skill titles differ in Chinese and name SKILL.md", () => {
  const en = skillTitle("React Best Practices", "en");
  const zh = skillTitle("React Best Practices", "zh");
  assert.match(en, /SKILL\.md/);
  assert.match(en, /Agent Skill/);
  assert.ok(en.length <= 60, en);
  assert.match(zh, /SKILL\.md/);
  assert.match(zh, /安装与用法|Agent Skill/);
  assert.notEqual(en, zh);
  assert.match(skillHeading("React Best Practices", "zh"), /Agent Skill（SKILL\.md）/);
  assert.equal(banned.test(`${en} ${zh}`), false);
});

test("compare, alternatives, and client titles match the query patterns", () => {
  const compare = compareTitle("Firecrawl", "Tavily", "en");
  assert.match(compare, /Firecrawl vs Tavily/);
  assert.match(compare, /MCP/);
  assert.ok(compare.length <= 60, compare);
  const alts = alternativesTitle("Firecrawl", "en");
  assert.match(alts, /Firecrawl MCP Alternatives/);
  assert.ok(alts.length <= 60, alts);
  assert.equal(clientTitle("codex", "en", "Codex"), "Add MCP Servers to Codex (codex mcp add) | JustMCP");
  assert.equal(clientTitle("claude-code", "en", "Claude Code"), "Best MCP Servers for Claude Code | JustMCP");
  assert.equal(clientTitle("cursor", "en", "Cursor"), "Best MCP Servers for Cursor | JustMCP");
  const answer = serverAnswer({
    name: "Fetch",
    summary: "Fetch a URL and return it as markdown.",
    transport: "stdio",
    secrets: [],
    locale: "en",
  });
  assert.match(answer, /stdio/);
  assert.match(answer, /does not name a secret/);
  assert.doesNotMatch(answer, /Skipped:/);
  assert.equal(banned.test(answer), false);
});

const doubledMcp = /(?:^|[\s-])MCP(?:\s+Server)?\s+MCP(?:\s+Server)?/i;

test("server titles do not repeat MCP when the name already ends with it", () => {
  const listing = "Search Stack Overflow questions by tag for sourced technical problem research.";
  const titled = serverTitle("Stackoverflow Question Research MCP", "en", listing);
  assert.equal(titled, "Stack Overflow Question Research MCP: Setup & Auth | JustMCP");
  assert.equal(doubledMcp.test(titled), false);
  assert.ok(titled.length <= 60, titled);
  const untouched = serverTitle("Stackoverflow Question Research MCP", "en");
  assert.match(untouched, /Stackoverflow/);
  assert.equal(doubledMcp.test(untouched), false);
  const serverNamed = serverTitle("Example MCP Server", "en");
  assert.equal(doubledMcp.test(serverNamed), false);
  assert.match(serverNamed, /Example MCP Server/);
  for (const server of allListings()) {
    const text = [server.summary_en, server.description_en, server.summary_zh, server.description_zh].filter(Boolean).join(" ");
    for (const locale of ["en", "zh"] as const) {
      const title = serverTitle(displayName(server, locale), locale, text);
      assert.equal(doubledMcp.test(title), false, `${server.owner}/${server.slug} ${locale}: ${title}`);
      assert.ok(title.length <= 60, title);
    }
  }
});

test("the two English-query skill pages lead with English on the Chinese title", () => {
  const skills = JSON.parse(readFileSync(new URL("../src/data/skills.json", import.meta.url), "utf8")) as {
    slug: string;
    summary_zh: string;
  }[];
  const reactSummary = skills.find((skill) => skill.slug === "react-best-practices")?.summary_zh || "";
  const worktreeSummary = skills.find((skill) => skill.slug === "using-git-worktrees")?.summary_zh || "";
  assert.match(reactSummary, /React 与 Next\.js 性能约定/);
  assert.match(worktreeSummary, /单独的 git worktree/);
  const react = skillPageTitle("react-best-practices", "React best practices", "zh");
  assert.equal(react, "React Best Practices：React 与 Next.js 性能约定 | JustMCP");
  assert.ok(react.length <= 60, react);
  const worktree = skillPageTitle("using-git-worktrees", "Using Git Worktrees", "zh");
  assert.equal(worktree, "Using Git Worktrees：单独的 git worktree | JustMCP");
  assert.ok(worktree.length <= 60, worktree);
  const reactDesc = skillPageDescription("react-best-practices", reactSummary, "zh");
  const worktreeDesc = skillPageDescription("using-git-worktrees", worktreeSummary, "zh");
  assert.match(reactDesc, /^React Best Practices\./);
  assert.match(worktreeDesc, /^Using Git Worktrees\./);
  assert.match(worktreeDesc, /git worktree add/);
  assert.ok(reactDesc.length <= 155, reactDesc);
  assert.ok(worktreeDesc.length <= 155, worktreeDesc);
  assert.equal(skillPageTitle("react-best-practices", "React best practices", "en"), skillTitle("React best practices", "en"));
  assert.equal(skillPageTitle("react-native", "React Native", "zh"), skillTitle("React Native", "zh"));
  assert.equal(banned.test(`${react} ${worktree} ${reactDesc} ${worktreeDesc}`), false);
});

test("Fetch lead uses the listing command and stays specific", () => {
  const lead = fetchLead({
    summary: "Fetch one URL and return its contents as markdown for an agent to read.",
    command: "uvx mcp-server-fetch",
    pypi: "mcp-server-fetch",
  });
  assert.match(lead, /^Fetch MCP Server\./);
  assert.match(lead, /uvx mcp-server-fetch/);
  assert.match(lead, /mcp-server-fetch/);
  assert.ok(lead.length <= 155, lead);
  assert.equal(serverTitle("Fetch", "en").includes("Fetch MCP Server"), true);
  assert.equal(banned.test(lead), false);
});

test("git worktree copy stays inside the official manual", () => {
  const blob = ["en", "zh"]
    .flatMap((locale) => {
      const copy = worktreeAnswer(locale as "en" | "zh");
      const faqs = worktreeFaqs(locale as "en" | "zh");
      return [copy.intro, copy.error, ...copy.commands.map((item) => item.text), ...faqs.flatMap((item) => [item.q, item.a])];
    })
    .join("\n");
  for (const command of ["git worktree add", "git worktree list", "git worktree remove", "git worktree prune"]) {
    assert.match(blob, new RegExp(command));
  }
  assert.match(blob, /already used by worktree at/);
  assert.match(blob, /--force/);
  assert.match(blob, /git worktree add -b/);
  const flags = blob.match(/--[a-z0-9-]+/gi) || [];
  assert.deepEqual([...new Set(flags)], ["--force"]);
  assert.equal(/--ignore-other-worktrees|marketplace|市场/.test(blob), false);
  assert.equal(worktreeFaqs("en").length, 3);
  assert.equal(worktreeFaqs("zh").length, 3);
});

test("Codex page lede answers how to add an MCP server", () => {
  const codex = GUIDES.find((guide) => guide.slug === "codex");
  assert.ok(codex);
  assert.equal(codex.title_en, "Add an MCP server to Codex");
  assert.match(codex.lede_en, /codex mcp add/);
  assert.match(codex.lede_en, /--url/);
  assert.match(codex.lede_en, /codex mcp add <name> -- <command>/);
  assert.ok(codex.lede_en.length <= 155, codex.lede_en);
  assert.match(codex.lede_zh, /codex mcp add/);
  assert.ok(codex.lede_zh.length <= 155, codex.lede_zh);
  assert.equal(banned.test(`${codex.lede_en} ${codex.lede_zh}`), false);
});
