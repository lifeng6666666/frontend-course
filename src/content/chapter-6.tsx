"use client";

import { Callout, H2, KVTable, StepList, Table } from "@/components/course/blocks";
import { CodeBlock } from "@/components/course/code-block";
import { Playground } from "@/components/course/playground";
import { Quiz } from "@/components/course/quiz";
import { EXPERIMENT_6 } from "@/lib/course/experiments";

/* ---------------- 跟练页：整章共用一个待办清单，三节三刀逐步重构 ---------------- */

/* 6.1 痛点现场：命令式写法（可运行） */

const IMPERATIVE_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>写法一：命令式 · 手动操作 DOM</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 560px; margin: 28px auto; padding: 0 16px; color: #1f2937; }
    li { display: flex; justify-content: space-between; align-items: center; padding: 8px 4px; border-bottom: 1px solid #eee; }
    button { cursor: pointer; }
    #add-form input { padding: 8px; width: 220px; margin-right: 8px; }
    #stats { color: #6b7280; font-size: 13px; }
  </style>
</head>
<body>
  <h2>待办（命令式）</h2>
  <form id="add-form"><input id="input" placeholder="新增待办" /><button>添加</button></form>
  <p id="stats"></p>
  <ul id="list"></ul>

  <script>
    // 注意：数组都不存在！「有几条待办」这件事，程序要去问 DOM 才知道
    function refreshStats() {
      document.getElementById("stats").textContent =
        "共 " + document.querySelectorAll("#list li").length + " 条";
    }

    document.getElementById("add-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const input = document.getElementById("input");
      if (!input.value.trim()) return;

      // 添加 = 4 步手动联动，一步都不能漏：
      const li = document.createElement("li");      // (1) 造节点（第 4 章三步曲）
      li.textContent = input.value;                 // (2) 填文字
      const del = document.createElement("button");
      del.textContent = "删除";
      del.addEventListener("click", function () {
        li.remove();                                // (3) 删除也要手动同步
        refreshStats();                             // (4) 统计也要手动同步
      });
      li.appendChild(del);
      document.getElementById("list").appendChild(li);
      input.value = "";
      refreshStats();                               // (5) 添加路径再来一遍
    });

    refreshStats();
  </script>
</body>
</html>
`;

/* 6.2 第一刀：把状态从 DOM 里请出来 */

const EXTRACT_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>重构第一刀：状态与视图分离</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 560px; margin: 28px auto; padding: 0 16px; color: #1f2937; }
    li { display: flex; justify-content: space-between; align-items: center; padding: 8px 4px; border-bottom: 1px solid #eee; }
    button { cursor: pointer; }
    #add-form input { padding: 8px; width: 220px; margin-right: 8px; }
    #stats { color: #6b7280; font-size: 13px; }
  </style>
</head>
<body>
  <h2>待办（数据驱动 · 雏形）</h2>
  <form id="add-form"><input id="input" placeholder="新增待办" /><button>添加</button></form>
  <p id="stats"></p>
  <ul id="list"></ul>

  <script>
    // ★ 唯一的数据源：状态从 DOM 搬进这个数组——它就是「真相」
    let todos = ["读完第 6 章", "做实验 6"];

    // ★ render：视图是数据的函数。只在这里读数据、写 DOM，别处一律不许碰 DOM
    function render() {
      document.getElementById("list").innerHTML = todos
        .map(function (t, i) {
          return "<li><span>" + t + '</span><button data-i="' + i + '">删除</button></li>';
        })
        .join("");
      document.getElementById("stats").textContent = "共 " + todos.length + " 条";
    }

    document.getElementById("add-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const input = document.getElementById("input");
      if (!input.value.trim()) return;
      todos = todos.concat(input.value.trim()); // 1. 只改数据（createElement 那一套全删了）
      render();                                  // 2. 重画视图
      input.value = "";
    });

    render(); // 首次进入先画一遍
  </script>
</body>
</html>
`;

