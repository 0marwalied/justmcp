import fs from "node:fs";
import path from "node:path";
import { allListings } from "../src/lib/load.ts";
import { buildRegistryCatalog } from "../src/lib/registry/convert.ts";
import { registrySchemaErrors } from "../src/lib/registry/validate.ts";

const entries = buildRegistryCatalog(allListings());
const problems: string[] = [];
for (const entry of entries) {
  const errors = registrySchemaErrors(entry);
  if (errors.length) problems.push(`${entry.server.name}: ${errors.join("; ")}`);
  const installable = Boolean(entry.server.packages?.length || entry.server.remotes?.length);
  if (!installable) problems.push(`${entry.server.name}: missing package and remote`);
}
if (problems.length) {
  console.error(problems.slice(0, 20).join("\n"));
  throw new Error(`Registry catalog failed schema checks (${problems.length})`);
}
const file = path.join(process.cwd(), "worker/registry-catalog.json");
fs.writeFileSync(file, `${JSON.stringify({ servers: entries })}\n`);
console.log(JSON.stringify({ registryServers: entries.length, bytes: fs.statSync(file).size }));
