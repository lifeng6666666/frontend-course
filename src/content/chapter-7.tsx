"use client";

import { BuildBadge, Callout, H2, KVTable, StepList, Table } from "@/components/course/blocks";
import { CodeBlock } from "@/components/course/code-block";
import { Playground } from "@/components/course/playground";
import { Quiz } from "@/components/course/quiz";
import { EXPERIMENT_7 } from "@/lib/course/experiments";

/* ---------------- 7.1 迷你渲染器（HTML 跟练页） ---------------- */

const MINI_CORE = `// 迷你渲染器的三个函数（实验①的骨架，30 行内解决）
function h(tag, props, ...children) {
  return { tag, props: props || {}, children };      // ① 造虚拟节点：一个普通对象
}

function render(vnode) {
  if (typeof vnode === "string") return document.createTextNode(vnode);
  const el = document.createElement(vnode.tag);
  for (const key in vnode.props) {
    if (key.slice(0, 2) === "on")                     // onClick → click 监听
      el.addEventListener(key.slice(2).toLowerCase(), vnode.props[key]);
    else
      el.setAttribute(key, vnode.props[key]);         // class / id / src …
  }
  vnode.children.forEach((c) => el.appendChild(render(c)));  // 递归渲染子节点
  return el;
}

function mount(vnode, container) {
  container.replaceChildren(render(vnode));           // ② 整棵挂载（重画）
}

// ③ 用法：state → App() → mount
let count = 0;
function App() {
  return h("div", null,
    h("p", null, "点击了 " + count + " 次"),
    h("button", { onClick: () => { count++; mount(App(), document.getElementById("root")); } }, "+1")
  );
}
mount(App(), document.getElementById("root"));`;

/* ---------------- 7.2 第一行 JSX（React 跟练页 v1） ---------------- */

const FIRST_JSX = `import React from "react";
import { createRoot } from "react-dom/client";

// 组件 = 返回 JSX 的普通函数。JSX 长得像 HTML，编译后就是 7.1 里 h() 的语法糖版
function Counter() {
  return (
    <div>
      <p>点击了 0 次</p>
      {/* JSX 里写注释要用花括号包起来 */}
      <button
        onClick={() => alert("收到点击！onClick 与第 4 章 addEventListener 同源")}
      >
        +1
      </button>
    </div>
  );
}

// 挂载：createRoot 是 7.1 里 mount() 的工业版
createRoot(document.getElementById("root")).render(<Counter />);

/*
  三个新面孔，全是老朋友换了名字：
  <div>…</div>       → h("div", null, …)        虚拟节点（6.4 节）
  onClick={fn}       → h 的 onXxx 属性           事件监听（第 4 章）
  createRoot().render() → mount()               挂载（7.1 手造版）
*/`;

/* ---------------- 7.3 props（React 跟练页 v2） ---------------- */

const PROPS_SAMPLE = `import React from "react";
import { createRoot } from "react-dom/client";

// 7.2 的 Counter 只能长一个样。props 让组件「可配置」——数据从父组件传进来
// 组件 = 接收 props、返回 JSX 的函数。props 只读！
function TaskCard({ title, desc, tag }) {     // 解构 props（第 4 章的对象解构）
  return (
    <article style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 12, marginBottom: 8 }}>
      <h3>{title}</h3>
      <p style={{ color: "#6b7280", fontSize: 14 }}>{desc}</p>
      <span style={{ fontSize: 12, color: "#059669" }}>{tag}</span>
    </article>
  );
}

// 复用 = 传不同的 props：同一组件，三种「配置」
function App() {
  return (
    <>
      <TaskCard title="实验 1" desc="我的第一个网页" tag="HTML" />
      <TaskCard title="实验 4" desc="接口与动态数据" tag="JavaScript" />
      <TaskCard title="本章" desc="组件化重写任务清单" tag="React" />
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);

/*
  children：写在标签对之间的内容，作为特殊 prop 传递——布局组件的灵魂
  function Panel({ children }) {
    return <section>{children}</section>;   // <Panel><h2>任意内容</h2></Panel>
  }
*/`;

/* ---------------- 7.4 列表渲染与 key（React 跟练页 v3） ---------------- */

