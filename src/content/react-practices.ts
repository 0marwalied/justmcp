/**
 * Categories and rule lines copied from vercel-labs/agent-skills
 * skills/react-best-practices/SKILL.md (the quick-reference list).
 * Impact words are the labels in that file. Counts are not repeated here.
 */

export interface ReactRule {
  id: string;
  en: string;
  zh: string;
}

export interface ReactCategory {
  en: string;
  zh: string;
  impact: string;
  impactZh: string;
  rules: ReactRule[];
}

export const REACT_PRACTICE_SOURCE =
  "https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md";

export const REACT_PRACTICES: ReactCategory[] = [
  {
    en: "Eliminating Waterfalls",
    zh: "消除请求瀑布",
    impact: "CRITICAL",
    impactZh: "关键",
    rules: [
      { id: "async-cheap-condition-before-await", en: "Check cheap sync conditions before awaiting flags or remote values.", zh: "在 await 标志或远程值之前，先做廉价的同步判断。" },
      { id: "async-defer-await", en: "Move await into the branch that actually uses the value.", zh: "把 await 挪到真正用到该值的分支里。" },
      { id: "async-parallel", en: "Use Promise.all() for independent operations.", zh: "彼此独立的操作使用 Promise.all()。" },
      { id: "async-dependencies", en: "Use better-all when only some results depend on each other.", zh: "只有部分结果互相依赖时，使用 better-all。" },
      { id: "async-api-routes", en: "Start promises early and await late in API routes.", zh: "在 API 路由里尽早创建 Promise，晚点再 await。" },
      { id: "async-suspense-boundaries", en: "Use Suspense to stream content.", zh: "用 Suspense 流式输出内容。" },
    ],
  },
  {
    en: "Bundle Size Optimization",
    zh: "减小打包体积",
    impact: "CRITICAL",
    impactZh: "关键",
    rules: [
      { id: "bundle-barrel-imports", en: "Import directly and avoid barrel files.", zh: "直接导入，避开桶文件（barrel）。" },
      { id: "bundle-analyzable-paths", en: "Prefer statically analyzable import and file-system paths.", zh: "优先使用静态可分析的导入路径和文件系统路径。" },
      { id: "bundle-dynamic-imports", en: "Use next/dynamic for heavy components.", zh: "重型组件用 next/dynamic。" },
      { id: "bundle-defer-third-party", en: "Load analytics and logging after hydration.", zh: "分析和日志在 hydration 之后再加载。" },
      { id: "bundle-conditional", en: "Load a module only when that feature is on.", zh: "功能开启时才加载对应模块。" },
      { id: "bundle-preload", en: "Preload on hover or focus.", zh: "在 hover 或 focus 时预加载。" },
    ],
  },
  {
    en: "Server-Side Performance",
    zh: "服务端性能",
    impact: "HIGH",
    impactZh: "高",
    rules: [
      { id: "server-auth-actions", en: "Authenticate server actions the way you authenticate API routes.", zh: "Server Action 的鉴权方式与 API 路由相同。" },
      { id: "server-cache-react", en: "Use React.cache() to deduplicate work inside one request.", zh: "用 React.cache() 在单次请求内去重。" },
      { id: "server-cache-lru", en: "Use an LRU cache for cross-request caching.", zh: "跨请求缓存使用 LRU。" },
      { id: "server-dedup-props", en: "Avoid duplicate serialization in RSC props.", zh: "避免在 RSC props 里重复序列化。" },
      { id: "server-hoist-static-io", en: "Hoist static I/O such as fonts and logos to module scope.", zh: "把字体、logo 这类静态 I/O 提到模块顶层。" },
      { id: "server-no-shared-module-state", en: "Do not keep mutable per-request state on the module in RSC or SSR.", zh: "在 RSC 或 SSR 里不要把可变的请求状态放在模块上。" },
      { id: "server-serialization", en: "Minimize data passed to client components.", zh: "传给客户端组件的数据尽量少。" },
      { id: "server-parallel-fetching", en: "Restructure components so fetches run in parallel.", zh: "调整组件结构，让请求并行。" },
      { id: "server-parallel-nested-fetching", en: "Chain nested fetches per item inside Promise.all.", zh: "每一项的嵌套请求放进 Promise.all。" },
      { id: "server-after-nonblocking", en: "Use after() for work that should not block the response.", zh: "不该挡住响应的工作用 after()。" },
    ],
  },
  {
    en: "Client-Side Data Fetching",
    zh: "客户端取数",
    impact: "MEDIUM-HIGH",
    impactZh: "中高",
    rules: [
      { id: "client-swr-dedup", en: "Use SWR so identical requests collapse.", zh: "用 SWR 合并相同请求。" },
      { id: "client-event-listeners", en: "Deduplicate global event listeners.", zh: "全局事件监听不要重复注册。" },
      { id: "client-passive-event-listeners", en: "Use passive listeners for scroll.", zh: "滚动监听使用 passive。" },
      { id: "client-localstorage-schema", en: "Version localStorage data and keep it small.", zh: "给 localStorage 的数据加版本，并控制体积。" },
    ],
  },
  {
    en: "Re-render Optimization",
    zh: "减少重渲染",
    impact: "MEDIUM",
    impactZh: "中",
    rules: [
      { id: "rerender-defer-reads", en: "Do not subscribe to state that a callback is the only reader of.", zh: "只有回调会读的状态，不要订阅它。" },
      { id: "rerender-memo", en: "Extract expensive work into a memoized component.", zh: "把昂贵的工作抽到 memo 组件里。" },
      { id: "rerender-memo-with-default-value", en: "Hoist default non-primitive props.", zh: "把非原始类型的默认 props 提到组件外。" },
      { id: "rerender-dependencies", en: "Use primitive dependencies in effects.", zh: "effect 的依赖使用原始值。" },
      { id: "rerender-derived-state", en: "Subscribe to a derived boolean instead of the raw value.", zh: "订阅派生出的布尔值，而不是原始值。" },
      { id: "rerender-derived-state-no-effect", en: "Derive state during render, not in an effect.", zh: "在渲染时派生状态，不要放进 effect。" },
      { id: "rerender-functional-setstate", en: "Use the functional setState form when the callback must stay stable.", zh: "需要稳定回调时，使用函数式 setState。" },
      { id: "rerender-lazy-state-init", en: "Pass a function to useState for an expensive initial value.", zh: "昂贵的初始值用函数传给 useState。" },
      { id: "rerender-simple-expression-in-memo", en: "Do not memo a simple primitive expression.", zh: "简单的原始值表达式不必 memo。" },
      { id: "rerender-split-combined-hooks", en: "Split hooks whose dependencies are independent.", zh: "依赖互不相关的 hook 拆开。" },
      { id: "rerender-move-effect-to-event", en: "Put interaction logic in event handlers.", zh: "交互逻辑放在事件处理函数里。" },
      { id: "rerender-transitions", en: "Use startTransition for updates that are not urgent.", zh: "不紧急的更新用 startTransition。" },
      { id: "rerender-use-deferred-value", en: "Defer an expensive render so input stays responsive.", zh: "用 deferred value 推迟昂贵渲染，让输入保持顺畅。" },
      { id: "rerender-use-ref-transient-values", en: "Keep frequently changing transient values in a ref.", zh: "频繁变化的临时值放在 ref 里。" },
      { id: "rerender-no-inline-components", en: "Do not define a component inside another component.", zh: "不要在组件内部再定义组件。" },
    ],
  },
  {
    en: "Rendering Performance",
    zh: "渲染性能",
    impact: "MEDIUM",
    impactZh: "中",
    rules: [
      { id: "rendering-animate-svg-wrapper", en: "Animate a wrapper div, not the SVG element.", zh: "动画加在包住 SVG 的 div 上，不要直接动 SVG。" },
      { id: "rendering-content-visibility", en: "Use content-visibility for long lists.", zh: "长列表使用 content-visibility。" },
      { id: "rendering-hoist-jsx", en: "Extract static JSX out of the component.", zh: "把静态 JSX 提到组件外。" },
      { id: "rendering-svg-precision", en: "Reduce SVG coordinate precision.", zh: "降低 SVG 坐标精度。" },
      { id: "rendering-hydration-no-flicker", en: "Use an inline script for client-only data that must not flicker.", zh: "不能闪一下的纯客户端数据，用内联脚本。" },
      { id: "rendering-hydration-suppress-warning", en: "Suppress a hydration warning you already expect.", zh: "预期中的 hydration 差异再抑制警告。" },
      { id: "rendering-activity", en: "Use the Activity component to show and hide.", zh: "显示和隐藏使用 Activity 组件。" },
      { id: "rendering-conditional-render", en: "Use a ternary for conditional render, not &&.", zh: "条件渲染用三元表达式，不用 &&。" },
      { id: "rendering-usetransition-loading", en: "Prefer useTransition for a loading state.", zh: "加载状态优先用 useTransition。" },
      { id: "rendering-resource-hints", en: "Use React DOM resource hints to preload.", zh: "用 React DOM 的 resource hints 做预加载。" },
      { id: "rendering-script-defer-async", en: "Put defer or async on script tags.", zh: "script 标签使用 defer 或 async。" },
    ],
  },
  {
    en: "JavaScript Performance",
    zh: "JavaScript 性能",
    impact: "LOW-MEDIUM",
    impactZh: "中低",
    rules: [
      { id: "js-batch-dom-css", en: "Group CSS changes through classes or cssText.", zh: "用 class 或 cssText 合并 CSS 修改。" },
      { id: "js-index-maps", en: "Build a Map for repeated lookups.", zh: "反复查找时先建成 Map。" },
      { id: "js-cache-property-access", en: "Cache object properties in a loop.", zh: "循环里缓存对象属性。" },
      { id: "js-cache-function-results", en: "Cache function results in a module-level Map.", zh: "把函数结果缓存在模块级 Map。" },
      { id: "js-cache-storage", en: "Cache localStorage and sessionStorage reads.", zh: "缓存 localStorage 和 sessionStorage 的读取。" },
      { id: "js-combine-iterations", en: "Combine several filter or map passes into one loop.", zh: "多次 filter 或 map 合成一次循环。" },
      { id: "js-length-check-first", en: "Check array length before an expensive comparison.", zh: "昂贵比较之前先看数组长度。" },
      { id: "js-early-exit", en: "Return early.", zh: "能返回就尽早返回。" },
      { id: "js-hoist-regexp", en: "Hoist RegExp creation out of loops.", zh: "把 RegExp 的创建挪出循环。" },
      { id: "js-min-max-loop", en: "Use a loop for min or max instead of sorting.", zh: "求最小或最大值用循环，不要先排序。" },
      { id: "js-set-map-lookups", en: "Use a Set or Map for membership checks.", zh: "成员判断使用 Set 或 Map。" },
      { id: "js-tosorted-immutable", en: "Use toSorted() when the original array must stay unchanged.", zh: "原数组不能改时用 toSorted()。" },
      { id: "js-flatmap-filter", en: "Use flatMap to map and filter in one pass.", zh: "用 flatMap 一次完成映射和过滤。" },
      { id: "js-request-idle-callback", en: "Defer non-critical work to idle time.", zh: "不关键的工作推迟到浏览器空闲时。" },
    ],
  },
  {
    en: "Advanced Patterns",
    zh: "进阶写法",
    impact: "LOW",
    impactZh: "低",
    rules: [
      { id: "advanced-effect-event-deps", en: "Do not put a useEffectEvent result in an effect's dependency list.", zh: "不要把 useEffectEvent 的结果放进 effect 依赖。" },
      { id: "advanced-event-handler-refs", en: "Store event handlers in refs.", zh: "事件处理函数放在 ref 里。" },
      { id: "advanced-init-once", en: "Initialize the app once per load.", zh: "应用每次加载只初始化一次。" },
      { id: "advanced-use-latest", en: "useLatest keeps a callback ref stable.", zh: "useLatest 用来拿一个稳定的回调 ref。" },
    ],
  },
];

export function reactPracticeIntro(locale: "en" | "zh"): string {
  if (locale === "zh") {
    return "这些是 Vercel Engineering 写在 SKILL.md 里的 React 与 Next.js 性能约定，按文件中的影响标签排列。每条规则的说明和正反例在该仓库的 rules/ 目录，展开后的全文是 AGENTS.md。";
  }
  return "These React best practices are the React and Next.js performance rules in Vercel Engineering's SKILL.md, in the impact order that file uses. Each rule's explanation and the incorrect and correct examples live in rules/. The expanded guide is AGENTS.md.";
}
