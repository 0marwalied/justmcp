import { SKILLS } from "../data/skills.ts";
import type { Locale } from "../site.config.ts";
import { allListings, displayName, displaySummary, type Listing } from "./load.ts";
import { serverPath, skillDetailPath, withLocale } from "./paths.ts";
import { absolute } from "./seo.ts";
import { clampDay, utcDay } from "./sitemap.ts";
import { badgeEligible, badgePath, verificationFor, type VerificationRecord } from "./verification.ts";

/** Issues start at this ISO week. Earlier catalog dates stay on the directory pages. */
export const FIRST_WEEK = "2026-W50";

/** Atom feed length. The page itself is not capped. */
export const FEED_CAP = 50;

/** Fewer entries than this: noindex, follow, and absent from sitemaps. */
export const ISSUE_INDEX_MIN = 8;

/**
 * This batch forces noindex either way. Set the flag to false to index /new/,
 * /weekly/, and weekly issues with at least 8 entries. Smaller issues stay noindex.
 */
export const DIGEST_FORCE_NOINDEX = true;

export const FEED_PATH = "/feeds/new.xml";

export const ATOM_CONTENT_TYPE = "application/atom+xml; charset=utf-8";

export type VerificationStatus = "install-and-connection" | "install" | "connection" | "unverified";

export const STATUS_ORDER: VerificationStatus[] = ["install-and-connection", "install", "connection", "unverified"];

export interface DigestEntry {
  kind: "server" | "skill";
  id: string;
  name: string;
  nameZh: string;
  summary: string;
  summaryZh: string;
  path: string;
  hasZh: boolean;
  added: string;
  /** Day of an install or connection check. Omitted when neither field is true. */
  verified?: string;
  status: VerificationStatus;
  badgePath?: string;
}

export interface WeeklyIssue {
  id: string;
  start: string;
  end: string;
  entries: DigestEntry[];
  lastmod: string;
}

export interface StatusGroup {
  status: VerificationStatus;
  entries: DigestEntry[];
}

const WEEK_ID = /^(\d{4})-W(\d{2})$/;

export function digestIndexable(forceNoindex = DIGEST_FORCE_NOINDEX): boolean {
  return !forceNoindex;
}

export function issueIndexable(count: number, forceNoindex = DIGEST_FORCE_NOINDEX): boolean {
  if (forceNoindex) return false;
  return count >= ISSUE_INDEX_MIN;
}

export function issuesForSitemap<T extends { count: number }>(issues: T[], forceNoindex = DIGEST_FORCE_NOINDEX): T[] {
  return issues.filter((issue) => issueIndexable(issue.count, forceNoindex));
}

/** ISO week id for a YYYY-MM-DD day, or undefined when the day is not real. */
export function isoWeekId(day: string | undefined): string | undefined {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(day || "").slice(0, 10));
  if (!match) return undefined;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const date = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, date));
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== date) return undefined;
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const isoYear = utc.getUTCFullYear();
  const yearStart = Date.UTC(isoYear, 0, 1);
  const week = Math.ceil(((utc.getTime() - yearStart) / 86400000 + 1) / 7);
  return `${isoYear}-W${String(week).padStart(2, "0")}`;
}

/** Monday and Sunday of an ISO week, as YYYY-MM-DD. */
export function weekBounds(id: string): { start: string; end: string } | undefined {
  const match = WEEK_ID.exec(id);
  if (!match) return undefined;
  const year = Number(match[1]);
  const week = Number(match[2]);
  if (week < 1 || week > 53) return undefined;
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const dayNum = jan4.getUTCDay() || 7;
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - dayNum + 1 + (week - 1) * 7);
  if (isoWeekId(monday.toISOString().slice(0, 10)) !== id) return undefined;
  const sunday = new Date(monday);
  sunday.setUTCDate(monday.getUTCDate() + 6);
  return { start: monday.toISOString().slice(0, 10), end: sunday.toISOString().slice(0, 10) };
}

export function statusLabel(status: VerificationStatus, zh: boolean): string {
  if (status === "install-and-connection") return zh ? "安装和连接已核对" : "Install and connection checked";
  if (status === "install") return zh ? "安装已核对" : "Install checked";
  if (status === "connection") return zh ? "连接已核对" : "Connection checked";
  return zh ? "尚未核对" : "Not yet checked";
}

export function digestHref(entry: DigestEntry, locale: Locale): string {
  if (locale === "zh" && entry.hasZh) return entry.path === "/" ? "/zh/" : `/zh${entry.path}`;
  return entry.path;
}

export function activityDay(entry: DigestEntry): string {
  if (entry.verified && entry.verified > entry.added) return entry.verified;
  return entry.added;
}

export function compareDigest(a: DigestEntry, b: DigestEntry): number {
  const byDate = activityDay(b).localeCompare(activityDay(a));
  if (byDate !== 0) return byDate;
  if (a.kind !== b.kind) return a.kind === "server" ? -1 : 1;
  return a.id.localeCompare(b.id);
}

