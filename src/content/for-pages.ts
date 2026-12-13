import { siteCollections, type CollectionDef } from "./collections.ts";

export interface ForClient {
  slug: string;
  label_en: string;
  label_zh: string;
  setup_en: string;
  setup_zh: string;
}

export const FOR_CLIENTS: ForClient[] = [
  {
    slug: "claude-code",
    label_en: "Claude Code",
    label_zh: "Claude Code",
    setup_en: "claude mcp add writes .mcp.json or ~/.claude.json. A remote URL needs type http.",
    setup_zh: "claude mcp add 写入 .mcp.json 或 ~/.claude.json。远程地址要带 type http。",
  },
  {
    slug: "cursor",
    label_en: "Cursor",
    label_zh: "Cursor",
    setup_en: "Cursor reads mcpServers from ~/.cursor/mcp.json.",
    setup_zh: "Cursor 从 ~/.cursor/mcp.json 读取 mcpServers。",
  },
  {
    slug: "codex",
    label_en: "Codex",
    label_zh: "Codex",
    setup_en: "codex mcp add registers a local command. A remote URL uses the client's HTTP settings.",
    setup_zh: "codex mcp add 注册本地命令。远程地址用客户端的 HTTP 设置。",
  },
];

const DOC_IDS = [
  "upstash/context7",
  "modelcontextprotocol/fetch",
  "awslabs/aws-documentation-mcp-server",
];

const TASK_ORDER = [
  "web-search",
  "scraping",
  "seo",
  "databases",
  "keyword-research",
  "company-research",
  "academic-research",
  "documentation",
];

export interface ForPage {
  client: string;
  task: string;
  title_en: string;
  title_zh: string;
  lede_en: string;
  lede_zh: string;
  ids: string[];
}

function documentationCollection(): CollectionDef {
  return {
    slug: "documentation",
    title_en: "Documentation MCP servers",
    title_zh: "文档 MCP",
    lede_en: "These listings read library docs, one URL, or AWS documentation.",
    lede_zh: "这些条目读取库文档、单个 URL，或 AWS 文档。",
    card_en: "Read library docs, one URL, or AWS documentation.",
    card_zh: "读取库文档、单个 URL，或 AWS 文档。",
    updated: "2026-12-13",
    members: DOC_IDS.map((id) => ({
      id,
      note_en: "Listed for documentation lookup.",
      note_zh: "用于查阅文档。",
      fit_en: "Documentation lookup.",
      fit_zh: "查阅文档。",
    })),
    criteria_en: [],
    criteria_zh: [],
    faq_en: [],
    faq_zh: [],
  };
}

export function forPages(): ForPage[] {
  const collections = new Map(siteCollections().map((item) => [item.slug, item]));
  collections.set("documentation", documentationCollection());
  const pages: ForPage[] = [];
  for (const taskSlug of TASK_ORDER) {
    const task = collections.get(taskSlug);
    if (!task || task.members.length < 3) continue;
    for (const client of FOR_CLIENTS) {
      pages.push({
        client: client.slug,
        task: task.slug,
        title_en: `${task.title_en} for ${client.label_en}`,
        title_zh: `${client.label_zh}：${task.title_zh}`,
        lede_en: `${client.setup_en} The servers below are the ${task.slug} listings in this directory.`,
        lede_zh: `${client.setup_zh} 下面是本目录里「${task.title_zh}」的条目。`,
        ids: task.members.map((member) => member.id),
      });
    }
  }
  return pages.slice(0, 24);
}

export function forPage(client: string, task: string): ForPage | undefined {
  return forPages().find((page) => page.client === client && page.task === task);
}