const LIST_SAMPLE = `import React from "react";
import { createRoot } from "react-dom/client";

const todos = [
  { id: 1, text: "读懂迷你渲染器", done: true },
  { id: 2, text: "组件化重写任务清单", done: false },
  { id: 3, text: "实验 7 三步走完", done: false },
];

function App() {
  return (
    <ul>
      {/* 数组 map 出数组元素——JSX 本质是函数调用，表达式随便用 */}
      {todos.map((todo) => (
        <li key={todo.id}>
          {/* key 告诉 React「这一项是谁」，diff 靠它精准定位 */}
          {todo.done ? "☑ " : "☐ "}
          {todo.text}
        </li>
      ))}
    </ul>
  );
}

createRoot(document.getElementById("root")).render(<App />);

/*
  key 的三条纪律：
  1. 用稳定唯一 id，不用数组下标（插入/删除时会错位复用）
  2. 只在同一层兄弟之间唯一
  3. 不要用 Math.random()——每次渲染都变，等于没有 key
*/`;

/* ---------------- 7.5 条件渲染（React 跟练页 v4） ---------------- */

const CONDITION_SAMPLE = `import React from "react";
import { createRoot } from "react-dom/client";

// 本页还没有 state（下一章主角），先用两个常量演示两种写法
const loading = false;
const todos = [];

function App() {
  return (
    <div>
      {/* 写法一：逻辑与 —— true 才渲染（7.4 的列表沿用） */}
      {loading && <p>加载中…</p>}

      {/* 写法二：三元 —— 二选一 */}
      {todos.length === 0
        ? <p style={{ color: "#9ca3af" }}>空空如也，去添加一条</p>
        : <ul>{todos.map((t) => <li key={t.id}>{t.text}</li>)}</ul>}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);

/*
  动手试：把 const loading = false 改成 true，再运行——「加载中…」出现了。
  JSX 里没有 if 语句，条件全靠这两个表达式；第 8 章它们会接到真 state 上。
*/`;

/* ---------------- 7.7 AI 产出精读 ---------------- */

const AI_REACT_SAMPLE = `import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// 逐行拆解：
// import … createRoot   → 模块导入（第 5 章）；createRoot 是 React 18+ 的挂载入口
// document.getElementById("root") → 第 1 章的 DOM 查询；root 是 index.html 里的挂载点
// .render(<App />)      → 挂载：把组件树变成真实 DOM，塞进 root
// <StrictMode>          → 开发期「放大镜」：对不安全写法（如副作用重复执行）给出警告
//                          它本身不渲染任何界面，生产构建里自动无副作用`;

const QUIZ = [
  {
    question: "7.1 的迷你渲染器里，点击按钮后界面更新的方式是？",
    options: [
      "只更新被改的那个文本节点",
      "App() 生成新虚拟树并整棵重画（mount 里 replaceChildren）",
      "浏览器自动 diff",
      "局部刷新页面",
    ],
    answerIndex: 1,
    explanation:
      "迷你渲染器是「整棵重画」版声明式——它让你看清「数据 → 视图」的最小闭环；React 在此基础上补了 diff，避免全量 DOM 操作。",
  },
  {
    question: "JSX 本质是什么？",
    options: [
      "一种新的编程语言",
      "语法糖：编译后就是 React.createElement / jsx 的函数调用",
      "浏览器原生支持的模板语法",
      "HTML 的别名",
    ],
    answerIndex: 1,
    explanation:
      "浏览器不认识 JSX，构建工具先把它编译成普通 JS 函数调用再执行。7.2 的对照注释里写明了它与 h() 的对应关系。",
  },
  {
    question: "关于 props，正确的是？",
    options: [
      "组件内部可以随意修改 props",
      "props 只读：组件不能修改传入的 props，需要变化的数据应该用 state（第 8 章）",
      "props 只能传字符串",
      "props 是全局变量",
    ],
    answerIndex: 1,
    explanation:
      "props 是「父组件对子组件的配置」，单向流动。改 props 不会触发重渲染，且违反单向数据流，是新手最高频错误之一。",
  },
  {
    question: "列表渲染时 key 的作用是？",
    options: [
      "CSS 选择器用",
      "帮助 diff 算法识别「每一项是谁」，从而精准复用与更新 DOM 节点",
      "必须从 0 开始连续编号",
      "只是为了通过编译",
    ],
    answerIndex: 1,
    explanation:
      "diff 对比新旧两棵树时按 key 匹配节点。用稳定 id（如 todo.id）做 key；用数组下标会在插入/删除时错位复用，引发诡异 bug。",
  },
  {
    question: "AI 生成的入口文件里 <StrictMode> 的作用是？",
    options: [
      "开启严格模式的 CSS",
      "开发期把不安全写法暴露出来（如副作用重复执行）；不渲染任何内容，生产环境无影响",
      "禁用 console.log",
      "加快渲染速度",
    ],
    answerIndex: 1,
    explanation:
      "StrictMode 是 React 的开发期检查器：故意双调用一些函数来暴露副作用隐患。见到它双份 log 不要慌，生产构建不会这样。",
  },
];

