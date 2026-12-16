import type { Locale } from "../site.config.ts";

/** https://git-scm.com/docs/git-worktree — statements below follow that manual. */
export const GIT_WORKTREE_DOCS = "https://git-scm.com/docs/git-worktree";

export interface WorktreeCommand {
  command: string;
  text: string;
  /** Concrete command from the git-worktree manual. */
  example: string;
}

export interface WorktreeCopy {
  heading: string;
  intro: string;
  commands: WorktreeCommand[];
  errorHeading: string;
  error: string;
}

export interface WorktreeFaq {
  q: string;
  a: string;
}

const commandsEn: WorktreeCommand[] = [
  {
    command: "git worktree add <path>",
    text: "Creates a linked worktree at <path> and checks a commit out there. In the manual's example, git worktree add ../hotfix creates branch hotfix and checks it out at ../hotfix. If that branch already exists and is checked out in another worktree, add refuses to create the worktree unless --force is used.",
    example: "git worktree add ../hotfix -b hotfix",
  },
  {
    command: "git worktree list",
    text: "Lists each worktree. The main worktree is first, then each linked worktree. The line includes the checked-out revision and branch, or detached HEAD when there is no branch.",
    example: "git worktree list",
  },
  {
    command: "git worktree remove <worktree>",
    text: "Removes a linked worktree. Only a clean worktree can be removed: no untracked files and no changes to tracked files. An unclean worktree, or one with submodules, can be removed with --force. The main worktree cannot be removed.",
    example: "git worktree remove ../hotfix",
  },
  {
    command: "git worktree prune",
    text: "Removes worktree information in $GIT_DIR/worktrees when the working tree is missing. The manual says to run this after a working tree was deleted without git worktree remove.",
    example: "git worktree prune",
  },
];

const commandsZh: WorktreeCommand[] = [
  {
    command: "git worktree add <path>",
    text: "在 <path> 创建一个链接工作树并检出一个提交。手册中的例子 git worktree add ../hotfix 会新建分支 hotfix，并在 ../hotfix 检出。如果这个分支已经存在，并且已经在另一个工作树里检出，add 会拒绝创建，除非加上 --force。",
    example: "git worktree add ../hotfix -b hotfix",
  },
  {
    command: "git worktree list",
    text: "列出每个工作树。主工作树在最前，后面是每个链接工作树。每一行包含当前修订和分支；没有分支时显示 detached HEAD。",
    example: "git worktree list",
  },
  {
    command: "git worktree remove <worktree>",
    text: "删除一个链接工作树。默认只能删除干净的工作树：没有未跟踪文件，已跟踪文件也没有改动。不干净的工作树，或带有子模块的工作树，要加 --force。主工作树不能删除。",
    example: "git worktree remove ../hotfix",
  },
  {
    command: "git worktree prune",
    text: "当工作树目录已经不在时，删除 $GIT_DIR/worktrees 里对应的记录。手册说明：工作树如果不是用 git worktree remove 删掉的，就运行这条命令清理残留信息。",
    example: "git worktree prune",
  },
];

const errorEn =
  "Git prints '<branch>' is already used by worktree at '<path>' when that branch is already used by the worktree at <path>. The manual says git worktree add refuses to create a worktree for a branch that is already checked out in another worktree, unless --force is used. git worktree list shows that path and branch. git worktree add -b <new-branch> <path> creates a different branch, starting at HEAD when no commit is given, and checks it out in the new worktree. If the directory was deleted without git worktree remove, git worktree prune clears the stale information for that missing working tree. To add a path that is missing and locked, the manual says to pass --force twice.";

const errorZh =
  "当该分支已经被 <path> 上的工作树使用时，Git 会打印 '<branch>' is already used by worktree at '<path>'。手册写明：分支已在另一个工作树检出时，git worktree add 会拒绝，除非使用 --force。git worktree list 会显示那个路径和分支。git worktree add -b <new-branch> <path> 会新建另一个分支（未给提交时从 HEAD 开始）并在新工作树检出。如果目录不是用 git worktree remove 删掉的，git worktree prune 会清掉这个缺失工作树的残留记录。路径既缺失又被锁定时，手册要求把 --force 写两次。";

export function worktreeAnswer(locale: Locale): WorktreeCopy {
  if (locale === "zh") {
    return {
      heading: "Git worktree commands（git worktree 命令）",
      intro: "一个仓库有一个主工作树，以及零个或多个链接工作树。下面四条命令来自 git worktree 手册。",
      commands: commandsZh,
      errorHeading: "'<branch>' is already used by worktree at '<path>'",
      error: errorZh,
    };
  }
  return {
    heading: "Git worktree commands",
    intro: "A repository has one main worktree and zero or more linked worktrees. These four commands are from the git worktree manual.",
    commands: commandsEn,
    errorHeading: "'<branch>' is already used by worktree at '<path>'",
    error: errorEn,
  };
}

export function worktreeFaqs(locale: Locale): WorktreeFaq[] {
  const copy = worktreeAnswer(locale);
  const add = copy.commands[0]?.text ?? "";
  const list = copy.commands[1]?.text ?? "";
  const remove = copy.commands[2]?.text ?? "";
  const prune = copy.commands[3]?.text ?? "";
  if (locale === "zh") {
    return [
      { q: "git worktree add 做什么？", a: add },
      { q: "git worktree list、git worktree remove、git worktree prune 做什么？", a: `${list} ${remove} ${prune}` },
      { q: "'<branch>' is already used by worktree at '<path>' 是什么意思？", a: copy.error },
      {
        q: "git worktree 和 git checkout 有什么不同？",
        a: "链接工作树是第二个工作目录，所以不用切换主检出。一个分支在一个工作树里检出后，不能在另一个工作树里再检出。这就是下面说明的报错。",
      },
    ];
  }
  return [
    { q: "What does git worktree add do?", a: add },
    { q: "What do git worktree list, git worktree remove, and git worktree prune do?", a: `${list} ${remove} ${prune}` },
    { q: "What does '<branch>' is already used by worktree at '<path>' mean?", a: copy.error },
    {
      q: "How is git worktree different from git checkout?",
      a: "A linked worktree gives a second working directory, so you do not switch the main checkout. A branch checked out in one worktree cannot be checked out in another, which is the error explained below.",
    },
  ];
}
