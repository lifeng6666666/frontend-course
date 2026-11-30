"use client";

import { Callout, H2, KVTable, StepList, Table } from "@/components/course/blocks";
import { CodeBlock } from "@/components/course/code-block";
import { Playground } from "@/components/course/playground";
import { Quiz } from "@/components/course/quiz";
import { EXPERIMENT_9 } from "@/lib/course/experiments";

/* ---------------- 9.1 四代样式方案（概念对照） ---------------- */

const EVOLUTION = `/* 同一个按钮的四种写法（演进方向：从「样式名」到「原子类」） */

/* ① 全局 CSS：命名靠人肉，冲突靠运气 */
.button { padding: 10px 18px; border-radius: 8px; background: #059669; }

/* ② CSS Modules：类名局部化，冲突消失，但要写 .module.css 文件 */
import styles from "./button.module.css";   // <button className={styles.button}>

/* ③ styled-components：样式跟着组件走（运行时方案，体积与性能有代价） */
const Button = styled.button\`
  padding: 10px 18px;
\`;

/* ④ Tailwind：原子类直接组合——没有名字要起，没有文件要跳 */
<button className="rounded-lg bg-emerald-600 px-[18px] py-[10px]" />`;

/* ---------------- 9.2 第一批原子类：间距与形状（跟练页 v1） ---------------- */

const TW_V1 = `import React from "react";
import { createRoot } from "react-dom/client";

// 第 3 章的盒模型属性，全部换成了短名原子类：
// p-4（内边距 1rem）、rounded-xl（圆角）、border（边框）、shadow-sm（阴影）、bg-white（白底）
function TaskCard({ title, desc }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}

function App() {
  return (
    <TaskCard title="读懂原子类" desc="这一节只加盒模型五件套" />
  );
}

createRoot(document.getElementById("root")).render(<App />);`;

/* ---------------- 9.3 排版与配色刻度（v2） ---------------- */

const TW_V2 = `// 在 9.2 的卡片上继续加「字」的原子类（第 3 章的 font-size / font-weight / color）：
// text-base（16px 档）、font-semibold（字重）、text-zinc-800（深灰字）
// text-sm（14px）、text-zinc-500（浅灰字）——数字越小字越浅，档位是设计系统的一部分
function TaskCard({ title, desc }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <h3 className="text-base font-semibold text-zinc-800">{title}</h3>
      <p className="text-sm text-zinc-500 mt-1.5">{desc}</p>
    </div>
  );
}

// 配色的固定套路：100 档做浅底、700 档做深字——状态徽章永远这么配
<span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">进行中</span>`;

/* ---------------- 9.4 Flex 的原子化（v3，本节完成后 = 实验①的成品卡） ---------------- */

const TW_V3 = `// 第 3 章 Flex 六步的原子化版本：flex、items-center、justify-between 一行顶一行
function TaskCard({ title, desc, done }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">   {/* 标题行：左右分布 */}
        <h3 className="text-base font-semibold text-zinc-800">{title}</h3>
        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">
          {done ? "已完成" : "进行中"}
        </span>
      </div>
      <p className="mt-1.5 text-sm text-zinc-500">{desc}</p>
    </div>
  );
}

// 外层容器：max-w-md 限宽居中、space-y-3 管子卡片间距——列表排版零手写
function App() {
  return (
    <div className="mx-auto max-w-md space-y-3">
      <h2 className="text-xl font-bold">任务清单 · Tailwind 版</h2>
      <TaskCard title="读懂原子类" desc="9.2 → 9.3 → 9.4 逐节加上来的" done={false} />
      <TaskCard title="完成第 9 章实验" desc="给任务应用换上 Tailwind 皮肤" done={true} />
    </div>
  );
}`;

/* ---------------- 9.5 暗色模式（v4） ---------------- */

