/**
 * Live-check the curated cohort and write data/verifications.json.
 * function_tested is always false: this script never calls a tool.
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, walkListings } from "./lib/rules.mjs";
import { badgeEligible, selectCohort, verifyListing, writeBadges, VERIFIED_DAY } from "./lib/verify.mjs";

const listings = walkListings().filter((item) => item.data);
const cohort = selectCohort(listings);
const servers = {};
let index = 0;

async function worker() {
  while (index < cohort.length) {
    const current = cohort[index++];
    const id = `${current.owner}/${current.slug}`;
    try {
      servers[id] = await verifyListing(current);
      const row = servers[id];
      console.log(`${id} install=${row.install_verified} connection=${row.connection_verified} tools=${row.tools_count}`);
    } catch (error) {
      servers[id] = {
        install_verified: false,
        install_evidence: `checker ${error.message || error}`,
        connection_verified: false,
        connection_evidence: "Skipped: the checker threw before a handshake.",
        tools_discovered: false,
        tools_count: 0,
        tool_names: [],
        tools_evidence: "Skipped: the checker threw.",
        function_tested: false,
        last_verified: VERIFIED_DAY,
        scope: "checker error",
      };
      console.log(`${id} error`);
    }
  }
}

await Promise.all(Array.from({ length: Math.min(8, cohort.length) }, () => worker()));

const ordered = Object.fromEntries(Object.entries(servers).sort(([a], [b]) => a.localeCompare(b)));
const document = {
  last_verified: VERIFIED_DAY,
  note: "install_verified means a declared npm or PyPI package returned HTTP 200 with a version, or the remote HTTPS URL answered. connection_verified means JSON-RPC initialize returned HTTP 200 with a result. tools_discovered lists names returned by tools/list. function_tested is false: no tool was called.",
  servers: ordered,
};
const out = path.join(ROOT, "data/verifications.json");
fs.writeFileSync(out, `${JSON.stringify(document, null, 2)}\n`);
const badges = writeBadges(ordered, path.join(ROOT, "public/badges"));
const install = Object.values(ordered).filter((item) => item.install_verified).length;
const connection = Object.values(ordered).filter((item) => item.connection_verified).length;
const tools = Object.values(ordered).filter((item) => item.tools_discovered).length;
console.log(JSON.stringify({ checked: cohort.length, install_verified: install, connection_verified: connection, tools_discovered: tools, badges, eligible: Object.values(ordered).filter(badgeEligible).length }));
