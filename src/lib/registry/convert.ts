import { site } from "../../site.config.ts";

/**
 * One registry record per indexable listing that already has a package or a remote URL.
 * Fields come from the listing. A missing upstream version uses the listing day, and that
 * source is recorded under si.openany.justmcp/listing.versionSource.
 */

const SERVER_SCHEMA = "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json";
const NAME_RE = /^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const HTTP_URL_RE = /^https?:\/\/\S+$/;
const RANGE_RE = /[\^~*]|>=|<=|\d\.x(?:\.|$)/;

export interface RegistryInstall {
  npm?: string;
  pypi?: string;
  docker?: string;
  url?: string;
  command?: string;
  args?: string[];
  env?: Array<{
    name: string;
    secret?: boolean;
    required?: boolean;
    description?: string;
    default?: string;
  }>;
}

export interface RegistryListing {
  owner: string;
  slug: string;
  name?: string;
  summary_en?: string;
  indexable?: boolean;
  thin?: boolean;
  status?: string;
  repo?: string;
  subfolder?: string;
  transport?: string;
  install?: RegistryInstall;
  registry_name?: string;
  source_url?: string;
  source?: string;
  website?: string;
  docs_url?: string;
  logo?: string;
  logo_webp?: string;
  added?: string;
  last_updated?: string;
  registry_updated?: string;
  version?: string;
}

export interface RegistryArgument {
  type: "positional";
  value: string;
}

export interface RegistryEnv {
  name: string;
  description?: string;
  isRequired?: boolean;
  isSecret?: boolean;
  default?: string;
}

export interface RegistryPackage {
  registryType: "npm" | "pypi" | "oci";
  identifier: string;
  transport: { type: "stdio" };
  registryBaseUrl?: string;
  version?: string;
  runtimeHint?: string;
  runtimeArguments?: RegistryArgument[];
  packageArguments?: RegistryArgument[];
  environmentVariables?: RegistryEnv[];
}

export interface RegistryRemote {
  type: "streamable-http" | "sse";
  url: string;
}

export interface RegistryServerDetail {
  $schema: string;
  name: string;
  description: string;
  version: string;
  title?: string;
  websiteUrl?: string;
  repository?: { url: string; source: string; subfolder?: string };
  icons?: Array<{ src: string; mimeType: string }>;
  packages?: RegistryPackage[];
  remotes?: RegistryRemote[];
}

export interface RegistryMeta {
  "io.modelcontextprotocol.registry/official": {
    status: "active";
    isLatest: true;
    publishedAt?: string;
    updatedAt?: string;
  };
  "si.openany.justmcp/listing": {
    page: string;
    source: string;
    owner: string;
    slug: string;
    versionSource: "registry" | "listing-date";
  };
}

export interface RegistryServer {
  server: RegistryServerDetail;
  _meta: RegistryMeta;
}

function clip(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1).trimEnd();
  return cut ? `${cut}…` : clean.slice(0, max);
}

function dayOf(value: string | undefined): string | undefined {
  const day = String(value || "").slice(0, 10);
  return DAY_RE.test(day) ? day : undefined;
}

function dateTime(value: string | undefined): string | undefined {
  if (!value) return undefined;
  if (DAY_RE.test(value)) return `${value}T00:00:00.000Z`;
  if (/^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  return undefined;
}

function specificVersion(value: string | undefined): string | undefined {
  const version = String(value || "").trim();
  if (!version || version === "latest" || version.length > 255) return undefined;
  if (RANGE_RE.test(version)) return undefined;
  return version;
}

function versionFromSource(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const match = url.match(/\/versions\/([^/?#]+)$/);
  if (!match?.[1]) return undefined;
  try {
    return specificVersion(decodeURIComponent(match[1]));
  } catch {
    return undefined;
  }
}

function listingVersion(listing: RegistryListing): { version: string; source: "registry" | "listing-date" } | undefined {
  const fromRegistry = versionFromSource(listing.source_url) || specificVersion(listing.version);
  if (fromRegistry) return { version: fromRegistry, source: "registry" };
  const day = dayOf(listing.last_updated) || dayOf(listing.registry_updated) || dayOf(listing.added);
  if (!day) return undefined;
  return { version: day, source: "listing-date" };
}

function serverName(listing: RegistryListing): string | undefined {
  const official = listing.registry_name?.trim() || "";
  if (official.length >= 3 && official.length <= 200 && NAME_RE.test(official)) return official;
  const token = `${listing.owner}.${listing.slug}`
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!token) return undefined;
  const name = `si.openany.justmcp/${token}`;
  return name.length <= 200 ? name : undefined;
}

function httpsUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return undefined;
    return url.toString();
  } catch {
    return undefined;
  }
}

function repository(listing: RegistryListing): RegistryServerDetail["repository"] | undefined {
  const raw = httpsUrl(listing.repo);
  if (!raw) return undefined;
  const url = new URL(raw);
  const host = url.hostname.replace(/^www\./, "");
  const source = host === "github.com" ? "github" : host === "gitlab.com" ? "gitlab" : host === "bitbucket.org" ? "bitbucket" : "";
  if (!source) return undefined;
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 2) return undefined;
  const repo = parts[1]?.replace(/\.git$/, "") || "";
  if (!parts[0] || !repo) return undefined;
  const result: NonNullable<RegistryServerDetail["repository"]> = {
    url: `https://${host}/${parts[0]}/${repo}`,
    source,
  };
  const subfolder = listing.subfolder?.trim() || "";
  if (subfolder && !subfolder.startsWith("/") && !subfolder.split("/").includes("..")) result.subfolder = subfolder;
  return result;
}

