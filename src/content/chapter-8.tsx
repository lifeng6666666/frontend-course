"use client";

import { BuildBadge, Callout, H2, KVTable, StepList, Table } from "@/components/course/blocks";
import { CodeBlock } from "@/components/course/code-block";
import { Playground } from "@/components/course/playground";
import { Quiz } from "@/components/course/quiz";
import { EXPERIMENT_8 } from "@/lib/course/experiments";

/* ---------------- 8.1 useState 第一课（React 跟练页 v1） ---------------- */

const USESTATE_FIRST = `import React, { useState } from "react";
import { createRoot } from "react-dom/client";

function App() {
  // useState 返回一对：[当前值, 修改函数]。初始值 0 只在首次渲染时生效
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>点击了 {count} 次</p>
      <button onClick={() => setCount(count + 1)}>直接更新 +1</button>
      <button onClick={() => setCount((prev) => prev + 1)}>函数式更新 +1</button>
      {/* 试试：把 setCount(count + 1) 改成 count++——界面纹丝不动 */}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);

/*
  两条铁律：
  1. 改数据必须走 setCount（直接改变量不会触发重渲染）
  2. 依赖旧值时用「函数式更新」setX((prev) => ...) 最稳——连点三次也不会丢状态
*/`;

/* ---------------- 8.2 不可变更新：任务清单三件套（v2） ---------------- */

const IMMUTABLE_SAMPLE = `import React, { useState } from "react";
import { createRoot } from "react-dom/client";

function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: "学会 useState", done: false },
  ]);
  const [text, setText] = useState("");

  function addTodo() {
    if (!text.trim()) return;
    // 加：concat 生成【新数组】——永远不 push 旧数组
    setTodos(todos.concat({ id: Date.now(), text: text, done: false }));
    setText("");
  }

  function toggleTodo(id) {
    // 改：map + 展开运算符——生成新对象、新数组
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function removeTodo(id) {
    // 删：filter——同样是新数组
    setTodos(todos.filter((t) => t.id !== id));
  }

  return (
    <div>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="回车添加" />
      <ul>
        {todos.map((t) => (
          <li key={t.id} onClick={() => toggleTodo(t.id)}>
            <span style={t.done ? { textDecoration: "line-through", color: "#9ca3af" } : null}>
              {t.done ? "☑ " : "☐ "}{t.text}
            </span>
            <button onClick={(e) => { e.stopPropagation(); removeTodo(t.id); }}>删除</button>
          </li>
        ))}
      </ul>
      <p>已完成 {todos.filter((t) => t.done).length} / {todos.length}</p>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);`;

/* ---------------- 8.3 useEffect 与 localStorage 持久化（v3） ---------------- */

const USEEFFECT_SAMPLE = `import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

function App() {
  const [todos, setTodos] = useState(() => {
    // ★ 持久化第一步：挂载时把上次存的读出来（初始化函数只执行一次）
    try {
      return JSON.parse(localStorage.getItem("todos")) || [];
    } catch {
      return [];
    }
  });

  // ★ 持久化第二步：副作用——把 todos 同步到 localStorage
  // 依赖数组 [todos] 的含义：「只有 todos 变了，这个副作用才重新执行」
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
    console.log("已保存", todos.length, "条");
  }, [todos]);

  function addTodo() {
    setTodos(todos.concat({ id: Date.now(), text: "任务 " + (todos.length + 1), done: false }));
  }

  return (
    <div>
      <h2>任务清单 · localStorage 持久化</h2>
      <button onClick={addTodo}>加一条任务</button>
      <ul>{todos.map((t) => <li key={t.id}>{t.text}</li>)}</ul>
      <p>点几次按钮，然后点预览窗格右上角「运行」刷新整个沙箱——任务还在。</p>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);`;

/* ---------------- 8.4 先手造：hash 路由（HTML 跟练页） ---------------- */

const HASH_ROUTER_EXPLAIN = `// 30 行 hash 路由的核心三步（8.4 节 HTML 跟练页，实验③可运行）
const routes = {
  "/": () => '<div class="page"><h2>首页</h2></div>',
  "/tasks": () => '<div class="page"><h2>任务页</h2></div>',
};

function render() {
  const path = (location.hash.slice(1) || "/").split("?")[0]; // ① 读：#/tasks → /tasks
  const html = routes[path] ? routes[path]() : "<div>404</div>"; // ② 查：路由表查不到就 404
  document.getElementById("view").innerHTML = html;           // ③ 换：整页内容替换
}

window.addEventListener("hashchange", render); // hash 一变 → 重渲染；页面从不刷新`;

