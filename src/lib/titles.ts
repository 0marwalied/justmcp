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

/** Collapse a suffix that is already repeated, such as "MCP MCP". */
function collapseRepeatedMcp(name: string): string {
  let clean = name.replace(/\s+/g, " ").trim();
  let previous = "";
  while (clean && clean !== previous) {
    previous = clean;
    clean = clean
      .replace(/(\s+MCP Server)\s+MCP Server$/i, "$1")
      .replace(/((?:\s+|-)MCP)\s+MCP$/i, "$1")
      .trim();
  }
  return clean;
}

/**
 * Use "Stack Overflow" in an English title only when the listing text already
 * writes it that way. The stored name may say "Stackoverflow".
 */
function stackOverflowName(name: string, listingText: string): string {
  if (!/\bStack Overflow\b/.test(listingText)) return name;
  return name.replace(/\bStackoverflow\b/g, "Stack Overflow");
}

function fitMcpTail(stem: string): string {
  const suffix = ` MCP${BRAND}`;
  if (`${stem}${suffix}`.length <= 60) return `${stem}${suffix}`;
  const budget = 60 - suffix.length - 1;
  let cut = stem.slice(0, Math.max(1, budget));
  const space = cut.lastIndexOf(" ");
  if (space >= 18) cut = cut.slice(0, space);
  const text = `${cut.trim()}…${suffix}`;
  return text.length <= 60 ? text : `${text.slice(0, 59).trim()}…`;
}

function titleLabels(name: string): { server: string; short: string; stem: string } {
  const clean = collapseRepeatedMcp(name);
  if (/(?:^|[\s-])MCP Server$/i.test(clean) || /(?:^|[\s-])MCP-Server$/i.test(clean)) {
    return { server: clean, short: clean.replace(/(?:\s+Server|-Server)$/i, ""), stem: clean.replace(/(?:\s+MCP Server|-MCP-Server)$/i, "") || "MCP" };
  }
  if (/(?:^|[\s-])MCP$/i.test(clean)) {
    return { server: `${clean} Server`, short: clean, stem: clean.replace(/(?:\s+MCP|-MCP)$/i, "") || "MCP" };
  }
  return { server: `${clean} MCP Server`, short: `${clean} MCP`, stem: clean || "MCP" };
}

export function serverTitle(name: string, locale: "en" | "zh", listingText = ""): string {
  const labeledName = stackOverflowName(name, locale === "en" ? listingText : "");
  const labels = titleLabels(labeledName);
  const endedWithMcp = /(?:^|[\s-])MCP(?:\s+Server|-Server)?$/i.test(collapseRepeatedMcp(labeledName));
  const clipped = endedWithMcp
    ? fitMcpTail(labels.stem)
    : `${clipName(labels.stem, 60 - " MCP | JustMCP".length)} MCP${BRAND}`;
  if (locale === "zh") {
    return fitTitle([
      `${labels.server}：安装配置、工具与认证${BRAND}`,
      `${labels.short}：安装与认证${BRAND}`,
      clipped,
    ]);
  }
  return fitTitle([
    `${labels.server}: Setup, Tools & Auth${BRAND}`,
    `${labels.short}: Setup & Auth${BRAND}`,
    `${labels.server}${BRAND}`,
    clipped,
  ]);
}

/** First paragraph for the Fetch listing, using only fields that listing already has. */
export function fetchLead(input: { summary: string; command: string; pypi?: string }): string {
  const summary = input.summary.replace(/\s+/g, " ").trim();
  const command = input.command.replace(/\s+/g, " ").trim();
  const pkg = input.pypi ? ` The PyPI package is ${input.pypi}.` : "";
  return `Fetch MCP Server. ${summary} Run ${command}.${pkg}`;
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

/**
 * Chinese titles for the two skill pages that receive English-query traffic.
 * The Chinese tail is a phrase already present in that skill's summary_zh.
 */
const ZH_SKILL_QUERY: Record<string, { title: string; describe: (summary: string) => string }> = {
  "react-best-practices": {
    title: `React Best Practices：React 与 Next.js 性能约定${BRAND}`,
    describe: (summary) => `React Best Practices. ${summary}`,
  },
  "using-git-worktrees": {
    title: `Using Git Worktrees：单独的 git worktree${BRAND}`,
    describe: (summary) =>
      `Using Git Worktrees. git worktree add, git worktree list, git worktree remove, git worktree prune. ${summary}`,
  },
};

export function skillPageTitle(slug: string, name: string, locale: "en" | "zh"): string {
  const row = locale === "zh" ? ZH_SKILL_QUERY[slug] : undefined;
  if (row) return fitTitle([row.title]);
  return skillTitle(name, locale);
}

export function skillPageDescription(slug: string, summary: string, locale: "en" | "zh"): string {
  const row = locale === "zh" ? ZH_SKILL_QUERY[slug] : undefined;
  if (row) return metaDescription(row.describe(summary));
  return metaDescription(summary);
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
