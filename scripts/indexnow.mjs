/**
 * Ping IndexNow with sitemap URLs that are not in seo/indexnow-state.json.
 * Usage: node scripts/indexnow.mjs [--all]
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./lib/rules.mjs";

const KEY = "9b452bed33d7e445ba7d823531f08b38";
const HOST = "justmcp.openany.si";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const STATE = path.join(ROOT, "seo/indexnow-state.json");
const FILES = ["sitemap-core.xml", "sitemap-servers.xml", "sitemap-skills.xml", "sitemap-guides.xml"];

function urlsFromXml(xml) {
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
}

function loadUrls() {
  const urls = [];
  for (const file of FILES) {
    const full = path.join(ROOT, "dist", file);
    if (!fs.existsSync(full)) {
      console.error(`Missing ${full}. Run npm run build first.`);
      process.exit(1);
    }
    urls.push(...urlsFromXml(fs.readFileSync(full, "utf8")));
  }
  return [...new Set(urls)];
}

const all = process.argv.includes("--all");
const current = loadUrls();
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, "utf8")) : { urls: [] };
const seen = new Set(Array.isArray(state.urls) ? state.urls : []);
const changed = all ? current : current.filter((url) => !seen.has(url));
console.log(`IndexNow candidates ${changed.length} of ${current.length}`);
if (changed.length === 0) {
  console.log("No new URLs.");
  process.exit(0);
}

let status = 0;
for (let offset = 0; offset < changed.length; offset += 10000) {
  const urlList = changed.slice(offset, offset + 10000);
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
  });
  status = response.status;
  console.log(`IndexNow HTTP ${response.status} for ${urlList.length} URLs`);
  if (!response.ok && response.status !== 202) {
    const text = await response.text();
    console.error(text.slice(0, 500));
    process.exit(1);
  }
}

const next = { updated: new Date().toISOString().slice(0, 10), urls: current };
fs.mkdirSync(path.dirname(STATE), { recursive: true });
fs.writeFileSync(STATE, `${JSON.stringify(next, null, 2)}\n`);
console.log(`Wrote ${STATE} after HTTP ${status}`);