/* ---------------- 8.5 React Router 映射（v4） ---------------- */

const ROUTER_MAP = `// 把手写路由「翻译」成 React Router：
<HashRouter>                                    // 事件监听 + 状态管理，全被组件化
  <nav>
    <NavLink to="/tasks">任务页</NavLink>        // 自动带 active 高亮，替代手写 toggle
  </nav>
  <Routes>                                       // routes 表 → 声明式配置
    <Route path="/" element={<Home />} />
    <Route path="/tasks" element={<Tasks />} />
    <Route path="*" element={<Navigate to="/" replace />} />  // 404 兜底 → 重定向
  </Routes>
</HashRouter>`;

/* ---------------- 8.7 AI 产出精读 ---------------- */

const AI_EFFECT_BUG = `// AI 生成代码里的经典隐患：useEffect 死循环
function Bad() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch("/api/items")
      .then((r) => r.json())
      .then((d) => setItems(d.data));   // setItems 触发重渲染 → effect 重跑 → 再 fetch …
  });                                   // ← 忘了依赖数组！每次渲染后都执行
  return <List items={items} />;
}

// 正确版本：空数组 = 只在挂载后执行一次
function Good() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    fetch("/api/items")
      .then((r) => r.json())
      .then((d) => setItems(d.data));
  }, []);
  return <List items={items} />;
}`;

const QUIZ = [
  {
    question: "为什么 React 强调「不可变更新」？",
    options: [
      "为了代码好看",
      "React 靠「数据引用是否变化」判断要不要重渲染；直接改旧数组引用没变，会被当成「没变」",
      "JavaScript 的限制",
      "为了省内存",
    ],
    answerIndex: 1,
    explanation:
      "setTodos(todos) 传的是同一个引用，React 认为数据没变就不重渲染。concat/map/filter/展开运算符都在生成新引用——这是 Hooks 时代的核心纪律。",
  },
  {
    question: "useEffect 的依赖数组 [todos] 表示？",
    options: [
      "effect 只能访问 todos",
      "只有 todos 变化后，这个 effect 才重新执行",
      "todos 必须是不可变的",
      "todos 是全局状态",
    ],
    answerIndex: 1,
    explanation:
      "依赖数组是 effect 的触发条件。空数组 [] = 只在挂载后跑一次；不写 = 每次渲染后都跑（慎用，容易死循环）。",
  },
  {
    question: "手写 hash 路由的三步是？",
    options: [
      "建表 → 监听 hashchange → 读 hash、查表、换内容",
      "刷新页面 → 读 URL → 重载 JS",
      "用 Cookie 存路径 → 重定向",
      "只能用第三方库实现",
    ],
    answerIndex: 0,
    explanation:
      "读（location.hash）→ 查（路由表）→ 换（更新视图）。React Router 的 HashRouter 把这三步组件化，你手写过之后它就是「熟悉的陌生人」。",
  },
  {
    question: "useEffect 返回一个函数，这个函数什么时候被调用？",
    options: [
      "永远不被调用",
      "组件卸载前，或下一次 effect 重新执行前（清理时机）",
      "每次渲染后立即调用",
      "组件报错时",
    ],
    answerIndex: 1,
    explanation:
      "返回的函数是「清理函数」，负责收尾：清定时器、退订阅、abort 请求。漏写清理是内存泄漏与重复请求的主要来源。",
  },
  {
    question: "AI 生成的 useEffect 代码没有写依赖数组（如 8.7 节示例），会发生什么？",
    options: [
      "编译报错",
      "每次渲染后都执行一次 effect：fetch → setState → 重渲染 → 再 fetch，形成请求风暴",
      "只在挂载时执行一次",
      "React 自动补上依赖",
    ],
    answerIndex: 1,
    explanation:
      "不写依赖数组 = 每次渲染后都跑。带 setState 的 effect 会形成「渲染→请求→渲染」死循环。评审 AI 产出时，先看每个 useEffect 的依赖数组。",
  },
];

