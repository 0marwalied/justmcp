/**
 * Live checks for a JustMCP listing. Each field is a different check.
 * A package that exists, or an HTTP handshake, is not a function test.
 */
import fs from "node:fs";
import path from "node:path";

export const VERIFIED_DAY = "2026-12-13";
const REACHABLE = new Set([200, 201, 204, 301, 302, 303, 307, 308, 400, 401, 402, 403, 405, 406, 415]);

export function isOpenAny(listing) {
  const data = listing.data || {};
  const npm = String(data.install?.npm || "");
  const repo = String(data.repo || "");
  return data.first_party === true || listing.owner === "siopenany" || npm.startsWith("@openanysi/") || repo.includes("siopenany/just-mcps");
}

export function isPublicRemote(data) {
  const transport = data.transport;
  const url = String(data.install?.url || "");
  return (transport === "streamable-http" || transport === "sse") && url.startsWith("https://");
}

/** Curated cohort: OpenAny packages, non-thin npm/PyPI listings, and non-thin public remote endpoints. */
export function selectCohort(listings) {
  return listings.filter((listing) => {
    const data = listing.data;
    if (!data || data.status === "deprecated" || data.thin === true) return false;
    if (isOpenAny(listing)) return true;
    if (data.install?.npm || data.install?.pypi) return true;
    return isPublicRemote(data);
  });
}

export function badgeEligible(record) {
  return Boolean(record && (record.install_verified === true || record.connection_verified === true));
}

export function badgeLabel(record) {
  if (record.install_verified && record.connection_verified) return "install and connection checked";
  if (record.connection_verified && !record.install_verified) return "connection checked";
  return "install checked";
}

export function badgeSvg(record) {
  const right = badgeLabel(record);
  const width = Math.max(360, 196 + right.length * 7);
  const label = `Listed on JustMCP · ${right}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="36" viewBox="0 0 ${width} 36" role="img" aria-label="${escapeXml(label)}">
  <title>${escapeXml(label)}</title>
  <rect width="${width}" height="36" rx="6" fill="#0F172A"/>
  <rect width="188" height="36" rx="6" fill="#0047FF"/>
  <rect x="176" width="14" height="36" fill="#0047FF"/>
  <text x="12" y="23" fill="#FFFFFF" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="700">Listed on JustMCP</text>
  <text x="200" y="23" fill="#FFFFFF" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13">${escapeXml(right)}</text>
</svg>
`;
}

export function verificationSummary(record) {
  if (!record) {
    return {
      checked: false,
      install_verified: null,
      connection_verified: null,
      tools_discovered: null,
      tools_count: null,
      function_tested: null,
      last_verified: null,
    };
  }
  return {
    checked: true,
    install_verified: record.install_verified === true,
    connection_verified: record.connection_verified === true,
    tools_discovered: record.tools_discovered === true,
    tools_count: Number(record.tools_count) || 0,
    tool_names: Array.isArray(record.tool_names) ? record.tool_names.slice(0, 12) : [],
    function_tested: record.function_tested === true,
    last_verified: record.last_verified || null,
  };
}

export function loadVerifications(file) {
  if (!file || !fs.existsSync(file)) return {};
  const body = JSON.parse(fs.readFileSync(file, "utf8"));
  return body.servers || {};
}

export async function verifyListing(listing) {
  const data = listing.data;
  const scope = [];
  const installNotes = [];
  const channels = [];

  if (data.install?.npm) {
    scope.push("npm registry");
    const npm = await npmPackage(data.install.npm);
    installNotes.push(npm.evidence);
    channels.push(npm.ok);
  }
  if (data.install?.pypi) {
    scope.push("pypi");
    const pypi = await pypiPackage(data.install.pypi);
    installNotes.push(pypi.evidence);
    channels.push(pypi.ok);
  }

  const remote = isPublicRemote(data);
  let connectionVerified = false;
  let connectionEvidence = "Skipped: this listing is not a remote Streamable HTTP or SSE URL.";
  let toolsDiscovered = false;
  let toolsCount = 0;
  let toolNames = [];
  let toolsEvidence = "Skipped: connection was not verified.";

  if (remote) {
    scope.push("remote https");
    const reach = await remoteReachable(data.install.url);
    installNotes.push(reach.evidence);
    let urlOk = reach.ok;

    scope.push("json-rpc initialize");
    const handshake = await initialize(data.install.url);
    connectionVerified = handshake.ok;
    connectionEvidence = handshake.evidence;
    if (!urlOk && handshake.httpStatus && REACHABLE.has(handshake.httpStatus)) {
      urlOk = true;
      installNotes.push(`POST initialize HTTP ${handshake.httpStatus}; the endpoint answered, so the remote URL counts as resolved.`);
    }
    channels.push(urlOk);
    if (handshake.ok) {
      scope.push("tools/list");
      const tools = await listTools(data.install.url, handshake.session);
      toolsDiscovered = tools.ok && tools.names.length > 0;
      toolsCount = tools.count;
      toolNames = tools.names.slice(0, 12);
      toolsEvidence = tools.evidence;
    }
  }

  if (channels.length === 0) {
    installNotes.push("No npm package, PyPI package, or https URL is declared.");
  }
  const installOk = channels.length > 0 && channels.every(Boolean);

  return {
    install_verified: installOk,
    install_evidence: installNotes.join(" "),
    connection_verified: connectionVerified,
    connection_evidence: connectionEvidence,
    tools_discovered: toolsDiscovered,
    tools_count: toolsCount,
    tool_names: toolNames,
    tools_evidence: toolsEvidence,
    function_tested: false,
    last_verified: VERIFIED_DAY,
    scope: scope.join("; ") || "none",
  };
}

