import assert from "node:assert/strict";
import test from "node:test";
import { decideStars, main, pageHasRepo, skipReason } from "../scripts/check-star.mjs";

test("fork pull requests from other people are checked, maintainers and bots are not", () => {
  assert.equal(skipReason({ author: "siopenany", authorType: "User", isFork: "true", headRepo: "siopenany/justmcp-fork" }), "maintainer");
  assert.equal(skipReason({ author: "dependabot[bot]", authorType: "Bot", isFork: "true", headRepo: "x/y" }), "bot");
  assert.equal(skipReason({ author: "ada", authorType: "User", isFork: "false", headRepo: "siopenany/justmcp" }), "maintainer-branch");
  assert.equal(skipReason({ author: "ada", authorType: "User", isFork: "true", headRepo: "ada/justmcp" }), "");
});

test("a public star is found only on a finished list", () => {
  assert.equal(pageHasRepo([{ full_name: "siopenany/justmcp" }]), true);
  assert.equal(decideStars([{ page: [{ full_name: "other/repo" }], next: false }]), "missing");
  assert.equal(decideStars([{ page: [{ full_name: "siopenany/justmcp" }], next: true }]), "starred");
  assert.equal(decideStars([{ page: [{ full_name: "other/repo" }], next: true }]), "incomplete");
});

test("a missing public star warns and does not fail", async () => {
  const logs = [];
  const originalLog = console.log;
  console.log = (...args) => logs.push(args.join(" "));
  const previous = process.exitCode;
  process.exitCode = 0;
  try {
    await main(
      {
        PR_AUTHOR: "ada",
        PR_AUTHOR_TYPE: "User",
        PR_IS_FORK: "true",
        PR_HEAD_REPO: "ada/justmcp",
        GITHUB_TOKEN: "token",
      },
      async () => ({
        status: 200,
        ok: true,
        headers: { get: () => "" },
        json: async () => [{ full_name: "other/repo" }],
      }),
    );
    assert.equal(process.exitCode || 0, 0);
    assert.ok(logs.some((line) => line.includes("::warning::") && line.includes("optional")));
  } finally {
    console.log = originalLog;
    process.exitCode = previous;
  }
});