/* 6.3 第二刀：事件委托 + 删除 + 空态，联动全部收口 */

const DECLARATIVE_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>重构第二刀：完整声明式</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 560px; margin: 28px auto; padding: 0 16px; color: #1f2937; }
    li { display: flex; justify-content: space-between; align-items: center; padding: 8px 4px; border-bottom: 1px solid #eee; }
    button { cursor: pointer; }
    #add-form input { padding: 8px; width: 220px; margin-right: 8px; }
    #stats { color: #6b7280; font-size: 13px; }
    .empty { color: #9ca3af; font-size: 13px; padding: 8px 4px; }
  </style>
</head>
<body>
  <h2>待办（声明式 · 完整版）</h2>
  <form id="add-form"><input id="input" placeholder="新增待办" /><button>添加</button></form>
  <p id="stats"></p>
  <ul id="list"></ul>

  <script>
    let todos = ["读完第 6 章", "做实验 6"];

    function render() {
      // 空态也是视图的一部分：数据为空时自然画出提示，不需要单独维护
      document.getElementById("list").innerHTML = todos.length === 0
        ? '<li class="empty">都做完了，喝口水</li>'
        : todos
            .map(function (t, i) {
              return "<li><span>" + t + '</span><button data-i="' + i + '">删除</button></li>';
            })
            .join("");
      document.getElementById("stats").textContent = "共 " + todos.length + " 条";
    }

    // 添加：改数据 → render（与 6.2 完全相同）
    document.getElementById("add-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const input = document.getElementById("input");
      if (!input.value.trim()) return;
      todos = todos.concat(input.value.trim());
      render();
      input.value = "";
    });

    // 删除：第 4 章的事件委托——挂在父元素 ul 上，一个监听器管住所有删除按钮
    document.getElementById("list").addEventListener("click", function (e) {
      if (e.target.tagName !== "BUTTON") return;
      const i = Number(e.target.dataset.i);
      todos = todos.filter(function (_, idx) { return idx !== i; }); // 1. 只改数据
      render();                                                       // 2. 重画视图
    });

    render();
  </script>
</body>
</html>
`;

/* 6.4 虚拟 DOM 直觉 */

const VDOM_SAMPLE = `// 声明式「整棵重画」的代价：列表 1000 项，改 1 项也要重建 1000 个 DOM 节点
// 虚拟 DOM 的思路：先在内存里「画」两棵轻量树，diff 出差异，再最小化更新真实 DOM
//
//   state →  新虚拟树（纯对象，极便宜）
//             ↓ diff
//          旧虚拟树
//             ↓ 补丁（只有真正变化的节点）
//          真实 DOM（昂贵，操作越少越好）
//
// 你在第 7 章实验①手造的迷你渲染器，就是这条链路的「整棵重画」版本；
// React 的 react-dom 就是把 diff 补丁这一步补全的工业实现。`;

/* 6.7 AI 产出精读 */

const AI_VANILLA = `// 同一个需求，让两种工具分别生成——差异一眼可见：

/* AI + 原生 JS：40 行，5 处手动同步 */
function toggleDone(id) {
  const li = document.querySelector('[data-id="' + id + '"]');
  li.classList.toggle("done");
  const idx = tasks.findIndex((t) => t.id === id);
  tasks[idx].done = !tasks[idx].done;      // 状态与 DOM 两处各改一次
  updateCount();                            // 手动补一刀
}

/* AI + React：8 行，0 处手动同步 */
function toggleDone(id) {
  setTasks((prev) =>
    prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
  );                                        // 数据变 → React 自动重渲染
}`;

const QUIZ = [
  {
    question: "6.1 节的动手试里，注释掉删除路径的 refreshStats() 后发生了什么？",
    options: [
      "程序报错崩溃",
      "待办被删了，但「共 N 条」的计数停在旧值——状态与界面悄悄脱节",
      "删除按钮失效",
      "什么都没发生",
    ],
    answerIndex: 1,
    explanation:
      "这正是命令式的结构性风险：每一步联动都靠人肉维护，漏一刀就是难查的脏数据 bug。6.2 的重构把它根治——统计也在 render 里，改数据必重画。",
  },
  {
    question: "「视图是数据的函数」这句话意味着？",
    options: [
      "视图可以脱离数据存在",
      "同样的数据必然渲染出同样的视图；更新界面的唯一途径是更新数据",
      "数据必须存在数据库里",
      "视图只能用函数组件写",
    ],
    answerIndex: 1,
    explanation:
      "这就是声明式的定义。它把「界面如何变化」从业务代码里剥离出来，交给 render（或框架）统一处理——你只描述「应该长什么样」。",
  },
  {
    question: "虚拟 DOM 的价值在于？",
    options: [
      "让页面渲染更快",
      "把「昂贵的真实 DOM 操作」最小化：先 diff 出变化，再精准更新",
      "替代了 JavaScript",
      "让代码更短",
    ],
    answerIndex: 1,
    explanation:
      "虚拟树是普通 JS 对象，创建与比较都便宜；真实 DOM 操作昂贵。diff + 最小补丁让「声明式的写法」不必付出「全量重画」的代价。",
  },
  {
    question: "什么时候可以完全不用框架？",
    options: [
      "永远不用，框架都是花架子",
      "页面状态少、交互简单（如静态官网、单页介绍页）时，原生三件套更轻更快",
      "只有大型公司才用框架",
      "框架只适合移动端",
    ],
    answerIndex: 1,
    explanation:
      "框架解决的是「状态管理与视图同步」的复杂度。状态少、交互少的页面，引入框架反而是负担。技术选型跟随复杂度，这是第 6 章最重要的判断力。",
  },
  {
    question: "实验③完整版里，删除功能用了第 4 章的哪一招？",
    options: [
      "innerHTML 直接替换整个列表",
      "事件委托：监听器挂在父元素 ul 上，配合 e.target 与 data-i 定位要删的项",
      "每个删除按钮单独绑定一个监听器",
      "localStorage 事件",
    ],
    answerIndex: 1,
    explanation:
      "第 4 章 4.4 节的事件委托在这里复用：一个监听器管住所有删除按钮，新增的项也自动被覆盖。声明式重构没有推翻旧知识，而是把它们安放进新结构。",
  },
];

export function Chapter6() {
  return (
    <>
      <p>
        第一篇你用原生三件套完成了整个作品集——状态少，手写毫无压力。
        但一旦应用有了「多条数据、多处联动、多种界面状态」，命令式写法就会开始漏水。
        这一章不引入任何新框架，<strong>只做一件事：把同一个待办清单，从命令式一步步重构成声明式</strong>。
        每一刀都看得见代码变化，重构完你会发现 React 的思想你已经用过一遍了。学完你将能够：
      </p>
      <StepList
        items={[
          <>6.1 在可运行示例里亲手制造命令式的「脏数据 bug」；</>,
          <>6.2 第一刀：把状态从 DOM 里请出来，建立「数据 → render()」主循环；</>,
          <>6.3 第二刀：用第 4 章的事件委托补齐删除与空态，联动全部收口；</>,
          <>6.4 说清全量重画的代价与虚拟 DOM 的 diff 直觉；</>,
          <>6.5 用「组件」的眼光拆分界面（第 7 章做成真的）；</>,
          <><strong>实验 6：三步分别实操 6.1 / 6.2 / 6.3，并排对比两份代码</strong>。</>,
        ]}
      />
      <Callout tone="info" title="本章怎么跟练">
        6.1 会给你跟练页。正文每重构一步，都可以粘进 6.6 节实验的编辑器（全选覆盖后点「运行」）亲眼看效果，
        改坏了点「重置本步」。三节的重构是连续的：6.2 在 6.1 基础上删代码，6.3 在 6.2 基础上加代码——
        每一步都标注了它动的是上一节的哪一段。
      </Callout>

      <H2>6.1 痛点现场：命令式写法（可运行）</H2>
      <p>
        回顾第 4 章的任务清单：加一条待办，你要手动完成「造节点 → 填文字 → 更新统计 → 处理删除路径」一串联动。
        下面是跟练页——一个功能完全正常的命令式待办清单，每处手动同步都编了号：
      </p>
      <CodeBlock code={IMPERATIVE_HTML} language="html" filename="imperative.html" />
      <p>
        动手试：粘进实验编辑器运行，添加几条、删几条，功能正常。<strong>然后制造一次事故</strong>：
        找到删除监听器里的 <code>refreshStats()</code>（编号 4），在它前面加双斜线注释掉，再删一条——
        待办少了一条，计数却停在旧值。没有报错、没有警告，界面与数据悄悄脱节。
        这不是你代码写得差，而是<strong>结构性问题</strong>：状态散落在 DOM 里（有几条要去问 <code>#list</code>），
        每个操作都要亲自补齐所有联动步骤，漏一步就是难查的脏数据 bug。
      </p>
      <KVTable
        head={["痛点", "表现", "后果"]}
        rows={[
          { k: "状态散落", v: "6.1 里连数组都没有，唯一「真相」藏在 DOM 节点的有无里", v2: "想知道几条待办，只能重新查 DOM" },
          { k: "手动同步", v: "添加 5 步、删除 2 步，全是编号清单", v2: "漏一步（动手试已验证）就是脏数据 bug" },
          { k: "复用困难", v: "造节点、绑事件的胶水代码与业务意图缠在一起", v2: "换个页面只能复制粘贴" },
        ]}
      />

      <H2>6.2 第一刀：把状态从 DOM 里请出来</H2>
      <p>
        重构思路不是加功能，而是<strong>换地基</strong>：先立一个唯一的、可信的数据源，再立一个「数据 → 视图」的渲染函数。
        在 6.1 的页面上动手，<strong>删掉</strong>createElement 三步曲那一整段，<strong>换成</strong>下面两块：
      </p>
      <CodeBlock code={EXTRACT_HTML} language="html" filename="extract-state.html" />
      <p>
        注意两个 ★ 处：<code>let todos = [...]</code> 取代了「问 DOM 才知道有几条」；
        <code>render()</code> 是唯一允许碰 DOM 的地方。添加事件处理从 5 步缩成 2 步——
        <strong>改数据，然后重画</strong>。动手试：粘入运行（覆盖 6.1 的版本），添加几条——功能不变，
        但再看代码：手动同步的编号清单消失了，业务代码里再没有一行「怎么更新界面」。
      </p>
      <Callout tone="info" title="这就是声明式的雏形">
        「视图是数据的函数」：<code>render()</code> 读 <code>todos</code>，画出 <code>#list</code> 与 <code>#stats</code>。
        数据变 → 重新调 render → 界面跟上。React、Vue、SwiftUI、Flutter 共享的正是这个思想——
        你刚刚在 60 行原生 JS 里摸到了它。
      </Callout>

      <H2>6.3 第二刀：事件委托补齐删除，联动全部收口</H2>
      <p>
        6.2 只保留了添加。现在加删除——直接复用<strong>第 4 章 4.4 节的事件委托</strong>（一个监听器管住所有按钮），
        顺手把空态也交给 render。改动只有两处：
      </p>
      <CodeBlock code={DECLARATIVE_HTML} language="html" filename="declarative.html" />
      <p>
        动手试：粘入运行，删到 0 条——空态提示自动出现，因为「界面长什么样」完全由数据决定。
        回头数一数：<strong>添加 2 步、删除 2 步、空态 0 步</strong>，所有联动都收口在 render 里，
        6.1 的「漏一刀」事故在这套结构下不可能发生。第 8 章把这个结构搬进 React 的 useState + 自动重渲染，
        连 <code>render()</code> 的调用都省了。
      </p>

      <H2>6.4 全量重画的代价：虚拟 DOM 的直觉</H2>
      <p>
        声明式有个隐藏代价：既然「数据变 → 重画」，那列表 1000 项时改 1 项也要重建 1000 个 DOM 节点吗？
        真实 DOM 操作昂贵（可能触发重排重绘）。<strong>虚拟 DOM</strong> 是两全方案——每次先在内存里用纯对象
        「画」一棵轻量树，与上一棵对比（diff），得出最小补丁集，再精准更新真实 DOM：
      </p>
      <CodeBlock code={VDOM_SAMPLE} language="text" filename="vdom-flow.txt" />
      <Callout tone="info" title="造轮子预告">
        第 7 章实验①你会亲手写一个 30 行的「整棵重画」迷你渲染器——把 h / render / mount 三个函数握在手里之后，
        React 的 <code>createElement</code> 与 <code>createRoot</code> 只是同一思想的工业版。
      </Callout>

      <H2>6.5 组件化：把界面拆成可复用的零件</H2>
      <p>
        框架的第二个礼物是<strong>组件</strong>：把界面按职责拆成独立单元——导航栏一个组件、卡片一个组件、
        列表项一个组件。每个组件「数据进（props）→ 界面出」，可组合、可复用、可单独修改。
        第 2 章语义化标签给内容分区，组件给<strong>代码</strong>分区——思想一脉相承。
      </p>
      <p>
        把 6.3 的页面按这个思路拆：<code>&lt;App&gt;</code> 管理「任务列表」这份数据，
        <code>&lt;AddForm&gt;</code> 收集输入，<code>&lt;TaskList&gt;</code> 和 <code>&lt;TaskItem&gt;</code>
        逐条展示。拆分本身现在还只是纸面练习——第 7 章实验③会把它做成真的。
      </p>

      <H2>6.6 实验 6：三步重构，逐节实操</H2>
      <p>
        三个步骤对应正文三节：① 6.1 命令式现场（含「漏一刀」演练）→ ② 6.2 状态与视图分离 →
        ③ 6.3 完整声明式。跑完后把步骤①与步骤③的代码并排放，数一数「手动同步」的行数：
      </p>
      <Playground experiment={EXPERIMENT_6} />
      <p>
        建议再做一个动作：在步骤③基础上给两种写法同时加「清空全部」按钮，感受哪种改法更让人安心——
        这是你理解框架价值最直观的一分钟。
      </p>

      <H2>6.7 AI 产出精读：同需求、不同框架的产出对比</H2>
      <p>
        分别用「原生 JS」和「React」生成同一个功能，AI 的产出会呈现两种典型形状。能一眼看出形状差异，
        是评估 AI 前端产出的基本功：
      </p>
      <CodeBlock code={AI_VANILLA} language="javascript" filename="contrast.js" source="同一需求 · 两种生成" />
      <Table
        head={["观察点", "原生 JS 产出", "React 产出"]}
        rows={[
          ["状态在哪", "数组和 DOM 各一份", "唯一来源：useState 里的 tasks"],
          ["同步步骤", "5 处手动调用", "0 处（自动重渲染）"],
          ["出 bug 的位置", "同步链路任何一环", "数据更新逻辑（不可变操作）"],
          ["评审重点", "同步清单是否齐全", "是否遵守不可变更新、key 是否正确"],
        ]}
      />
      <Callout tone="ai" title="提问模板">
        让 AI 做技术选型对比时，给它固定模板：「同一需求分别用 A 和 B 实现，输出两份代码并标注各自的
        状态存放位置与同步步骤数量」。对比会逼出最诚实的结论。
      </Callout>

      <H2>6.8 自测</H2>
      <Quiz id="quiz-ch6" questions={QUIZ} />
    </>
  );
}