export function groupByStatus(entries: DigestEntry[]): StatusGroup[] {
  const buckets = new Map<VerificationStatus, DigestEntry[]>(STATUS_ORDER.map((status) => [status, []]));
  for (const entry of entries) buckets.get(entry.status)?.push(entry);
  return STATUS_ORDER.flatMap((status) => {
    const group = buckets.get(status) ?? [];
    if (group.length === 0) return [];
    return [{ status, entries: [...group].sort(compareDigest) }];
  });
}

function statusOf(record: VerificationRecord | undefined): VerificationStatus {
  if (record?.install_verified && record.connection_verified) return "install-and-connection";
  if (record?.install_verified) return "install";
  if (record?.connection_verified) return "connection";
  return "unverified";
}

function verifiedDay(record: VerificationRecord | undefined, today: string): string | undefined {
  if (!record?.install_verified && !record?.connection_verified) return undefined;
  return clampDay(record?.last_verified, today);
}

function serverEntry(server: Listing, today: string): DigestEntry | undefined {
  if (!server.indexable || server.thin || server.status === "deprecated") return undefined;
  const added = clampDay(server.added, today);
  const record = verificationFor(`${server.owner}/${server.slug}`);
  const verified = verifiedDay(record, today);
  if (!added && !verified) return undefined;
  const status = statusOf(record);
  const name = displayName(server, "en");
  return {
    kind: "server",
    id: `${server.owner}/${server.slug}`,
    name,
    nameZh: server.name_zh || name,
    summary: displaySummary(server, "en"),
    summaryZh: server.summary_zh || displaySummary(server, "en"),
    path: serverPath("en", server),
    hasZh: server.hasZh,
    added: added || "",
    verified,
    status,
    badgePath: badgeEligible(record) ? badgePath(server.owner, server.slug) : undefined,
  };
}

function skillEntry(today: string): DigestEntry[] {
  const entries: DigestEntry[] = [];
  for (const skill of SKILLS) {
    if (skill.indexable === false) continue;
    const added = clampDay(skill.added, today);
    if (!added) continue;
    entries.push({
      kind: "skill",
      id: skill.slug,
      name: skill.name,
      nameZh: skill.name,
      summary: skill.summary_en,
      summaryZh: skill.summary_zh || skill.summary_en,
      path: skillDetailPath("en", skill.slug),
      hasZh: Boolean(skill.summary_zh),
      added,
      status: "unverified",
    });
  }
  return entries;
}

const entryCache = new Map<string, DigestEntry[]>();

/** Indexable servers and skills. Thin, noindex, and deprecated listings are left out. */
export function digestEntries(today = utcDay()): DigestEntry[] {
  const hit = entryCache.get(today);
  if (hit) return hit;
  const entries = [
    ...allListings().flatMap((server) => {
      const entry = serverEntry(server, today);
      return entry ? [entry] : [];
    }),
    ...skillEntry(today),
  ];
  entryCache.set(today, entries);
  return entries;
}

function inDigestSpan(day: string | undefined, today: string): boolean {
  const week = day ? isoWeekId(day) : undefined;
  const current = isoWeekId(today);
  if (!week || !current) return false;
  return week >= FIRST_WEEK && week <= current;
}

/** Listings added, or install-checked, from 2026-W50 through the current ISO week. */
export function newPageEntries(today = utcDay()): DigestEntry[] {
  return digestEntries(today).filter((entry) => inDigestSpan(entry.added, today) || inDigestSpan(entry.verified, today));
}

export function feedEntries(today = utcDay(), cap = FEED_CAP): DigestEntry[] {
  return [...newPageEntries(today)].sort(compareDigest).slice(0, cap);
}

const issueCache = new Map<string, WeeklyIssue[]>();

export function weeklyIssues(today = utcDay()): WeeklyIssue[] {
  const hit = issueCache.get(today);
  if (hit) return hit;
  const current = isoWeekId(today);
  const grouped = new Map<string, DigestEntry[]>();
  if (current) {
    for (const entry of digestEntries(today)) {
      const weeks = new Set<string>();
      const addedWeek = isoWeekId(entry.added);
      if (addedWeek && addedWeek >= FIRST_WEEK && addedWeek <= current) weeks.add(addedWeek);
      const verifiedWeek = entry.verified ? isoWeekId(entry.verified) : undefined;
      if (verifiedWeek && verifiedWeek >= FIRST_WEEK && verifiedWeek <= current) weeks.add(verifiedWeek);
      for (const week of weeks) {
        const list = grouped.get(week) ?? [];
        list.push(entry);
        grouped.set(week, list);
      }
    }
  }
  const issues = [...grouped.keys()]
    .sort()
    .flatMap((id) => {
      const bounds = weekBounds(id);
      const entries = grouped.get(id) ?? [];
      if (!bounds || entries.length === 0) return [];
      return [{ id, start: bounds.start, end: bounds.end, entries, lastmod: issueLastmod(entries, bounds.end, today) }];
    });
  issueCache.set(today, issues);
  return issues;
}

function issueLastmod(entries: DigestEntry[], end: string, today: string): string {
  let latest = "";
  for (const entry of entries) {
    for (const day of [entry.added, entry.verified]) {
      const clamped = clampDay(day, today);
      if (clamped && clamped > latest) latest = clamped;
    }
  }
  return latest || clampDay(end, today) || today;
}

