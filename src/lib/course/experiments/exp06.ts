import type { Experiment } from "./types";

// 步骤① 对应正文 6.1：命令式痛点现场（含「漏一刀」事故演练）
const IMPERATIVE = `<!DOCTYPE html>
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
    // 状态藏在 DOM 里：有几条、分别是什么，要问 ul 才知道
    function refreshStats() {
      document.getElementById("stats").textContent =
        "共 " + document.querySelectorAll("#list li").length + " 条";
    }

    document.getElementById("add-form").addEventListener("submit", function (e) {
      e.preventDefault();
      const input = document.getElementById("input");
      if (!input.value.trim()) return;

      // 手动创建节点 → 设置内容 → 挂删除按钮 → 插入 DOM → 更新统计
      const li = document.createElement("li");
      li.textContent = input.value;
      const del = document.createElement("button");
      del.textContent = "删除";
      del.addEventListener("click", function () {
        li.remove();      // 删除也要手动同步
        // TODO（事故演练）：把这行 refreshStats() 注释掉再运行，然后删一条——
        //        计数停在旧值：没有报错的脏数据 bug
        refreshStats();
      });
      li.appendChild(del);
      document.getElementById("list").appendChild(li);
      input.value = "";
      refreshStats();     // 添加也要手动同步
    });

    refreshStats();
  </script>
</body>
</html>
`;

// 步骤② 对应正文 6.2：把状态从 DOM 里请出来，建立「数据 → render()」主循环
const EXTRACT = `<!DOCTYPE html>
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
    // 唯一的数据源：视图是数据的函数 —— state 一变，重新 render 就对了
    let todos = ["读完第 6 章", "做实验 6"];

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
      todos = todos.concat(input.value.trim()); // 1. 改数据
      render();                                  // 2. 重画视图
      input.value = "";
    });

    render();
  </script>
</body>
</html>
`;

// 步骤③ 对应正文 6.3：事件委托补齐删除 + 空态，联动全部收口
const DECLARATIVE = `<!DOCTYPE html>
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
      // 空态也是视图的一部分：数据为空时自然画出提示
      document.getElementById("list").innerHTML = todos.length === 0
        ? '<li class="empty">都做完了，喝口水</li>'
        : todos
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
      todos = todos.concat(input.value.trim()); // 1. 改数据
      render();                                  // 2. 重画视图
      input.value = "";
    });

    // 删除：第 4 章的事件委托——挂在父元素 ul 上，一个监听器管住所有按钮
    document.getElementById("list").addEventListener("click", function (e) {
      if (e.target.tagName !== "BUTTON") return;
      const i = Number(e.target.dataset.i);
      todos = todos.filter(function (_, idx) { return idx !== i; }); // 1. 改数据
      render();                                                       // 2. 重画视图
    });

    render();
  </script>
</body>
</html>
`;

export const EXPERIMENT_6: Experiment = {
  id: "exp6",
  badge: "真实浏览器渲染",
  title: "实验 6 · 同一个需求，三种形态：逐步重构",
  intro:
    "同一个「待办清单」，跟着正文逐步重构：① 命令式现场（6.1，含事故演练）→ ② 状态与视图分离（6.2）→ ③ 完整声明式（6.3）。每一步都是上一步的增量改造，跑完把①和③并排对比。",
  tasks: [
    "步骤①（6.1）：添加 3 条、删 1 条——功能正常。然后按 TODO 做事故演练：注释掉删除路径的 refreshStats()，再删一条，观察没有报错的脏数据 bug",
    "步骤②（6.2）：同样玩一遍添加。找不同：createElement 三步曲没了，「有几条待办」现在存在哪个变量里？手动同步还剩几处？",
    "步骤③（6.3）：删到 0 条看空态提示。删除用的是第 4 章的哪一招？（事件委托）所有联动收口在哪个函数里？",
    "对比：把①③两份代码并排，数一数「手动同步 DOM」的行数——这是理解框架价值最直观的一分钟",
    "思考：声明式每次都 innerHTML 全量重画，会有什么代价？（答案在正文 6.4 的虚拟 DOM）",
  ],
  steps: [
    {
      id: "step1",
      label: "① 命令式：手动操作 DOM",
      brief:
        "预期效果：添加、删除都正常（正文 6.1）。然后做 TODO 事故演练：注释掉删除路径的 refreshStats() 再删一条——计数停在旧值，无报错的脏数据 bug 亲手复现。漏一刀就是这类 bug 的来源。",
      code: IMPERATIVE,
    },
    {
      id: "step2",
      label: "② 重构第一刀：状态与视图分离",
      brief:
        "预期效果：功能与①相同，但代码换了地基（正文 6.2）——状态搬进 todos 数组，render() 成为唯一碰 DOM 的地方，添加从 5 步缩成「改数据 → render()」两步。",
      code: EXTRACT,
    },
    {
      id: "step3",
      label: "③ 重构第二刀：委托删除 + 空态",
      brief:
        "预期效果：删除用第 4 章的事件委托（正文 6.3），删到 0 条出现空态提示。所有界面联动全部收口在 render() 里，「漏一刀」事故在这套结构下不可能发生。",
      code: DECLARATIVE,
    },
  ],
  files: [
    { name: "imperative.html", content: IMPERATIVE },
    { name: "extract-state.html", content: EXTRACT },
    { name: "declarative.html", content: DECLARATIVE },
  ],
  readme: "第 6 章三步重构的完整代码，双击即可打开。三者是递进关系：②③ 是对 ① 的两次改造。",
  console: true,
};
