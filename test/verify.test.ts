import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { badgeEligible, badgeSvg, selectCohort, verificationSummary } from "../scripts/lib/verify.mjs";
import { listingsTouchedByPullRequest } from "../scripts/lib/validate-scope.mjs";

test("verification records keep install, connection, tools, and function tests apart", () => {
  const document = JSON.parse(fs.readFileSync("data/verifications.json", "utf8"));
  const rows = Object.entries(document.servers);
  assert.ok(rows.length >= 50, `expected at least 50 checked servers, got ${rows.length}`);
  assert.equal(document.last_verified, "2026-12-13");
  assert.match(document.note, /function_tested is false/);
  for (const [id, record] of rows) {
    assert.match(id, /^[^/]+\/[^/]+$/);
    assert.equal(typeof record.install_verified, "boolean");
    assert.equal(typeof record.install_evidence, "string");
    assert.ok(record.install_evidence.length > 0);
    assert.equal(typeof record.connection_verified, "boolean");
    assert.equal(typeof record.connection_evidence, "string");
    assert.equal(typeof record.tools_discovered, "boolean");
    assert.equal(typeof record.tools_count, "number");
    assert.ok(Array.isArray(record.tool_names));
    assert.equal(record.function_tested, false);
    assert.equal(record.last_verified, "2026-12-13");
    assert.equal(typeof record.scope, "string");
    if (record.tools_discovered) {
      assert.ok(record.tools_count > 0);
      assert.ok(record.tool_names.length > 0);
      assert.ok(record.connection_verified);
    } else {
      assert.equal(record.tools_count, 0);
    }
    if (!record.scope.includes("json-rpc initialize")) {
      assert.equal(record.connection_verified, false);
    }
  }
  const seo = document.servers["siopenany/competitor-seo-research-mcp"];
  assert.equal(seo.install_verified, true);
  assert.match(seo.install_evidence, /HTTP 200 version /);
  assert.equal(seo.connection_verified, false);
  const exa = document.servers["exa-labs/exa-mcp-server"];
  assert.equal(exa.connection_verified, true);
  assert.equal(exa.tools_discovered, true);
  assert.deepEqual(exa.tool_names, ["web_search_exa", "web_fetch_exa"]);
});

test("badges exist only after install or connection verification", () => {
  const failed = {
    install_verified: false,
    connection_verified: false,
    function_tested: false,
  };
  const installed = { install_verified: true, connection_verified: false, function_tested: false };
  assert.equal(badgeEligible(failed), false);
  assert.equal(badgeEligible(installed), true);
  const svg = badgeSvg(installed);
  assert.match(svg, /Listed on JustMCP/);
  assert.match(svg, /install checked/);
  assert.doesNotMatch(svg, /Verified on JustMCP/);
  assert.doesNotMatch(svg, /marketplace|市场|Function tested|function_tested/i);
  const summary = verificationSummary(installed);
  assert.equal(summary.checked, true);
  assert.equal(summary.function_tested, false);
  assert.equal(verificationSummary(undefined).checked, false);
  assert.equal(verificationSummary(undefined).install_verified, null);
});

test("the cohort skips thin and deprecated listings", () => {
  const listings = [
    { owner: "siopenany", slug: "one", data: { first_party: true, install: { npm: "@openanysi/one" }, status: "active" } },
    { owner: "acme", slug: "thin", data: { thin: true, install: { url: "https://example.com/mcp" }, transport: "streamable-http" } },
    { owner: "acme", slug: "old", data: { status: "deprecated", install: { npm: "old" } } },
    { owner: "acme", slug: "pkg", data: { install: { pypi: "pkg" }, status: "active" } },
  ];
  const ids = selectCohort(listings).map((item) => item.slug);
  assert.deepEqual(ids, ["one", "pkg"]);
});

test("pull request online checks cover only changed listing files", () => {
  const listings = [
    { owner: "acme", slug: "one", data: { repo: "https://github.com/acme/one" } },
    { owner: "acme", slug: "two", data: { repo: "https://github.com/acme/two" } },
    { owner: "old", slug: "archived", data: { repo: "https://github.com/old/archived" } },
  ];
  const touched = listingsTouchedByPullRequest(listings, ["servers/acme/one.json", "README.md", "src/views/Detail.astro"]);
  assert.deepEqual(touched.map((item) => item.slug), ["one"]);
  assert.deepEqual(listingsTouchedByPullRequest(listings, ["src/lib/llms.ts"]), []);
});
