/**
 * Install methods and tools quoted from https://docs.tavily.com/documentation/mcp
 * on 2026-12-17, plus the local command stored on the tavily-ai/tavily-mcp listing.
 * The docs also show a tavilyApiKey query parameter. This page does not repeat a URL that embeds a key.
 */

export const TAVILY_DOCS = "https://docs.tavily.com/documentation/mcp";
export const TAVILY_REMOTE = "https://mcp.tavily.com/mcp/";
export const TAVILY_LOCAL = "npx -y tavily-mcp@latest";

export const TAVILY_REMOTE_COMMANDS = [
  "claude mcp add tavily --transport http https://mcp.tavily.com/mcp/",
  "codex mcp add tavily --url https://mcp.tavily.com/mcp/",
  "codex mcp login tavily",
] as const;

export const TAVILY_DOC_TOOLS = [
  { name: "tavily_search", en: "Search the web for current sources.", zh: "搜索网页上的当前来源。" },
  { name: "tavily_extract", en: "Pull content from one or more URLs.", zh: "从一到多个 URL 提取正文。" },
  { name: "tavily_crawl", en: "Read many pages across a site.", zh: "读取一个站点上的许多页面。" },
  { name: "tavily_map", en: "Discover a site's structure.", zh: "查看一个站点的结构。" },
  { name: "tavily_research", en: "Run multi-source research and return a written answer.", zh: "做多来源研究并返回一份书面结果。" },
] as const;

export const TAVILY_RELATED_IDS = [
  "firecrawl/firecrawl-mcp-server",
  "exa-labs/exa-mcp-server",
  "brave/brave-search-mcp-server",
  "modelcontextprotocol/fetch",
] as const;