const DARK_SAMPLE = `// 机制非常朴素：<html> 挂上 class="dark"，所有 dark: 前缀的类随之生效
// JS 只负责切换这一个类——第 4 章「JS 改开关，CSS 管样子」的分工在这里再次闭环

function App() {
  const [dark, setDark] = useState(false);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);  // 开关只有这一行
  }

  // 卡片上每个颜色类都配一个 dark: 孪生类：
  // border-zinc-200 ↔ dark:border-zinc-700   bg-white ↔ dark:bg-zinc-900
  // text-zinc-800 ↔ dark:text-zinc-100       text-zinc-500 ↔ dark:text-zinc-400
  return (
    <button onClick={toggle} className="rounded-lg border border-zinc-300 px-4 py-2 dark:border-zinc-700">
      {dark ? "切回亮色" : "切换暗色"}
    </button>
  );
}`;

/* ---------------- 9.6 可访问性 ---------------- */

const A11Y_SAMPLE = `// 可访问性：不是附加题，是几行代码的基本功
<button
  onClick={toggle}
  aria-pressed={done}                    // 状态告知读屏软件
  aria-label={"勾选任务：" + title}       // 按钮 purpose
  className="focus:outline-none focus:ring-2 focus:ring-emerald-500"
>                                        // 键盘焦点可见（focus:ring）
  {done ? "☑" : "☐"} {title}
</button>

// 三条纪律：
// 1. 可交互就用 <button>/<a>——它们天生支持 Tab 与 Enter
// 2. 图标按钮必须有 aria-label
// 3. 焦点框不许删（outline: none 必须配可见的替代方案）`;

/* ---------------- 9.8 AI 产出精读 ---------------- */

const AI_TAILWIND_SAMPLE = `<div className="mx-auto max-w-md space-y-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900">

// 读长串原子类的方法：按「布局 → 尺寸 → 间距 → 边框 → 颜色 → 状态 → 暗色」分组
// mx-auto          → 水平居中（margin-x auto）
// max-w-md         → 最大宽度 md 档（28rem）
// space-y-3        → 子元素纵向间距 0.75rem
// rounded-xl … p-4 → 圆角与内边距
// border-zinc-200 / bg-white → 亮色皮肤
// hover:shadow-md  → 悬停态
// dark:border-zinc-700 / dark:bg-zinc-900 → 暗色皮肤（dark: 孪生类）
// 一旦按组读，任何长串都不再可怕`;

const QUIZ = [
  {
    question: "Tailwind「原子类」方案最大的好处与代价分别是？",
    options: [
      "好处：不用起类名；代价：HTML 里类名很长",
      "好处：性能更好；代价：要学新语言",
      "好处：兼容旧浏览器；代价：必须用构建工具",
      "好处：自动响应式；代价：不能自定义颜色",
    ],
    answerIndex: 0,
    explanation:
      "原子类消灭了「起名 + 全局冲突」两大负担，样式即所见即所得；代价是类串较长（用组件封装缓解）与少量学习记忆成本。",
  },
  {
    question: "dark: 前缀类生效的前提是？",
    options: [
      "用户系统必须是暗色",
      "检测机制开启：<html> 上出现 dark 类（class 策略）或系统 prefers-color-scheme（media 策略）",
      "必须使用 styled-components",
      "没有前提，自动生效",
    ],
    answerIndex: 1,
    explanation:
      "本课程实验用 class 策略：JS 切换 documentElement.classList.toggle(\"dark\")。组件里每个颜色类配一个 dark: 孪生类。",
  },
  {
    question: "为什么图标按钮必须加 aria-label？",
    options: [
      "为了 SEO",
      "读屏软件只能念出文本内容，纯图标按钮没有文本，念不出来就等于「不存在的按钮」",
      "浏览器要求",
      "为了防止点击",
    ],
    answerIndex: 1,
    explanation:
      "aria-label 提供可访问名称。同样的道理：icon-only 按钮在视觉设计上也应配 tooltip，两份收益一份成本。",
  },
  {
    question: "「可交互元素用 <button> 而不是 <div onClick>」的根本原因？",
    options: [
      "button 样式更好看",
      "button 天生可键盘操作（Tab 聚焦、Enter/Space 触发）、可聚焦、语义明确；div 全部缺失",
      "div 不支持事件",
      "没有根本原因，只是惯例",
    ],
    answerIndex: 1,
    explanation:
      "原生交互元素自带完整的键盘与辅助技术支持。用 div 造按钮就要手动补 tabindex、role、keydown……补不齐就是可访问性事故。",
  },
  {
    question: "评审 AI 生成的 Tailwind 类串，最该检查的是？",
    options: [
      "类名是否按字母排序",
      "每个颜色类是否都有 dark: 孪生类、是否使用了统一的色彩档位（而不是随手写 hex）",
      "类串是否超过 20 个",
      "是否用了 !important",
    ],
    answerIndex: 1,
    explanation:
      "AI 最常见的样式问题是「亮色齐整、暗色漏配」与「色彩档位漂移」（一会儿 zinc-200 一会儿 gray-300）。按组读 + 查孪生类即可定位。",
  },
];

