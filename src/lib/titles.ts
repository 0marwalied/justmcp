/** Document titles and citation-ready answers. No catalog totals. */

const BRAND = " | JustMCP";

export function fitTitle(candidates: string[], limit = 60): string {
  for (const candidate of candidates) {
    const text = candidate.replace(/\s+/g, " ").trim();
    if (text.length <= limit && text.includes("MCP")) return text;
  }
  const last = candidates[candidates.length - 1]?.replace(/\s+/g, " ").trim() || "MCP" + BRAND;
  if (last.length <= limit) return last;
  return `${last.slice(0, limit - 1).trim()}…`;
}

function clipName(name: string, budget: number): string {
  const clean = name.replace(/\s+/g, " ").trim();
  if (clean.length <= budget) return clean;
  return clean.slice(0, Math.max(1, budget)).trim();
}

export function serverTitle(name: string, locale: "en" | "zh"): string {
  const clean = name.replace(/\s+/g, " ").trim();
  if (locale === "zh") {
    return fitTitle([
      `${clean} MCP Server：安装配置、工具与认证${BRAND}`,
      `${clean} MCP：安装与认证${BRAND}`,
      `${clipName(clean, 60 - " MCP | JustMCP".length)} MCP${BRAND}`,
    ]);
  }
  return fitTitle([
    `${clean} MCP Server: Setup, Tools & Auth${BRAND}`,
    `${clean} MCP: Setup & Auth${BRAND}`,
    `${clean} MCP Server${BRAND}`,
    `${clipName(clean, 60 - " MCP | JustMCP".length)} MCP${BRAND}`,
  ]);
}

export function skillTitle(name: string, locale: "en" | "zh"): string {
  const clean = name.replace(/\s+/g, " ").trim();
  if (locale === "zh") {
    return fitTitle([
      `${clean} Agent Skill（SKILL.md）安装与用法${BRAND}`,
      `${clean} Agent Skill（SKILL.md）${BRAND}`,
      `${clipName(clean, 60 - " Skill（SKILL.md）| JustMCP".length)} Skill（SKILL.md）${BRAND}`,
    ]);
  }
  return fitTitle([
    `${clean} Agent Skill (SKILL.md)${BRAND}`,
    `${clipName(clean, 60 - " Skill (SKILL.md) | JustMCP".length)} Skill (SKILL.md)${BRAND}`,
  ]);
}

export function skillHeading(name: string, locale: "en" | "zh"): string {
  const clean = name.replace(/\s+/g, " ").trim();
  if (locale === "zh") return `${clean} Agent Skill（SKILL.md）`;
  return clean;
}

function plainName(name: string): string {
  return name.replace(/\s+/g, " ").trim().replace(/\s+MCP Server$/i, "").replace(/\s+MCP$/i, "");
}

export function compareTitle(left: string, right: string, locale: "en" | "zh"): string {
  const a = plainName(left);
  const b = plainName(right);
  if (locale === "zh") {
    return fitTitle([
      `${a} 与 ${b} MCP：怎么选${BRAND}`,
      `${clipName(a, 12)} 与 ${clipName(b, 12)} MCP${BRAND}`,
    ]);
  }
  return fitTitle([
    `${a} vs ${b} MCP Server: Which to Use${BRAND}`,
    `${a} vs ${b} MCP${BRAND}`,
    `${clipName(a, 16)} vs ${clipName(b, 16)} MCP${BRAND}`,
  ]);
}

export function alternativesTitle(name: string, locale: "en" | "zh"): string {
  const clean = plainName(name);
  if (locale === "zh") {
    return fitTitle([
      `${clean} MCP 的其他选择${BRAND}`,
      `${clipName(clean, 60 - " MCP 其他选择 | JustMCP".length)} MCP 其他选择${BRAND}`,
    ]);
  }
  return fitTitle([
    `${clean} MCP Alternatives: Verified Options${BRAND}`,
    `${clean} MCP Alternatives${BRAND}`,
    `${clipName(clean, 60 - " MCP Alternatives | JustMCP".length)} MCP Alternatives${BRAND}`,
  ]);
}

const CLIENT_TITLES: Record<string, { en: string; zh: string }> = {
  "claude-code": {
    en: "Best MCP Servers for Claude Code | JustMCP",
    zh: "Claude Code 接入 MCP（claude mcp add）| JustMCP",
  },
  cursor: {
    en: "Best MCP Servers for Cursor | JustMCP",
    zh: "Cursor 的 MCP 配置（mcp.json）| JustMCP",
  },
  codex: {
    en: "Add MCP Servers to Codex (codex mcp add) | JustMCP",
    zh: "Codex 接入 MCP（codex mcp add）| JustMCP",
  },
  claude: {
    en: "Add MCP Servers to Claude Desktop | JustMCP",
    zh: "Claude Desktop 的 MCP 配置 | JustMCP",
  },
  vscode: {
    en: "Add MCP Servers in VS Code (.vscode/mcp.json) | JustMCP",
    zh: "VS Code 接入 MCP（.vscode/mcp.json）| JustMCP",
  },
  windsurf: {
    en: "Add MCP Servers in Windsurf | JustMCP",
    zh: "Windsurf 接入 MCP（mcp_config.json）| JustMCP",
  },
  cline: {
    en: "Add MCP Servers in Cline | JustMCP",
    zh: "Cline 接入 MCP（streamableHttp）| JustMCP",
  },
  kiro: {
    en: "Add MCP Servers in Kiro | JustMCP",
    zh: "Kiro 接入 MCP（mcp.json）| JustMCP",
  },
  trae: {
    en: "Add MCP Servers in TRAE | JustMCP",
    zh: "TRAE 接入 MCP（.trae/mcp.json）| JustMCP",
  },
};

export function clientTitle(slug: string, locale: "en" | "zh", fallback: string): string {
  const row = CLIENT_TITLES[slug];
  if (!row) return fitTitle([fallback]);
  return fitTitle([row[locale], fallback]);
}

export function metaDescription(text: string, limit = 155): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, limit - 1).trim()}…`;
}

export function serverAnswer(input: {
  name: string;
  summary: string;
  transport: string;
  secrets: string[];
  locale: "en" | "zh";
}): string {
  const summary = input.summary.replace(/\s+/g, " ").trim().replace(/[.。]$/, "");
  const transport =
    input.transport === "stdio"
      ? input.locale === "zh"
        ? "传输是 stdio。"
        : "Transport is stdio."
      : input.transport === "sse"
        ? input.locale === "zh"
          ? "传输是 SSE。"
          : "Transport is SSE."
        : input.locale === "zh"
          ? "传输是远程 HTTP。"
          : "Transport is remote HTTP.";
  const auth = input.secrets.length
    ? input.locale === "zh"
      ? `条目写了密钥 ${input.secrets.join("、")}。`
      : `The listing names ${input.secrets.join(", ")}.`
    : input.locale === "zh"
      ? "条目没有列出密钥。"
      : "The listing does not name a secret.";
  const clients =
    input.locale === "zh"
      ? "本站写了 Claude Desktop、Claude Code、Cursor、Codex、VS Code、Windsurf、Cline、Kiro 和 TRAE 的配置。"
      : "JustMCP has setup guides for Claude Desktop, Claude Code, Cursor, Codex, VS Code, Windsurf, Cline, Kiro, and TRAE.";
  if (input.locale === "zh") return `${input.name}：${summary}。${transport}${auth}${clients}`;
  return `${input.name}: ${summary}. ${transport} ${auth} ${clients}`;
}
