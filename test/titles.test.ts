import assert from "node:assert/strict";
import test from "node:test";
import {
  alternativesTitle,
  clientTitle,
  compareTitle,
  serverAnswer,
  serverTitle,
  skillHeading,
  skillTitle,
} from "../src/lib/titles.ts";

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