export function weeklyIssue(id: string, today = utcDay()): WeeklyIssue | undefined {
  return weeklyIssues(today).find((issue) => issue.id === id);
}

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

function addedClause(id: string, servers: number, skills: number, zh: boolean): string {
  if (zh) {
    const parts: string[] = [];
    if (servers > 0) parts.push(`${servers} 个服务器`);
    if (skills > 0) parts.push(`${skills} 个技能`);
    if (parts.length === 0) return `${id} 没有新增服务器或技能`;
    return `${id} 新增 ${parts.join("和 ")}`;
  }
  const parts: string[] = [];
  if (servers > 0) parts.push(countLabel(servers, "server", "servers"));
  if (skills > 0) parts.push(countLabel(skills, "skill", "skills"));
  if (parts.length === 0) return `${id} added no servers or skills`;
  return `${id} added ${parts.join(" and ")}`;
}

function checkClause(install: number, connection: number, zh: boolean): string {
  if (zh) {
    if (install === 0 && connection === 0) return "本周没有安装核对日期";
    if (install > 0 && connection === 0) return `本周有安装核对日期的服务器有 ${install} 个`;
    if (install > 0 && connection === install) return `本周有安装和连接核对日期的服务器有 ${install} 个`;
    if (install > 0) return `本周有安装核对日期的服务器有 ${install} 个，其中 ${connection} 个同时有连接核对`;
    return `本周有连接核对日期的服务器有 ${connection} 个`;
  }
  if (install === 0 && connection === 0) return "no install check is dated this week";
  if (install > 0 && connection === 0) {
    return `${install === 1 ? "an install check dated this week covers 1 server" : `install checks dated this week cover ${install} servers`}`;
  }
  if (install > 0 && connection === install) {
    return install === 1
      ? "install and connection checks dated this week cover 1 server"
      : `install and connection checks dated this week cover ${install} servers`;
  }
  if (install > 0) {
    const head = install === 1 ? "an install check dated this week covers 1 server" : `install checks dated this week cover ${install} servers`;
    const tail = connection === 1 ? "1 of them with a connection check as well" : `${connection} of them with a connection check as well`;
    return `${head}, ${tail}`;
  }
  return connection === 1
    ? "a connection check dated this week covers 1 server"
    : `connection checks dated this week cover ${connection} servers`;
}

/** One factual sentence. Counts come from the issue entries. */
export function issueSentence(issue: WeeklyIssue, zh: boolean): string {
  let addedServers = 0;
  let addedSkills = 0;
  let install = 0;
  let connection = 0;
  for (const entry of issue.entries) {
    if (isoWeekId(entry.added) === issue.id) {
      if (entry.kind === "server") addedServers += 1;
      else addedSkills += 1;
    }
    if (!entry.verified || isoWeekId(entry.verified) !== issue.id) continue;
    if (entry.status === "install" || entry.status === "install-and-connection") install += 1;
    if (entry.status === "connection" || entry.status === "install-and-connection") connection += 1;
  }
  const added = addedClause(issue.id, addedServers, addedSkills, zh);
  const checked = checkClause(install, connection, zh);
  return zh ? `${added}，${checked}。` : `${added}, and ${checked}.`;
}

export function newListingsPath(locale: Locale): string {
  return withLocale(locale, "/new/");
}

export function weeklyIndexPath(locale: Locale): string {
  return withLocale(locale, "/weekly/");
}

export function weeklyIssuePath(locale: Locale, id: string): string {
  return withLocale(locale, `/weekly/${id}/`);
}

function xmlEscape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function atomTime(day: string): string {
  return `${day.slice(0, 10)}T00:00:00Z`;
}

/** Atom 1.0 document for the newest digest entries. Not an HTML page. */
export function atomFeed(today = utcDay(), cap = FEED_CAP): string {
  const entries = feedEntries(today, cap);
  const updated = entries.reduce((latest, entry) => {
    const day = activityDay(entry);
    return day > latest ? day : latest;
  }, today);
  const feedUrl = absolute(FEED_PATH);
  const pageUrl = absolute("/new/");
  const body = entries
    .map((entry) => {
      const href = absolute(entry.path);
      const summary = entry.summary || entry.name;
      return `  <entry>
    <title>${xmlEscape(entry.name)}</title>
    <id>${xmlEscape(href)}</id>
    <link rel="alternate" type="text/html" href="${xmlEscape(href)}"/>
    <updated>${atomTime(activityDay(entry))}</updated>
    <summary>${xmlEscape(summary)}</summary>
    <category term="${entry.status}" label="${xmlEscape(statusLabel(entry.status, false))}"/>
  </entry>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>New listings on JustMCP</title>
  <id>${xmlEscape(feedUrl)}</id>
  <updated>${atomTime(updated)}</updated>
  <author><name>JustMCP</name></author>
  <link rel="self" type="application/atom+xml" href="${xmlEscape(feedUrl)}"/>
  <link rel="alternate" type="text/html" href="${xmlEscape(pageUrl)}"/>
${body}
</feed>
`;
}
