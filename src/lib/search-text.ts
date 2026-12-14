/**
 * Directory search: tokenize, drop filler words, stem lightly, then match.
 * Every kept token must hit for an exact match. Otherwise listings that
 * hit any token are returned, ranked by how many tokens they hit.
 */

const FILLERS = new Set([
  "find",
  "search",
  "look",
  "looking",
  "for",
  "a",
  "an",
  "the",
  "me",
  "i",
  "need",
  "want",
  "to",
  "mcp",
  "mcps",
  "server",
  "servers",
  "tool",
  "tools",
  "that",
  "can",
  "with",
  "of",
  "my",
  "get",
  "show",
  "best",
]);

const ZH_FILLERS = ["查找", "搜索", "查询", "寻找", "一下", "帮我", "给我", "一个", "一些", "找", "的"];

export interface PreparedQuery {
  raw: string;
  tokens: string[];
  phrase: string;
}

export interface TextSearchResult<T> {
  items: T[];
  /** empty: no query or only filler. all: every token hit. any: close matches. none: nothing. */
  mode: "empty" | "all" | "any" | "none";
  raw: string;
  phrase: string;
  tokens: string[];
}

const stemCache = new Map<string, string[]>();

function stem(word: string): string {
  if (word.length <= 3 || /[\u3400-\u9fff]/.test(word)) return word;
  if (word.endsWith("ies") && word.length > 4) return word.slice(0, -3) + "y";
  if (/(ches|shes|sses|xes|zes|oes)$/.test(word) && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("ing") && word.length > 5) return word.slice(0, -3);
  if (word.endsWith("ed") && word.length > 4) return word.slice(0, -2);
  if (word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

function stripZh(token: string): string {
  let value = token;
  let changed = true;
  while (value && changed) {
    changed = false;
    for (const filler of ZH_FILLERS) {
      if (value === filler) return "";
      if (value.startsWith(filler) && value.length > filler.length) {
        value = value.slice(filler.length);
        changed = true;
        break;
      }
      if (value.endsWith(filler) && value.length > filler.length) {
        value = value.slice(0, -filler.length);
        changed = true;
        break;
      }
    }
  }
  return value;
}

export function prepareQuery(raw: string): PreparedQuery {
  const trimmed = raw.trim();
  const pieces = trimmed
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  const tokens: string[] = [];
  for (const piece of pieces) {
    const stripped = stripZh(piece);
    if (!stripped || FILLERS.has(stripped)) continue;
    const stemmed = stem(stripped);
    if (!stemmed || FILLERS.has(stemmed)) continue;
    tokens.push(stemmed);
  }
  return { raw: trimmed, tokens, phrase: tokens.join(" ") };
}

export function textStems(text: string): string[] {
  const cached = stemCache.get(text);
  if (cached) return cached;
  const stems = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map(stem);
  stemCache.set(text, stems);
  return stems;
}

function tokenMatches(token: string, words: readonly string[]): boolean {
  const cjk = /[\u3400-\u9fff]/.test(token);
  for (const word of words) {
    if (word === token) return true;
    if (cjk && word.includes(token)) return true;
    if (token.length >= 3 && word.startsWith(token)) return true;
  }
  return false;
}

export function tokenHits(words: readonly string[], tokens: readonly string[]): number {
  let hits = 0;
  for (const token of tokens) {
    if (tokenMatches(token, words)) hits += 1;
  }
  return hits;
}

export function matchByText<T>(
  items: readonly T[],
  textOf: (item: T) => string,
  rawQuery: string,
  tieBreak?: (a: T, b: T) => number,
): TextSearchResult<T> {
  const prepared = prepareQuery(rawQuery);
  if (prepared.tokens.length === 0) {
    return { items: [...items], mode: "empty", raw: prepared.raw, phrase: "", tokens: [] };
  }
  const scored = items.map((item, index) => ({
    item,
    index,
    hits: tokenHits(textStems(textOf(item)), prepared.tokens),
  }));
  const byTie = (a: (typeof scored)[number], b: (typeof scored)[number]) => tieBreak?.(a.item, b.item) || a.index - b.index;
  const all = scored.filter((row) => row.hits === prepared.tokens.length);
  if (all.length > 0) {
    all.sort(byTie);
    return { items: all.map((row) => row.item), mode: "all", raw: prepared.raw, phrase: prepared.phrase, tokens: prepared.tokens };
  }
  const any = scored.filter((row) => row.hits > 0);
  if (any.length > 0) {
    any.sort((a, b) => b.hits - a.hits || byTie(a, b));
    return { items: any.map((row) => row.item), mode: "any", raw: prepared.raw, phrase: prepared.phrase, tokens: prepared.tokens };
  }
  return { items: [], mode: "none", raw: prepared.raw, phrase: prepared.phrase, tokens: prepared.tokens };
}

export function searchNotice(raw: string, phrase: string, zh: boolean): string {
  const query = raw.trim();
  if (zh) return `没有与“${query}”完全相符的结果。正在显示与“${phrase}”相近的结果。`;
  return `No exact match for “${query}”. Showing close matches for “${phrase}”.`;
}

/** Normalized phrase, then each kept token, without repeating the same label. */
export function retryQueries(raw: string): string[] {
  const prepared = prepareQuery(raw);
  const labels: string[] = [];
  if (prepared.phrase) labels.push(prepared.phrase);
  for (const token of prepared.tokens) {
    if (!labels.includes(token)) labels.push(token);
  }
  return labels;
}
