import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { compareSkillsNewest } from "../src/lib/skill-order.ts";

const skills = JSON.parse(readFileSync(new URL("../src/data/skills.json", import.meta.url), "utf8")) as {
  slug: string;
  summary_en: string;
  summary_zh: string;
  source_url: string;
  license: string;
  path: string;
  install: string;
  install_command: string;
  files: string[];
  updated?: string;
}[];

test("All Skills order is newest updated first, then slug", () => {
  const ordered = [...skills].sort(compareSkillsNewest);
  assert.ok(ordered.length > 1);
  for (let i = 1; i < ordered.length; i += 1) {
    const prev = ordered[i - 1]!;
    const next = ordered[i]!;
    const byDate = (next.updated || "").localeCompare(prev.updated || "");
    assert.ok(byDate <= 0, `${prev.slug} should be at least as new as ${next.slug}`);
    if (byDate === 0) assert.ok(prev.slug.localeCompare(next.slug) <= 0);
  }
  const oldest = [...skills].sort((a, b) => (a.updated || "").localeCompare(b.updated || ""))[0];
  assert.ok(oldest);
  assert.notEqual(ordered[0]?.slug, oldest.slug);
});

test("skill entries point at a confirmed SKILL.md and a named license", () => {
  const slugs = new Set<string>();
  for (const skill of skills) {
    assert.equal(slugs.has(skill.slug), false);
    slugs.add(skill.slug);
    assert.match(skill.source_url, /\/SKILL\.md$/);
    assert.match(skill.path, /SKILL\.md$/);
    assert.ok(skill.license === "Apache-2.0" || skill.license === "MIT");
    assert.match(skill.install_command, /^npx skills add https:\/\/github\.com\//);
    assert.ok(skill.files.includes("SKILL.md"));
    assert.equal(/marketplace/i.test(skill.summary_en + skill.summary_zh + skill.install + skill.install_command), false);
    assert.equal(/\b\d+\+?\s+skills\b/i.test(skill.summary_en), false);
  }
});
