import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { allListings } from "../src/lib/load.ts";
import { buildRegistryCatalog, toRegistryServer, type RegistryListing } from "../src/lib/registry/convert.ts";
import { handleRegistry, parseRegistryPath, userAgentFamily } from "../src/lib/registry/http.ts";
import { gallerySettingsSnippet, GALLERY_SERVICE_URL } from "../src/lib/registry/settings.ts";
import { registrySchemaErrors } from "../src/lib/registry/validate.ts";

const banned = /marketplace|市场|第一|唯一|最好/;

function listing(partial: Partial<RegistryListing> & Pick<RegistryListing, "owner" | "slug">): RegistryListing {
  return {
    name: partial.name || "Example",
    summary_en: partial.summary_en || "Reads a public record and returns the fields the page already lists.",
    indexable: partial.indexable ?? true,
    transport: partial.transport || "stdio",
    install: partial.install || { npm: "@acme/example", command: "npx", args: ["-y", "@acme/example"] },
    added: "2026-03-01",
    source: "verified",
    ...partial,
  };
}

test("VS Code setting is the origin, not the /v0.1 path", () => {
  assert.equal(GALLERY_SERVICE_URL, "https://justmcp.openany.si");
  assert.equal(
    gallerySettingsSnippet,
    `{
  "chat.mcp.gallery.serviceUrl": "https://justmcp.openany.si"
}`,
  );
  assert.equal(gallerySettingsSnippet.includes("/v0.1"), false);
  const page = fs.readFileSync("src/views/RegistryGuide.astro", "utf8");
  const connect = fs.readFileSync("src/views/Connect.astro", "utf8");
  assert.match(page, /gallerySettingsSnippet/);
  assert.match(connect, /registryGuidePath/);
  assert.equal(banned.test(page), false);
  assert.match(fs.readFileSync("src/pages/zh/use-with/mcp-registry.astro", "utf8"), /locale="zh"/);
});

