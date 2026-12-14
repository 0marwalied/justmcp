import document from "../../data/verifications.json" with { type: "json" };

export interface VerificationRecord {
  install_verified: boolean;
  install_evidence: string;
  connection_verified: boolean;
  connection_evidence: string;
  tools_discovered: boolean;
  tools_count: number;
  tool_names: string[];
  tools_evidence: string;
  function_tested: boolean;
  last_verified: string;
  scope: string;
}

const servers = (document as { servers: Record<string, VerificationRecord> }).servers;

export function verificationFor(id: string): VerificationRecord | undefined {
  return servers[id];
}

export function badgeEligible(record: VerificationRecord | undefined): boolean {
  return Boolean(record && (record.install_verified || record.connection_verified));
}

export function badgePath(owner: string, slug: string): string {
  return `/badges/${owner}/${slug}.svg`;
}

export function badgePhrase(record: VerificationRecord | undefined): string {
  if (record?.install_verified && record.connection_verified) return "Listed on JustMCP · install and connection checked";
  if (record?.connection_verified && !record.install_verified) return "Listed on JustMCP · connection checked";
  return "Listed on JustMCP · install checked";
}

export function embedMarkdown(owner: string, slug: string): string {
  const phrase = badgePhrase(verificationFor(`${owner}/${slug}`));
  return `[![${phrase}](https://justmcp.openany.si/badges/${owner}/${slug}.svg)](https://justmcp.openany.si/servers/${owner}/${slug}/#verification)`;
}

export interface VerificationLine {
  label: string;
  value: string;
}

export function verificationLines(record: VerificationRecord | undefined, zh: boolean): VerificationLine[] {
  if (!record) return [{ label: zh ? "状态" : "Status", value: zh ? "尚未核对" : "Not yet verified" }];
  const install = record.install_verified ? (zh ? "安装已核对" : "Install verified") : (zh ? "安装未通过" : "Install not verified");
  let connection = record.connection_verified ? (zh ? "连接已核对" : "Connection verified") : (zh ? "连接未通过" : "Connection not verified");
  if (record.connection_evidence.startsWith("Skipped:")) {
    connection = zh ? "本次未检查（不是远程地址）" : "Not in this check";
  }
  let tools = zh ? "未检查" : "Not in this check";
  if (record.tools_discovered) tools = zh ? `已发现工具（${record.tools_count}）` : `Tools discovered (${record.tools_count})`;
  else if (record.scope.includes("tools/list")) tools = zh ? "未发现工具" : "None returned";
  return [
    { label: zh ? "安装" : "Install", value: install },
    { label: zh ? "连接" : "Connection", value: connection },
    { label: zh ? "工具" : "Tools", value: tools },
    { label: zh ? "功能实测" : "Function tested", value: record.function_tested ? (zh ? "已运行" : "Run") : (zh ? "未运行" : "Not run") },
    { label: zh ? "最近核对" : "Last verified", value: record.last_verified },
  ];
}