export function Chapter8() {
  return (
    <>
      <p>
        第 7 章的组件是「静态的」：props 进、界面出，但数据从不变化。这一章给组件装上记忆与手脚——
        <strong>state（会变的数据）与 effect（渲染之外的副作用）</strong>，再把 6.3 节重构出的任务清单
        升级成真正持久化、能多页跳转的应用。跟练页连续生长四次，每节都建立在前一节的代码上。学完你将能够：
      </p>
      <StepList
        items={[
          <>8.1 用 useState 让组件「记住」变化，写出函数式更新；</>,
          <>8.2 用不可变三件套（concat / map / filter）完成任务增删改；</>,
          <>8.3 用 useEffect 处理副作用，写对依赖数组，实现 localStorage 持久化；</>,
          <><strong>8.4 手造 30 行 hash 路由</strong>（造轮子 ②），理解 SPA「地址变、页面不刷新」；</>,
          <>8.5 把手写路由映射到 React Router 的组件化用法；</>,
          <><strong>实验 8：四步分别实操 8.1+8.2 / 8.3 / 8.4 / 8.5</strong>。</>,
        ]}
      />
      <Callout tone="info" title="本章怎么跟练">
        8.1 起 React 跟练页连续生长：v1 计数器 → v2 任务清单 → v3 持久化 → v4 多页路由，
        每节粘进实验 8 对应步骤（全选覆盖后点「运行」）。8.4 是一份独立的 HTML 跟练页（对应实验步骤③）。
        改坏了点「重置本步」。
      </Callout>

      <H2>8.1 useState：组件的记忆</H2>
      <p>
        第 7 章的 Counter 里「点击了 0 次」永远停在 0——普通变量变了 React 也不知道。
        <code>useState</code> 给组件一块「可变记忆」：<code>const [x, setX] = useState(初始值)</code>。
        在实验 8 步骤①的编辑器里先跑这个最小版：
      </p>
      <CodeBlock code={USESTATE_FIRST} language="jsx" filename="use-state-first.jsx" />
      <p>
        动手试：两个按钮各点几下——功能一样，实现思路不同。再按注释里的提示把
        <code>setCount(count + 1)</code> 改成 <code>count++</code> 运行——界面纹丝不动：
        这就是铁律 1 的现场。<strong>函数式更新</strong>在连续点击时最稳，第 9 章项目里会反复用到。
      </p>

      <H2>8.2 不可变更新：任务清单三件套</H2>
      <p>
        计数器是数字，任务是数组——数组的「改」有一套纪律：<strong>生成新数据，而不是修改旧数据</strong>。
        在 8.1 的跟练页上把计数器换成任务清单（增删改三件套）：
      </p>
      <CodeBlock code={IMMUTABLE_SAMPLE} language="jsx" filename="immutable.jsx" />
      <Callout tone="warn" title="为什么不能直接改？">
        React 通过「新旧数据是否是同一个引用」判断要不要重渲染。<code>todos.push(...)</code> 修改的还是原数组，
        引用没变，React 就认为「没变」——界面纹丝不动，而数据其实已经变了。这类「界面与数据不同步」的 bug
        最难排查（6.1 节的漏一刀是它的命令式版本），从源头杜绝：永远 concat / map / filter / 展开运算符。
      </Callout>
      <p>
        动手试：粘入运行（覆盖步骤①），添加、勾选、删除各试一遍。留意删除按钮上的
        <code>e.stopPropagation()</code>——第 4 章学过：阻止事件继续冒泡，否则点删除会同时触发勾选。
      </p>

      <H2>8.3 useEffect：渲染之外的事与持久化</H2>
      <p>
        渲染必须「纯粹」——同样的 props/state 必须渲染出同样的结果。定时器、网络请求、localStorage
        这些「副作用」统一交给 <code>useEffect</code>。用它给 8.2 的清单补上持久化：
      </p>
      <CodeBlock code={USEEFFECT_SAMPLE} language="jsx" filename="use-effect.jsx" />
      <KVTable
        head={["依赖数组写法", "执行时机", "典型用途"]}
        rows={[
          { k: "（不写）", v: "每次渲染后", v2: "几乎不用——容易死循环（8.7 节事故现场）" },
          { k: "[]", v: "首次渲染后执行一次", v2: "初始化：拉一次数据、挂事件" },
          { k: "[todos]", v: "todos 变化后", v2: "同步 localStorage、发送统计（本节用法）" },
          { k: "返回清理函数", v: "卸载前 / 依赖变化前", v2: "清定时器、退订阅、abort 请求" },
        ]}
      />
      <p>
        动手试：粘入运行（覆盖步骤②编辑器），点几次「加一条任务」，控制台每次保存都会打印；
        然后点预览窗格右上角「运行」刷新沙箱——任务还在，持久化生效。
        <code>useState(() =&gt; ...)</code> 的初始化函数只在首次渲染执行一次，正好用来读旧数据。
      </p>

      <H2>8.4 先手造：30 行 hash 路由</H2>
      <p>
        <BuildBadge>造轮子 ②</BuildBadge>
        任务应用应该有多个页面。多页应用的本质只有三步：读地址、查表、换内容。第 2 章的锚点
        <code>#about</code> 之所以能跳，是因为浏览器原生监听 hash 变化——SPA 路由就是把这个机制用出了新意。
        这是本章第二份跟练页（单文件 HTML，对应实验步骤③）：
      </p>
      <CodeBlock code={HASH_ROUTER_EXPLAIN} language="javascript" filename="hash-router.js" />
      <Callout tone="info" title="为什么用 hash 而不是真路径">
        hash（#/tasks）变化不会向服务器发请求，单文件部署即可运行，天然适合本课程的实验沙箱与静态托管。
        真实项目常用 History 路由（路径无 #），但需要服务器配合「所有路径都返回 index.html」——落地实验三会见到。
      </Callout>
      <p>
        动手试：到实验 8 步骤③运行，点导航切换三个页面，盯住地址栏的 <code>#</code> 与页面的无刷新变化；
        再把地址改成 <code>#/none</code>——404 分支出现。
      </p>

      <H2>8.5 React Router：手写路由的工业版</H2>
      <p>你在 8.4 手写的每一样东西，React Router 都给了组件化对应物（跟练页 v4，对应实验步骤④）：</p>
      <CodeBlock code={ROUTER_MAP} language="jsx" filename="router.jsx" />
      <Table
        head={["手写路由", "React Router", "增强"]}
        rows={[
          [<><code>routes = {"{…}"}</code> 路由表</>, <><code>&lt;Routes&gt;&lt;Route /&gt;</code></>, "声明式、支持嵌套路由与动态参数 :id"],
          [<><code>hashchange</code> 监听</>, <><code>&lt;HashRouter&gt;</code></>, "状态与渲染联动，自动重渲染"],
          [<><code>&lt;a href="#/x"&gt;</code></>, <><code>&lt;Link to="/x"&gt;</code></>, "拦截点击做客户端跳转，不整页刷新"],
          [<>手写 active 高亮</>, <><code>&lt;NavLink&gt;</code></>, "自动 active 类名与 aria-current"],
          [<>404 分支</>, <><code>&lt;Route path="*"&gt;</code></>, "可重定向、可渲染 Not Found 页"],
        ]}
      />

      <H2>8.6 实验 8：四步连成完整应用</H2>
      <p>
        四个步骤对应正文小节：① 8.1/8.2 useState 与不可变三件套 → ② 8.3 useEffect 持久化 →
        ③ 8.4 手写 hash 路由 → ④ 8.5 React Router。四步跑完，「第 6 章的待办清单」就长成了
        一个有记忆、能存档、会换页的应用：
      </p>
      <Playground experiment={EXPERIMENT_8} />

      <H2>8.7 AI 产出精读：useEffect 是 AI 代码的高发事故区</H2>
      <p>
        评审 AI 生成的 React 代码，<strong>每个 useEffect 的依赖数组都要重点检查</strong>。
        最典型的事故：带请求的 effect 忘写依赖数组，形成「渲染 → 请求 → setState → 再渲染」死循环：
      </p>
      <CodeBlock code={AI_EFFECT_BUG} language="jsx" filename="effect-bug.js" source="AI 生成 · 典型隐患" />
      <Callout tone="ai" title="追问模板">
        拿到 AI 生成的 effect 代码，三连问：「这个 effect 的触发条件是什么？」「重复执行会发什么？」「清理函数在哪？」
        ——第三问经常暴露定时器与请求未清理的问题。
      </Callout>

      <H2>8.8 自测</H2>
      <Quiz id="quiz-ch8" questions={QUIZ} />
    </>
  );
}
