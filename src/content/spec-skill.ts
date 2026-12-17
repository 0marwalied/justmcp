/**
 * Use cases and install lines taken from addyosmani/agent-skills
 * skills/spec-driven-development/SKILL.md and this catalog's skill record.
 */

export const SPEC_INSTALL_NPX =
  "npx skills add https://github.com/addyosmani/agent-skills/tree/main/skills/spec-driven-development";

export const SPEC_INSTALL_COPY = `mkdir -p ~/.claude/skills/spec-driven-development
git clone --depth 1 https://github.com/addyosmani/agent-skills.git /tmp/agent-skills
cp -R /tmp/agent-skills/skills/spec-driven-development ~/.claude/skills/spec-driven-development`;

export const SPEC_RELATED = [
  "using-agent-skills",
  "idea-refine",
  "planning-and-task-breakdown",
  "incremental-implementation",
  "api-and-interface-design",
  "source-driven-development",
] as const;

export function specUseCases(locale: "en" | "zh"): { heading: string; body: string }[] {
  if (locale === "zh") {
    return [
      {
        heading: "适合什么时候用",
        body: "SKILL.md 写的适用场合：开始一个新项目或功能；需求含糊或不完整；改动会碰到多个文件或模块；即将做架构决定；实现预计超过 30 分钟。",
      },
      {
        heading: "不适合什么时候用",
        body: "同一份 SKILL.md 写明不用于单行修复、错别字，以及需求已经清楚且自成一体的小改动。",
      },
      {
        heading: "阶段",
        body: "范围检查（一项需求里捆了多个可独立验收的能力时，先画能力图）之后是 Specify、Plan、Tasks、Implement。文件要求当前阶段经过人的确认，再进入下一阶段。",
      },
    ];
  }
  return [
    {
      heading: "When the skill says to use it",
      body: "The SKILL.md names these cases: starting a new project or feature, requirements that are ambiguous or incomplete, a change that touches multiple files or modules, an architectural decision, and a task that would take more than 30 minutes to implement.",
    },
    {
      heading: "When the skill says to skip it",
      body: "The same file says not to use it for a single-line fix, a typo, or a change whose requirements are already unambiguous and self-contained.",
    },
    {
      heading: "Phases",
      body: "After a scope check (draw a capability map when one request bundles several independently testable capabilities), the file's gated workflow is Specify, then Plan, then Tasks, then Implement. It says not to start the next phase until a person has reviewed the current one.",
    },
  ];
}