async function npmPackage(name) {
  const url = `https://registry.npmjs.org/${name.replace("/", "%2F")}`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { accept: "application/json" } });
    if (response.status !== 200) return { ok: false, evidence: `npm ${name} HTTP ${response.status} ${url}` };
    const body = await response.json();
    const version = body?.["dist-tags"]?.latest || Object.keys(body?.versions || {})[0] || "";
    if (!version) return { ok: false, evidence: `npm ${name} HTTP 200 but no version ${url}` };
    return { ok: true, evidence: `npm ${name} HTTP 200 version ${version}` };
  } catch (error) {
    return { ok: false, evidence: `npm ${name} ${errorName(error)}` };
  }
}

async function pypiPackage(name) {
  const url = `https://pypi.org/pypi/${encodeURIComponent(name)}/json`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000), headers: { accept: "application/json" } });
    if (response.status !== 200) return { ok: false, evidence: `pypi ${name} HTTP ${response.status} ${url}` };
    const body = await response.json();
    const version = body?.info?.version || "";
    if (!version) return { ok: false, evidence: `pypi ${name} HTTP 200 but no version ${url}` };
    return { ok: true, evidence: `pypi ${name} HTTP 200 version ${version}` };
  } catch (error) {
    return { ok: false, evidence: `pypi ${name} ${errorName(error)}` };
  }
}

async function remoteReachable(url) {
  try {
    const head = await fetch(url, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(12000) });
    if (REACHABLE.has(head.status)) return { ok: true, evidence: `remote HEAD HTTP ${head.status} ${url}` };
    if (head.status !== 404 && head.status !== 405 && head.status !== 501) {
      return { ok: false, evidence: `remote HEAD HTTP ${head.status} ${url}` };
    }
    const get = await fetch(url, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(12000) });
    return { ok: REACHABLE.has(get.status), evidence: `remote GET HTTP ${get.status} ${url}` };
  } catch (error) {
    return { ok: false, evidence: `remote ${errorName(error)} ${url}` };
  }
}

async function initialize(url) {
  const body = {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "justmcp-verify", version: "0.1.0" },
    },
  };
  try {
    const response = await fetch(url, {
      method: "POST",
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
      },
      body: JSON.stringify(body),
    });
    const text = await response.text();
    const message = parseRpc(text, response.headers.get("content-type") || "");
    const session = response.headers.get("mcp-session-id") || "";
    const ok = response.status === 200 && message && message.result && !message.error;
    const detail = ok ? `server ${message.result.serverInfo?.name || "unnamed"}` : rpcDetail(message, text);
    return { ok, session, httpStatus: response.status, evidence: `initialize HTTP ${response.status} ${detail}` };
  } catch (error) {
    return { ok: false, session: "", httpStatus: 0, evidence: `initialize ${errorName(error)}` };
  }
}

async function listTools(url, session) {
  const headers = {
    "content-type": "application/json",
    accept: "application/json, text/event-stream",
  };
  if (session) headers["mcp-session-id"] = session;
  try {
    await fetch(url, {
      method: "POST",
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
      headers,
      body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
    }).catch(() => undefined);
    const response = await fetch(url, {
      method: "POST",
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
      headers,
      body: JSON.stringify({ jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }),
    });
    const text = await response.text();
    const message = parseRpc(text, response.headers.get("content-type") || "");
    const tools = Array.isArray(message?.result?.tools) ? message.result.tools : null;
    if (response.status !== 200 || !tools) {
      return { ok: false, count: 0, names: [], evidence: `tools/list HTTP ${response.status} ${rpcDetail(message, text)}` };
    }
    const names = tools.map((tool) => String(tool?.name || "")).filter(Boolean);
    return {
      ok: true,
      count: names.length,
      names,
      evidence: names.length ? `tools/list HTTP 200 count ${names.length}: ${names.slice(0, 12).join(", ")}` : "tools/list HTTP 200 count 0",
    };
  } catch (error) {
    return { ok: false, count: 0, names: [], evidence: `tools/list ${errorName(error)}` };
  }
}

function parseRpc(text, contentType) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return null;
  if (contentType.includes("text/event-stream") || trimmed.startsWith("data:") || trimmed.startsWith("event:")) {
    const messages = [];
    for (const line of trimmed.split("\n")) {
      if (!line.startsWith("data:")) continue;
      const data = line.slice(5).trim();
      if (!data || data === "[DONE]") continue;
      try {
        messages.push(JSON.parse(data));
      } catch {
        /* ignore a non-JSON event line */
      }
    }
    return messages.find((item) => item && (item.result || item.error)) || messages[0] || null;
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

function rpcDetail(message, text) {
  if (message?.error) return `error ${message.error.code || ""} ${message.error.message || ""}`.trim();
  if (message?.result) return "result";
  const sample = String(text || "").replace(/\s+/g, " ").trim().slice(0, 140);
  return sample || "empty body";
}

function errorName(error) {
  if (error?.name === "TimeoutError" || error?.name === "AbortError") return "timeout";
  return String(error?.message || error?.name || "request failed").slice(0, 160);
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function writeBadges(servers, directory) {
  fs.mkdirSync(directory, { recursive: true });
  const kept = new Set();
  for (const [id, record] of Object.entries(servers)) {
    if (!badgeEligible(record)) continue;
    const [owner, slug] = id.split("/");
    if (!owner || !slug || owner.includes("..") || slug.includes("..")) continue;
    const dir = path.join(directory, owner);
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${slug}.svg`);
    fs.writeFileSync(file, badgeSvg(record));
    kept.add(path.relative(directory, file));
  }
  return kept.size;
}