function mimeType(src: string): string | undefined {
  const path = src.split("?")[0]?.toLowerCase() || "";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".webp")) return "image/webp";
  if (path.endsWith(".svg")) return "image/svg+xml";
  return undefined;
}

function icon(listing: RegistryListing): { src: string; mimeType: string } | undefined {
  const raw = listing.logo_webp || listing.logo;
  if (!raw) return undefined;
  const absolute = raw.startsWith("/") ? new URL(raw, site.url).toString() : raw;
  if (!absolute.startsWith("https://") || absolute.length > 255) return undefined;
  const mime = mimeType(absolute);
  if (!mime) return undefined;
  return { src: absolute, mimeType: mime };
}

function website(listing: RegistryListing): string | undefined {
  for (const candidate of [listing.website, listing.docs_url]) {
    const url = httpsUrl(candidate);
    if (!url) continue;
    if (new URL(url).hostname === "justmcp.openany.si") continue;
    return url;
  }
  return undefined;
}

function splitPinned(spec: string, scoped: boolean): { identifier: string; version?: string } {
  if (scoped) {
    const slash = spec.indexOf("/");
    const at = spec.indexOf("@", slash === -1 ? 1 : slash + 1);
    if (at === -1) return { identifier: spec };
    return { identifier: spec.slice(0, at), version: specificVersion(spec.slice(at + 1)) };
  }
  const at = spec.lastIndexOf("@");
  if (at <= 0) return { identifier: spec };
  return { identifier: spec.slice(0, at), version: specificVersion(spec.slice(at + 1)) };
}

function cleanIdentifier(value: string | undefined): string | undefined {
  const text = String(value || "").trim();
  if (!text || /\s/.test(text) || text.startsWith("http://") || text.startsWith("https://")) return undefined;
  if (text === "npx" || text === "uvx" || text === "docker") return undefined;
  return text;
}

function envVars(install: RegistryInstall | undefined): RegistryEnv[] | undefined {
  const rows: RegistryEnv[] = [];
  for (const variable of install?.env ?? []) {
    if (!variable?.name || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(variable.name)) continue;
    const row: RegistryEnv = { name: variable.name };
    const description = clip(variable.description || "", 240);
    if (description) row.description = description;
    if (variable.required) row.isRequired = true;
    if (variable.secret) row.isSecret = true;
    if (!variable.secret && typeof variable.default === "string" && variable.default) row.default = variable.default;
    if (!row.description && !row.isRequired && !row.isSecret && !row.default) continue;
    rows.push(row);
  }
  return rows.length ? rows : undefined;
}

function positional(values: string[]): RegistryArgument[] | undefined {
  const args = values.filter(Boolean).map((value) => ({ type: "positional" as const, value }));
  return args.length ? args : undefined;
}

function packageFromNpm(install: RegistryInstall): RegistryPackage | undefined {
  const parsed = splitPinned(cleanIdentifier(install.npm) || "", String(install.npm || "").trim().startsWith("@"));
  if (!parsed.identifier) return undefined;
  const args = (install.args ?? []).filter((item) => typeof item === "string" && item.length);
  const rest = [...args];
  const runtime: string[] = [];
  if ((install.command || "npx") === "npx" && (rest[0] === "-y" || rest[0] === "--yes")) runtime.push(rest.shift() || "");
  else if (!install.command) runtime.push("-y");
  if (rest[0] === parsed.identifier) rest.shift();
  const pkg: RegistryPackage = {
    registryType: "npm",
    identifier: parsed.identifier,
    registryBaseUrl: "https://registry.npmjs.org",
    transport: { type: "stdio" },
  };
  if (parsed.version) pkg.version = parsed.version;
  const runtimeArguments = positional(runtime);
  if (runtimeArguments) {
    pkg.runtimeHint = "npx";
    pkg.runtimeArguments = runtimeArguments;
  }
  const packageArguments = positional(rest);
  if (packageArguments) pkg.packageArguments = packageArguments;
  const environmentVariables = envVars(install);
  if (environmentVariables) pkg.environmentVariables = environmentVariables;
  return pkg;
}

