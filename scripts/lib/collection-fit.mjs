/**
 * A /best/ page only lists a server when its own text shows that task.
 * A category label is not enough. A negative phrase removes the server
 * even when a positive phrase is also present.
 */

const RULES = {
  seo: {
    yes: /\b(keyword research|ranked keywords?|backlinks?|search console|rank tracking|lighthouse|core web vitals|site audit|page audit|ai overview|ai search|ai visibility|brand mentions?|answer engines?|generative engine|geo scores?|ai engines cite|cite your brand)\b|(chatgpt|claude|gemini|perplexity).{0,80}\b(brand|site|cite)/i,
    no: /\b(domains? your|buy,? point and monitor|user testing|tests your deployed app|get stuck|\brfp\b|test management|test cases|documents on your computer|tools catalogue|catalogue for agents|booking a call|publish a small business)\b/i,
  },
  crypto: {
    yes: /\b(tokens?|hyperliquid|funding rates?|\bdex\b|solana|perps?|polymarket|defi|bitcoin|ethereum)\b/i,
    no: /\b(trade|trading|swap|swaps|sends|moves real funds|checkout|signs and sends|agent wallet)\b/i,
  },
  databases: {
    yes: /\b(postgres|postgresql|mysql|mariadb|sqlite|sql databases?)\b/i,
    no: /\b(higher-ed|ipeds|college scorecard|published to host0)\b/i,
  },
  browser: {
    yes: /\b(playwright|puppeteer|selenium|browser automation)\b/i,
    no: /\b(cloud chrome|cloud browser)\b/i,
  },
  sourcing: {
    yes: /\b(amazon|shopify|ebay|etsy|taobao|1688|aliexpress|tiktok shop|supplier catalogs?|store prices|\bgtins?\b)\b/i,
    no: /\b(wedding|recruit|hire and sell|escrow|beer, wine|checkout reachability)\b/i,
  },
  scraping: {
    yes: /\b(scrape|scraping|crawler|\bcrawl\b|read any public page)\b/i,
    no: /\b(click, type|cloud chrome|monitor websites)\b/i,
  },
  "web-search": {
    yes: /\b(search the web|web search|answers from the web|search google)\b/i,
    no: /\b(geo scores?|content-rewrite|rewrite suggestions)\b/i,
  },
  xiaohongshu: {
    yes: /\b(xiaohongshu|rednote|小红书)\b/i,
    no: /\b(post to xiaohongshu|publish notes)\b/i,
  },
  "douyin-tiktok": {
    yes: /\b(douyin|tiktok)\b/i,
    no: /\btiktok shop\b/i,
  },
  email: {
    yes: /\b(email lookup|find (?:and verify )?emails?|verify emails?|email checks?|work emails?)\b/i,
    no: /\b(cold email|warm-?up|warmup|campaigns|sdr inbox)\b/i,
  },
};

export function fitsCollection(slug, text) {
  const rule = RULES[slug];
  if (!rule) return false;
  const hay = String(text || "");
  if (rule.no.test(hay)) return false;
  return rule.yes.test(hay);
}

export function collectionText(row) {
  return [row?.name, row?.summary_en, row?.description_en, row?.summary_zh].filter(Boolean).join("\n");
}
