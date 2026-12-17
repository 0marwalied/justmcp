import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { REACT_PRACTICES, reactPracticeIntro } from "../src/content/react-practices.ts";
import { SPEC_INSTALL_NPX, SPEC_RELATED, specUseCases } from "../src/content/spec-skill.ts";
import { TAVILY_DOC_TOOLS, TAVILY_LOCAL, TAVILY_REMOTE, TAVILY_REMOTE_COMMANDS } from "../src/content/tavily-page.ts";
import { skillOutline } from "../src/lib/skill-md.ts";
import { skillPageDescription, skillPageLead } from "../src/lib/titles.ts";

const banned = /marketplace|市场|first directory|only directory|唯一|第一家/i;

test("react practices follow the skill outline and stay off catalog totals", () => {
  const markdown = readFileSync(new URL("../src/data/skill-docs/react-best-practices.md", import.meta.url), "utf8");
  assert.deepEqual(
    REACT_PRACTICES.map((item) => item.en),
    skillOutline(markdown),
  );
  const blob = [
    reactPracticeIntro("en"),
    reactPracticeIntro("zh"),
    ...REACT_PRACTICES.flatMap((item) => [item.en, item.zh, ...item.rules.flatMap((rule) => [rule.id, rule.en, rule.zh])]),
  ].join("\n");
  assert.equal(/\b70\b/.test(blob), false);
  assert.equal(banned.test(blob), false);
  assert.match(blob, /async-parallel/);
  assert.match(blob, /Promise\.all/);
  assert.match(reactPracticeIntro("zh"), /性能约定/);
  const zh = skillPageDescription("react-best-practices", "在编写或复查界面代码时采用 Vercel 的 React 与 Next.js 性能约定。", "zh");
  assert.match(zh, /^Vercel 的 React 与 Next\.js 性能约定/);
  assert.equal(zh.includes("React Best Practices (Vercel)"), false);
  const en = skillPageLead("react-best-practices", "en") || "";
  assert.match(en, /waterfalls/);
  assert.ok(en.length <= 155, en);
});

test("spec and tavily copy names verified installs and related pages", () => {
  const spec = specUseCases("en").map((item) => item.body).join(" ");
  assert.match(spec, /before a person has reviewed|reviewed the current/);
  assert.match(spec, /30 minutes/);
  assert.match(spec, /single-line fix/);
  assert.match(SPEC_INSTALL_NPX, /npx skills add/);
  assert.ok(SPEC_RELATED.includes("planning-and-task-breakdown"));
  assert.equal(TAVILY_REMOTE, "https://mcp.tavily.com/mcp/");
  assert.equal(TAVILY_LOCAL, "npx -y tavily-mcp@latest");
  assert.ok(TAVILY_REMOTE_COMMANDS.some((line) => line.includes("codex mcp add tavily --url")));
  assert.deepEqual(
    TAVILY_DOC_TOOLS.map((tool) => tool.name),
    ["tavily_search", "tavily_extract", "tavily_crawl", "tavily_map", "tavily_research"],
  );
  const view = readFileSync(new URL("../src/views/SkillDetail.astro", import.meta.url), "utf8");
  assert.match(view, /Stripe MCP server/);
  assert.match(view, /embedEnglishDoc/);
  assert.match(view, /serverPath\(locale, stripeServer\)/);
  assert.match(view, /https:\/\/mcp\.stripe\.com/);
  const detail = readFileSync(new URL("../src/views/Detail.astro", import.meta.url), "utf8");
  assert.match(detail, /firecrawl-vs-tavily/);
  assert.match(detail, /TAVILY_REMOTE/);
  const joined = `${spec} ${specUseCases("zh").map((item) => item.body).join(" ")}`;
  assert.equal(banned.test(joined), false);
});