test("sitemap and llms.txt link the registry tutorial", () => {
  const sitemap = fs.readFileSync("src/lib/sitemap-build.ts", "utf8");
  const llms = fs.readFileSync("src/lib/llms.ts", "utf8");
  assert.match(sitemap, /\/use-with\/mcp-registry\//);
  assert.match(llms, /\/use-with\/mcp-registry\//);
  assert.equal(/marketplace/i.test(llms), false);
});

test("the December 2026 submit guide is English, indexable, and linked", () => {
  const page = fs.readFileSync("src/views/WhereToSubmit.astro", "utf8");
  const submit = fs.readFileSync("src/views/Submit.astro", "utf8");
  const footer = fs.readFileSync("src/layouts/Base.astro", "utf8");
  const sitemap = fs.readFileSync("src/lib/sitemap-build.ts", "utf8");
  const llms = fs.readFileSync("src/lib/llms.ts", "utf8");
  assert.match(page, /17 December 2026/);
  assert.match(page, /faqJsonLd/);
  assert.match(page, /indexable=\{true\}/);
  assert.match(page, /alternatesFor\(path, false\)/);
  assert.match(page, /pulsemcp\.com\/submit/);
  assert.match(page, /now part of Arcade/);
  assert.equal(/marketplace/i.test(page), false);
  assert.match(page, /open submission/);
  assert.match(submit, /submitDirectoriesPath/);
  assert.match(footer, /\/guides\/where-to-submit-mcp-server\//);
  assert.match(sitemap, /submitDirectoriesPath\(\), false, today/);
  assert.match(llms, /submitDirectoriesPath/);
  assert.match(fs.readFileSync("src/lib/paths.ts", "utf8"), /\/guides\/where-to-submit-mcp-server\//);
});

test("conversion keeps real install data and drops thin, deprecated, and command-only rows", () => {
  const npm = toRegistryServer(
    listing({
      owner: "acme",
      slug: "seo",
      registry_name: "com.acme/seo",
      source_url: "https://registry.modelcontextprotocol.io/v0/servers/com.acme%2Fseo/versions/1.2.3",
      repo: "https://github.com/acme/seo",
      website: "https://acme.example/seo",
      install: {
        npm: "@acme/seo",
        command: "npx",
        args: ["-y", "@acme/seo"],
        env: [{ name: "ACME_KEY", secret: true, required: true, description: "API key for the data tools." }],
      },
    }),
  );
  assert.ok(npm);
  assert.equal(npm.server.name, "com.acme/seo");
  assert.equal(npm.server.version, "1.2.3");
  assert.equal(npm.server.packages?.[0]?.registryType, "npm");
  assert.equal(npm.server.packages?.[0]?.identifier, "@acme/seo");
  assert.equal(npm.server.packages?.[0]?.version, undefined);
  assert.equal(npm.server.packages?.[0]?.runtimeArguments?.[0]?.value, "-y");
  assert.equal(npm.server.packages?.[0]?.environmentVariables?.[0]?.isSecret, true);
  assert.equal(npm._meta["si.openany.justmcp/listing"].versionSource, "registry");
  assert.equal(npm._meta["si.openany.justmcp/listing"].page, "https://justmcp.openany.si/servers/acme/seo/");
  assert.deepEqual(registrySchemaErrors(npm), []);

  const remote = toRegistryServer(
    listing({
      owner: "acme",
      slug: "remote",
      transport: "sse",
      install: { url: "https://mcp.example.com/sse" },
      name: "Remote",
    }),
  );
  assert.equal(remote?.server.remotes?.[0]?.type, "sse");
  assert.equal(remote?.server.remotes?.[0]?.url, "https://mcp.example.com/sse");
  assert.equal(remote?.server.packages, undefined);
  assert.equal(remote?.server.version, "2026-03-01");
  assert.equal(remote?._meta["si.openany.justmcp/listing"].versionSource, "listing-date");
  assert.equal(remote?.server.name, "si.openany.justmcp/acme.remote");
  assert.deepEqual(registrySchemaErrors(remote!), []);

  assert.equal(toRegistryServer(listing({ owner: "acme", slug: "thin", thin: true, indexable: false })), undefined);
  assert.equal(
    toRegistryServer(listing({ owner: "acme", slug: "old", status: "deprecated", indexable: false })),
    undefined,
  );
  assert.equal(
    toRegistryServer(listing({ owner: "acme", slug: "cmd", indexable: true, install: { command: "my-mcp", args: ["--stdio"] } })),
    undefined,
  );
  assert.equal(toRegistryServer(listing({ owner: "acme", slug: "hidden", indexable: false })), undefined);
});

test("list, search, cursor, and version routes match a VS Code gallery request", async () => {
  const catalog = buildRegistryCatalog([
    listing({ owner: "acme", slug: "seo", name: "Acme SEO", registry_name: "com.acme/seo", summary_en: "Keyword gap research for a domain." }),
    listing({
      owner: "acme",
      slug: "pages",
      name: "Page audit",
      transport: "streamable-http",
      install: { url: "https://audit.example/mcp" },
      summary_en: "Audit one public page.",
      registry_updated: "2026-04-02T15:04:05.000Z",
    }),
    listing({ owner: "other", slug: "mail", name: "Mail", registry_name: "com.other/mail", summary_en: "Check a mailbox record." }),
  ]);
  assert.deepEqual(
    catalog.map((entry) => entry.server.name),
    ["com.acme/seo", "com.other/mail", "si.openany.justmcp/acme.pages"],
  );

  const logs: string[] = [];
  const quiet = () => {};
  const response = await handleRegistry(
    new Request("https://justmcp.openany.si/v0.1/servers?limit=1&version=latest", {
      headers: { "user-agent": "Visual Studio Code/1.96.0" },
    }),
    catalog,
    (line) => logs.push(line),
  );
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), "*");
  assert.match(response.headers.get("content-type") || "", /application\/json/);
  assert.match(response.headers.get("cache-control") || "", /max-age=/);
  const body = await response.json();
  assert.equal(body.servers.length, 1);
  assert.equal(body.metadata.count, 1);
  assert.equal(typeof body.metadata.nextCursor, "string");
  assert.equal(body.servers[0].server.name, "com.acme/seo");
  assert.equal(logs[0], "justmcp_registry method=GET route=list status=200 ua=vscode");

  const search = await handleRegistry(
    new Request("https://justmcp.openany.si/v0.1/servers?search=page%20audit&version=latest&limit=5"),
    catalog,
    quiet,
  );
  const found = await search.json();
  assert.equal(found.servers.length, 1);
  assert.equal(found.servers[0].server.title, "Page audit");

  const next = await handleRegistry(
    new Request(`https://justmcp.openany.si/v0.1/servers?limit=1&version=latest&cursor=${encodeURIComponent(body.metadata.nextCursor)}`),
    catalog,
    quiet,
  );
  const page = await next.json();
  assert.equal(page.servers[0].server.name, "com.other/mail");

  const badCursor = await handleRegistry(new Request("https://justmcp.openany.si/v0.1/servers?cursor=not-a-cursor"), catalog, quiet);
  assert.equal(badCursor.status, 400);
  assert.equal((await badCursor.text()).trim(), "Invalid cursor parameter");

  const since = await handleRegistry(
    new Request("https://justmcp.openany.si/v0.1/servers?updated_since=2026-04-01T00:00:00Z&limit=10"),
    catalog,
    quiet,
  );
  const recent = await since.json();
  assert.deepEqual(
    recent.servers.map((entry: { server: { name: string } }) => entry.server.name),
    ["si.openany.justmcp/acme.pages"],
  );

  const encoded = "com.acme%2Fseo";
  assert.deepEqual(parseRegistryPath(`/v0.1/servers/${encoded}/versions/latest`), {
    kind: "version",
    name: "com.acme/seo",
    version: "latest",
  });
  const detail = await handleRegistry(new Request(`https://justmcp.openany.si/v0.1/servers/${encoded}/versions/latest`), catalog, quiet);
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).server.version, "2026-03-01");

  const versions = await handleRegistry(new Request(`https://justmcp.openany.si/v0.1/servers/${encoded}/versions`), catalog, quiet);
  assert.equal((await versions.json()).metadata.count, 1);

  const missing = await handleRegistry(
    new Request("https://justmcp.openany.si/v0.1/servers/com.missing%2Fnope/versions/1.0.0"),
    catalog,
    quiet,
  );
  assert.equal(missing.status, 404);
  assert.equal((await missing.json()).error, "Server not found");

  const wrong = await handleRegistry(new Request(`https://justmcp.openany.si/v0.1/servers/${encoded}/versions/9.9.9`), catalog, quiet);
  assert.equal((await wrong.json()).error, "Server version not found");

  const options = await handleRegistry(
    new Request("https://justmcp.openany.si/v0.1/servers", { method: "OPTIONS", headers: { origin: "https://vscode.dev" } }),
    catalog,
    quiet,
  );
  assert.equal(options.status, 204);
  assert.equal(options.headers.get("access-control-allow-origin"), "*");
  assert.match(options.headers.get("access-control-allow-methods") || "", /GET/);

  const head = await handleRegistry(new Request("https://justmcp.openany.si/v0.1/servers?limit=1", { method: "HEAD" }), catalog, quiet);
  assert.equal(head.status, 200);
  assert.equal(await head.text(), "");

  assert.equal(userAgentFamily("GitHub-Copilot/1.0"), "github-copilot");
  assert.equal(userAgentFamily("curl/8.7.1"), "curl");
});

test("live catalog matches the official server.json schema and stays installable", () => {
  const entries = buildRegistryCatalog(allListings());
  assert.ok(entries.length > 0);
  const names = new Set<string>();
  for (const entry of entries) {
    assert.equal(names.has(entry.server.name), false, entry.server.name);
    names.add(entry.server.name);
    assert.ok(entry.server.packages?.length || entry.server.remotes?.length, entry.server.name);
    assert.ok(entry.server.description.length <= 100, entry.server.name);
    assert.match(entry.server.name, /^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/);
    const errors = registrySchemaErrors(entry);
    assert.deepEqual(errors, [], entry.server.name);
    const listing = entry._meta["si.openany.justmcp/listing"];
    assert.match(listing.page, /^https:\/\/justmcp\.openany\.si\/servers\/.+/);
  }
  const ids = new Set(entries.map((entry) => `${entry._meta["si.openany.justmcp/listing"].owner}/${entry._meta["si.openany.justmcp/listing"].slug}`));
  assert.equal(ids.has("buildonce-ai/ai-pages"), false);
  assert.equal(ids.has("siopenany/competitor-seo-research-mcp"), true);
});