export function Chapter7() {
  return (
    <>
      <p>
        上一章你已经用 60 行原生 JS 完成了「命令式 → 声明式」的重构，也见过虚拟 DOM 的 diff 直觉。
        这一章开始用 React——但顺序是反的：<strong>先手造，再用</strong>。先写一个 30 行的迷你渲染器，
        看清「虚拟节点 → 真实 DOM」的全过程；然后打开真正的 React，逐节往上加：JSX、props、列表、条件——
        每一步都对应 7.1 手造过的零件。学完你将能够：
      </p>
      <StepList
        items={[
          <><strong>7.1 手造迷你渲染器</strong>（造轮子 ①），说出 React 渲染的最小闭环；</>,
          <>7.2 写出第一行 JSX，心算「JSX → h() 函数调用」的编译对照；</>,
          <>7.3 用 props 让组件可配置，区分 props 与 state；</>,
          <>7.4 / 7.5 正确使用列表 key 与两种条件渲染写法；</>,
          <><strong>实验 7：三步分别实操 7.1 / 7.2+7.3 / 7.4+7.5，组件化重写任务清单</strong>。</>,
        ]}
      />
      <Callout tone="info" title="本章怎么跟练">
        两份跟练页：7.1 是单文件 HTML（粘进实验 7 步骤①运行）；7.2 起换成 React 跟练页（粘进实验 7
        <strong>步骤②或③</strong>，全选覆盖后点「运行」，沙箱会即时转译 JSX）。正文每节只加一个概念，
        后一节建立在前一节的代码上；改坏了点「重置本步」。
      </Callout>

      <H2>7.1 先手造：30 行迷你渲染器</H2>
      <p>
        <BuildBadge>造轮子 ①</BuildBadge>
        React 的核心循环只有三步：造虚拟节点 → 变成真实 DOM → 挂载。先看我们自己的版本（实验①可运行）：
      </p>
      <CodeBlock code={MINI_CORE} language="javascript" filename="mini-renderer.js" />
      <StepList
        items={[
          <><code>h()</code> 不碰 DOM，只造普通对象——「按钮是什么、有什么属性、有哪些孩子」。这就是 6.4 节说的虚拟节点。</>,
          <><code>render()</code> 递归地把对象变成真实 DOM：属性、事件监听、子节点一一落位。</>,
          <><code>mount()</code> 把整棵树塞进容器。数据变了？再调一次 <code>App()</code> + <code>mount()</code>，整棵重画。</>,
        ]}
      />
      <p>
        动手试：到实验 7 步骤①运行，点几次 +1——每次点击都是「数据 → 描述 → 整棵重画」。
        记住这个闭环，接下来的一切都是给它的增量升级。
      </p>

      <H2>7.2 第一行 JSX：你写糖，工具写函数</H2>
      <p>
        <code>h("button", &lbrace;...&rbrace;, "+1")</code> 能用但难读。JSX 让你直接写 <code>&lt;button&gt;+1&lt;/button&gt;</code>——
        编译时自动还原成函数调用。换 React 跟练页（实验 7 步骤②），写第一个组件：
      </p>
      <CodeBlock code={FIRST_JSX} language="jsx" filename="first-jsx.jsx" />
      <CodeBlock
        code={`// 你写的 JSX：
const el = <button onClick={handleClick}>+1</button>;

// 转译后的真实 JavaScript（把 h 换个名字而已）：
const el = React.createElement("button", { onClick: handleClick }, "+1");`}
        language="javascript"
        filename="jsx-compiled.js"
        source="编译对照"
      />
      <Callout tone="info" title="本课程实验沙箱的转译">
        第 7-9 章的 React 实验在浏览器内用 Babel 即时转译 JSX（无需构建），所以你改完代码点「运行」就能看到结果。
        真实工程里这一步由 Vite 在开发服务器里完成——你在第 5 章 5.5 节见过的 HMR，转译的就是这些文件。
      </Callout>

      <H2>7.3 props：让组件可配置</H2>
      <p>
        7.2 的 Counter 只能长一个样。组件复用靠 <strong>props</strong>——父组件传给子组件的只读配置，
        <strong>props 只读</strong>是单向数据流的第一条纪律：
      </p>
      <CodeBlock code={PROPS_SAMPLE} language="jsx" filename="props.jsx" />
      <p>
        动手试：粘入运行（覆盖步骤②编辑器），三张卡片出现；再加一行
        <code>&lt;TaskCard title="我的" desc="…" tag="…" /&gt;</code>——
        组件复用就是「传不同的 props」。
      </p>
      <KVTable
        head={["概念", "一句话", "谁拥有它"]}
        rows={[
          { k: "props", v: "父组件传入的只读配置（7.3 主角）", v2: "父组件" },
          { k: "state", v: "组件自己的、会变的数据（第 8 章 8.1 主角）", v2: "组件自己" },
          { k: "children", v: "标签对之间的内容，特殊的 prop", v2: "调用方" },
        ]}
      />

      <H2>7.4 列表渲染：map 出界面，key 标身份</H2>
      <p>
        JSX 本质是函数调用，所以「循环」就是数组的 <code>map</code>。继续在跟练页上加：
      </p>
      <CodeBlock code={LIST_SAMPLE} language="jsx" filename="list.jsx" />
      <Callout tone="warn" title="key 的三条纪律">
        一用稳定唯一 id，不用数组下标；二只在同一层兄弟之间比较时唯一；三不要用 Math.random()（每次渲染都变，等于没有 key）。
        实验③里你会亲手删掉 key，看控制台警告。
      </Callout>

      <H2>7.5 条件渲染：JSX 里没有 if</H2>
      <p>
        条件同理靠表达式：<code>&amp;&amp;</code> 与三元。给跟练页补上空态与加载态——
        这两个形状正是 6.3 节空态的组件化版本：
      </p>
      <CodeBlock code={CONDITION_SAMPLE} language="jsx" filename="condition.jsx" />
      <p>
        动手试：粘入运行，看到空态提示；把 <code>loading</code> 改成 <code>true</code> 再运行，加载态出现。
        第 8 章这两个表达式会接到真 state 上，成为「数据一变界面自动变」的最后一环。
      </p>

      <H2>7.6 实验 7：从迷你渲染器到真 React</H2>
      <p>
        三步走，每步对应正文小节：① 7.1 手造渲染器 → ② 7.2/7.3 JSX 与 props →
        ③ 7.4/7.5 组件化重写任务清单（综合列表、key、条件渲染）：
      </p>
      <Playground experiment={EXPERIMENT_7} />

      <H2>7.7 AI 产出精读：入口文件的四件套</H2>
      <p>
        任何 AI 生成的 React 工程都有一个长得几乎一样的入口文件。逐行读懂它，React 项目对你就不再有黑盒：
      </p>
      <CodeBlock code={AI_REACT_SAMPLE} language="jsx" filename="main.jsx" source="AI 生成 · 典型入口" />
      <Table
        head={["逐行拆解", "回溯"]}
        rows={[
          [<><code>import &lbrace; createRoot &rbrace;</code></>, "ESM 导入（第 5 章 5.2）；createRoot 对应 7.1 你手写的 mount()"],
          [<><code>getElementById("root")</code></>, "DOM 查询（第 4 章 4.1）；对应实验 5 虚拟文件树里 index.html 的挂载点"],
          [<><code>.render(&lt;App /&gt;)</code></>, "挂载：7.1 手造渲染器的工业版；6.4 的虚拟树在这里变成真实 DOM"],
          [<><code>&lt;StrictMode&gt;</code></>, "开发期检查器：双调用暴露副作用隐患（第 8 章 useEffect 时你会遇到）"],
        ]}
      />
      <Callout tone="ai" title="评审 AI 组件代码的固定顺序">
        一看 JSX 结构是否语义化（第 2 章）；二看 props 是否只读、key 是否稳定（7.3 / 7.4）；
        三看条件分支有没有空态（7.5）。三条全过，再谈业务逻辑。
      </Callout>

      <H2>7.8 自测</H2>
      <Quiz id="quiz-ch7" questions={QUIZ} />
    </>
  );
}