export function Chapter9() {
  return (
    <>
      <p>
        功能已成（第 8 章的任务应用能增删改查、能持久化、能换页），这一章解决「好看、统一、好用」。
        主线是一张裸卡片逐步穿上 Tailwind 原子类：9.2 盒模型 → 9.3 排版配色 → 9.4 Flex 布局 →
        9.5 暗色孪生类 → 9.6 可访问性，每一节都只加几行、都建立在前一节的卡片上。学完你将能够：
      </p>
      <StepList
        items={[
          <>9.1 说出样式方案的演进路径与各自的取舍；</>,
          <>9.2 / 9.3 / 9.4 把第 3 章的盒模型、配色、Flex 逐节「翻译」成原子类；</>,
          <>9.5 用 dark: 孪生类实现暗色模式，理解 class 切换机制；</>,
          <>9.6 落实可访问性三纪律（原生元素 / aria / 焦点可见）；</>,
          <><strong>实验 9：三步分别实操 9.2~9.4 / 9.5 / 9.6</strong>。</>,
        ]}
      />
      <Callout tone="info" title="本章怎么跟练">
        9.2 起是 Tailwind 跟练页（粘进实验 9 的编辑器，选对应步骤，全选覆盖后点「运行」——沙箱预装了
        Tailwind 浏览器版，原子类即时生效、无需构建）。正文每节的代码就是卡片上新增的那几行；
        9.4 节完成时，卡片与实验①的成品完全一致。改坏了点「重置本步」。
      </Callout>

      <H2>9.1 样式方案的演进：从命名到组合</H2>
      <p>项目变大后，「全局 CSS + 类名」会出现命名冲突与样式覆盖混乱。社区给过四代答案：</p>
      <CodeBlock code={EVOLUTION} language="jsx" filename="style-evolution.js" />
      <Table
        head={["方案", "核心思想", "代价"]}
        rows={[
          [<><strong>全局 CSS</strong></>, "结构 / 表现分离（第一篇的做法）", "类名全局共享，命名冲突与覆盖失控"],
          [<><strong>CSS Modules</strong></>, "编译时把类名局部化", "每个组件配一个文件，跳转成本高"],
          [<><strong>CSS-in-JS</strong></>, "样式跟组件走，运行时注入", "运行时开销，生态摇摆"],
          [<><strong>Tailwind（原子类）</strong></>, "预置原子类直接组合", "类串较长；需记忆刻度体系"],
        ]}
      />
      <Callout tone="info" title="与第 3 章的关系">
        Tailwind 没有发明任何新 CSS——flex、gap、media query 你都学过了。它只是把这些属性封装成短名。
        所以读懂第 3 章，Tailwind 就是「换个名字再见面」。
      </Callout>

      <H2>9.2 第一批原子类：盒模型五件套</H2>
      <p>
        从一张裸卡片开始。<code>className</code> 里写的就是第 3 章的盒模型属性，只是换成了短名：
      </p>
      <CodeBlock code={TW_V1} language="jsx" filename="tw-v1.jsx" />
      <p>
        动手试：粘进实验 9 步骤①运行——卡片有了边框、圆角、白底与内边距。
        <strong>p-4 里的 4 是刻度</strong>：Tailwind 的间距按 0.25rem 步进，p-4 = 1rem。
        正因为它是一套固定刻度，整个应用的间距才不会「这里 14px 那里 17px」——
        <strong>设计系统的约束已经内置在类名里</strong>。
      </p>

      <H2>9.3 排版与配色：字号字重与「浅底深字」套路</H2>
      <p>在 9.2 的卡片上继续加「字」——注意每个类都能对应回第 3 章的某条属性：</p>
      <CodeBlock code={TW_V2} language="jsx" filename="tw-v2.jsx" />
      <p>
        动手试：更新步骤①的代码再运行——标题有了字重与深浅层次，卡片里多出一枚「浅底深字」徽章。
        记住 <strong>100 档浅底 + 700 档深字</strong>这个配色套路，9.5 节它会再次出场。
      </p>

      <H2>9.4 Flex 的原子化：一行顶一行</H2>
      <p>
        最后把第 3 章 Flex 六步压进 className——标题与徽章左右分布、列表间距零手写。
        本节完成时，卡片就是实验①的成品：
      </p>
      <CodeBlock code={TW_V3} language="jsx" filename="tw-v3.jsx" />
      <p>
        动手试：更新步骤①代码运行——标题行左右分布、悬停阴影平滑过渡。
        对照第 3 章 3.6 节：<code>display:flex</code> → <code>flex</code>、
        <code>align-items:center</code> → <code>items-center</code>、
        <code>justify-content:space-between</code> → <code>justify-between</code>。
        原子类没有新知识，只有新名字。
      </p>

      <H2>9.5 暗色模式：dark: 孪生类</H2>
      <p>
        机制非常朴素：<code>&lt;html&gt;</code> 挂上 <code>class="dark"</code>，所有 <code>dark:</code>
        前缀的类随之生效；JS 只负责切换这一个类。给卡片补上孪生类与切换开关：
      </p>
      <CodeBlock code={DARK_SAMPLE} language="jsx" filename="dark-mode.jsx" />
      <p>
        动手试：切到实验 9 步骤②运行——先点「切换暗色」，看看那张<strong>缺孪生类</strong>的按钮变成什么样
        （它还亮着，像黑夜里的一盏刺眼白灯）；然后按 TODO 给它补上 <code>dark:</code> 类，复跑验证。
        每个颜色类都配一个孪生类，是暗色模式的全部工作量。
      </p>
      <Callout tone="info" title="记住用户的选择">
        项目二复盘的完整实现会再补一步：用 localStorage 记住用户的暗色偏好（第 8 章 8.3 节的
        useEffect 在这里复用）。机制、开关、持久化——三件套你已经全部见过。
      </Callout>

      <H2>9.6 可访问性：三纪律 + focus 可见</H2>
      <CodeBlock code={A11Y_SAMPLE} language="jsx" filename="a11y.jsx" />
      <p>
        动手试：切到实验 9 步骤③运行，<strong>只用 Tab 键</strong>走一遍页面——每个按钮都有清晰的焦点框
        （<code>focus:ring</code>），按 Enter 能勾选。可访问性不是附加题，是几行代码的基本功。
      </p>
      <Callout tone="warn" title="最常见的三条违规">
        一是 <code>&lt;div onClick&gt;</code> 造按钮（键盘不可达）；二是图标按钮没有 aria-label（读屏不可知）；
        三是全局 <code>outline: none</code> 又不给替代焦点样式（键盘用户失明）。实验③会让你用 Tab 键亲手验证。
      </Callout>

      <H2>9.7 实验 9：三步升级任务应用 UI</H2>
      <p>
        三个步骤对应正文小节：① 9.2/9.3/9.4 原子类逐节加法 → ② 9.5 暗色孪生类 →
        ③ 9.6 可访问性三纪律：
      </p>
      <Playground experiment={EXPERIMENT_9} />

      <H2>9.8 AI 产出精读：怎么读长串原子类</H2>
      <p>
        AI + Tailwind 的产出是一眼望不到头的 className。别慌，按固定顺序分组读：
        <strong>布局 → 尺寸 → 间距 → 边框 → 颜色 → 交互态 → 暗色</strong>：
      </p>
      <CodeBlock code={AI_TAILWIND_SAMPLE} language="jsx" filename="long-classes.js" source="AI 生成 · 典型类串" />
      <Callout tone="ai" title="检查 AI 样式的固定清单">
        一查 <code>dark:</code> 孪生类是否齐全；二查色彩是否只用统一档位（出现裸 hex 值要追问）；
        三查交互元素是否用了原生标签；四查焦点样式是否被删。
      </Callout>

      <H2>9.9 自测</H2>
      <Quiz id="quiz-ch9" questions={QUIZ} />
    </>
  );
}