function packageFromPypi(install: RegistryInstall): RegistryPackage | undefined {
  const raw = cleanIdentifier(install.pypi);
  if (!raw) return undefined;
  const pinned = raw.includes("==") ? raw.split("==") : [raw];
  const identifier = pinned[0] || "";
  const version = specificVersion(pinned[1]);
  if (!identifier || identifier.includes("==")) return undefined;
  const args = (install.args ?? []).filter((item) => typeof item === "string" && item.length);
  const rest = [...args];
  if (rest[0] === identifier || rest[0] === raw) rest.shift();
  const pkg: RegistryPackage = {
    registryType: "pypi",
    identifier,
    registryBaseUrl: "https://pypi.org",
    transport: { type: "stdio" },
  };
  if (version) pkg.version = version;
  const packageArguments = positional(rest);
  if (packageArguments) pkg.packageArguments = packageArguments;
  const environmentVariables = envVars(install);
  if (environmentVariables) pkg.environmentVariables = environmentVariables;
  return pkg;
}

function packageFromDocker(install: RegistryInstall): RegistryPackage | undefined {
  const identifier = cleanIdentifier(install.docker);
  if (!identifier) return undefined;
  const pkg: RegistryPackage = {
    registryType: "oci",
    identifier,
    transport: { type: "stdio" },
  };
  const environmentVariables = envVars(install);
  if (environmentVariables) pkg.environmentVariables = environmentVariables;
  return pkg;
}

function remoteFor(listing: RegistryListing, hasPackage: boolean): RegistryRemote | undefined {
  const url = String(listing.install?.url || "").trim();
  if (!HTTP_URL_RE.test(url)) return undefined;
  const transport = listing.transport;
  const urlOnly = !hasPackage && !listing.install?.command;
  if (transport !== "sse" && transport !== "streamable-http" && !urlOnly) return undefined;
  return { type: transport === "sse" ? "sse" : "streamable-http", url };
}

export function toRegistryServer(listing: RegistryListing): RegistryServer | undefined {
  if (!listing.indexable || listing.thin || listing.status === "deprecated") return undefined;
  if (!listing.owner || !listing.slug) return undefined;
  const name = serverName(listing);
  const versionInfo = listingVersion(listing);
  const description = clip(listing.summary_en || "", 100);
  if (!name || !versionInfo || !description) return undefined;

  const install = listing.install || {};
  const packages = [packageFromNpm(install), packageFromPypi(install), packageFromDocker(install)].filter(
    (item): item is RegistryPackage => Boolean(item),
  );
  const remote = remoteFor(listing, packages.length > 0);
  if (!packages.length && !remote) return undefined;

  const title = clip(listing.name || "", 100);
  const server: RegistryServerDetail = {
    $schema: SERVER_SCHEMA,
    name,
    description,
    version: versionInfo.version,
  };
  if (title) server.title = title;
  const siteUrl = website(listing);
  if (siteUrl) server.websiteUrl = siteUrl;
  const repo = repository(listing);
  if (repo) server.repository = repo;
  const image = icon(listing);
  if (image) server.icons = [image];
  if (packages.length) server.packages = packages;
  if (remote) server.remotes = [remote];

  const publishedAt = dateTime(dayOf(listing.added));
  const updatedAt =
    dateTime(listing.registry_updated) || dateTime(dayOf(listing.last_updated)) || dateTime(dayOf(listing.registry_updated)) || publishedAt;
  const official: RegistryMeta["io.modelcontextprotocol.registry/official"] = { status: "active", isLatest: true };
  if (publishedAt) official.publishedAt = publishedAt;
  if (updatedAt) official.updatedAt = updatedAt;

  return {
    server,
    _meta: {
      "io.modelcontextprotocol.registry/official": official,
      "si.openany.justmcp/listing": {
        page: `${site.url}/servers/${listing.owner}/${listing.slug}/`,
        source: listing.source || "verified",
        owner: listing.owner,
        slug: listing.slug,
        versionSource: versionInfo.source,
      },
    },
  };
}

/** Stable catalog: one name each, server name then version, both ascending. */
export function buildRegistryCatalog(listings: RegistryListing[]): RegistryServer[] {
  const ordered = [...listings].sort((a, b) => `${a.owner}/${a.slug}`.localeCompare(`${b.owner}/${b.slug}`));
  const byName = new Map<string, RegistryServer>();
  for (const listing of ordered) {
    const entry = toRegistryServer(listing);
    if (!entry || byName.has(entry.server.name)) continue;
    byName.set(entry.server.name, entry);
  }
  return [...byName.values()].sort(
    (a, b) => a.server.name.localeCompare(b.server.name) || a.server.version.localeCompare(b.server.version),
  );
}
