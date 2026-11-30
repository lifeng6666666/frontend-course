import type { Experiment } from "./types";

// 步骤① 对应正文 7.1：手造迷你渲染器（h → render → mount 闭环）
const MINI_RENDERER = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>手造迷你渲染器：先看看 React 在做什么</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 560px; margin: 28px auto; padding: 0 16px; color: #1f2937; }
    button { cursor: pointer; padding: 6px 14px; }
    code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 13px; }
  </style>
</head>
<body>
  <h2>30 行迷你渲染器</h2>
  <p>下面没有 React——渲染器是我们自己写的。点按钮试试。</p>
  <div id="root"></div>

  <script>
    // 1) h()：制造「虚拟节点」——一个描述界面的普通 JS 对象
    //    相当于 React.createElement
    function h(tag, props, ...children) {
      return { tag: tag, props: props || {}, children: children };
    }

    // 2) render()：把虚拟节点变成真实 DOM
    function render(vnode) {
      if (typeof vnode === "string") return document.createTextNode(vnode);
      const el = document.createElement(vnode.tag);
      for (const key in vnode.props) {
        if (key.slice(0, 2) === "on") {
          el.addEventListener(key.slice(2).toLowerCase(), vnode.props[key]);
        } else {
          el.setAttribute(key, vnode.props[key]);
        }
      }
      vnode.children.forEach(function (child) { el.appendChild(render(child)); });
      return el;
    }

    // 3) mount()：挂载——用「整棵重画」更新容器
    function mount(vnode, container) {
      container.replaceChildren(render(vnode));
    }

    // ---------- 用它写一个「组件」：数据 + 视图描述 ----------
    let count = 0; // state

    function App() {
      return h("div", null,
        h("p", null, "点击了 " + count + " 次"),
        h("button", { onClick: function () { count++; mount(App(), document.getElementById("root")); } }, "+1")
      );
    }

    mount(App(), document.getElementById("root"));
    // 点击按钮 → count 变化 → App() 描述新界面 → mount() 整棵重画
  </script>
</body>
</html>
`;

// 步骤② 对应正文 7.2（第一行 JSX）+ 7.3（props 与复用）：7.3 结束态
const STEP2_BODY = `import React from "react";
import { createRoot } from "react-dom/client";

// 7.2：组件 = 返回 JSX 的函数；JSX 编译后就是 7.1 里 h() 的语法糖版
// 7.3：props 让组件可配置——同一组件传不同 props 得到不同「配置」

function TaskCard({ title, desc, tag, done }) {
  return (
    <article style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: 12, marginBottom: 8 }}>
      <h3 style={{ margin: "0 0 4px" }}>
        {done ? "☑ " : "☐ "}
        {title}
      </h3>
      <p style={{ color: "#6b7280", fontSize: 14, margin: 0 }}>{desc}</p>
      <span style={{ fontSize: 12, color: "#059669" }}>{tag}</span>
    </article>
  );
}

function App() {
  return (
    <div style={{ maxWidth: 420, margin: "24px auto" }}>
      <h2>任务卡片 · props 复用</h2>
      <TaskCard title="实验 1" desc="我的第一个网页" tag="HTML" done={true} />
      <TaskCard title="实验 4" desc="接口与动态数据" tag="JavaScript" done={true} />
      {/* TODO：再复制一行 TaskCard，把 title / desc / tag / done 换成你自己的实验——
          组件复用就是「传不同的 props」 */}
      <TaskCard title="本章实验" desc="组件化重写任务清单" tag="React" done={false} />
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);

/*
  对照实验①：h("div", ...) → <div>…</div>；mount() → createRoot().render()
  onClick / 事件监听、虚拟节点、整棵挂载——全部一一对应。
*/`;

// 步骤③ 对应正文 7.4（列表与 key）+ 7.5（条件渲染）：综合任务清单
const STEP3_BODY = `import React, { useState } from "react";
import { createRoot } from "react-dom/client";

// 任务清单 · React 组件化版
// 对比第 6 章的命令式写法：这里没有一行手动操作 DOM
function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: "读懂迷你渲染器" },
    { id: 2, text: "组件化重写任务清单" },
  ]);
  const [text, setText] = useState("");

  function addTodo() {
    if (!text.trim()) return;
    setTodos(todos.concat({ id: Date.now(), text: text })); // 不可变更新：concat 生成新数组
    setText("");
  }

  function removeTodo(id) {
    // TODO：用 filter 过滤掉要删除的那条，然后 setTodos——
    // 注意：不要直接修改原数组（todos.splice 不行），要生成新数组
  }

  return (
    <div>
      <h2>任务清单（React）</h2>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}   // 受控组件：input 的值由 state 驱动
        placeholder="新增待办，回车添加"
        onKeyDown={(e) => e.key === "Enter" && addTodo()}
      />
      <button onClick={addTodo}>添加</button>
      <ul>
        {todos.map((todo) => (
          // 7.4：key 帮 React 识别「哪一条是谁」——删除时它靠 key 精准定位，而不是整棵重画
          <li key={todo.id}>
            {todo.text}
            <button onClick={() => removeTodo(todo.id)}>删除</button>
          </li>
        ))}
      </ul>
      {/* 7.5：条件渲染——空态也是 UI */}
      <p>{todos.length === 0 ? "都做完了，喝口水" : "还有 " + todos.length + " 条"}</p>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);`;

export const EXPERIMENT_7: Experiment = {
  id: "exp7",
  badge: "浏览器内转译",
  title: "实验 7 · 从迷你渲染器到真 React",
  intro:
    "三步，逐节实操正文：① 7.1 手造一个 30 行的迷你渲染器，看清「虚拟节点 → 真实 DOM」的本质；② 7.2/7.3 换真 React，写第一行 JSX 并用 props 复用组件；③ 7.4/7.5 组件化重写第 6 章的任务清单（列表、key、条件渲染）。",
  tasks: [
    "步骤①（7.1）：点几次 +1，说清每次点击的完整链路：count 变化 → App() 描述新界面 → mount() 整棵重画",
    "步骤②（7.2/7.3）：读完注释里的编译对照，然后完成 TODO——复制一行 TaskCard 传自己的 props，验证「组件复用 = 传不同 props」",
    "步骤③（7.4/7.5）：补全 removeTodo 的 TODO（提示：filter 生成新数组）；删到 0 条看条件渲染的空态",
    "步骤③：故意在 map 里把 key={todo.id} 删掉运行，看控制台的黄色警告——这就是 7.4 节为什么列表必须写 key",
  ],
  steps: [
    {
      id: "step1",
      label: "① 手造迷你渲染器",
      brief:
        "预期效果：点 +1 数字增长，整棵重画（正文 7.1）。这份代码没有引任何库：h() 造虚拟节点、render() 造真实 DOM、mount() 整棵挂载——React 的核心循环和它同构。",
      code: MINI_RENDERER,
    },
    {
      id: "step2",
      label: "② JSX 与 props",
      brief:
        "预期效果：三张任务卡片出现（正文 7.2/7.3）。完成 TODO 复制一行 TaskCard 传自己的 props；对照代码尾部注释找 h() / mount() 的 React 对应物。改完点运行立即生效——沙箱在浏览器内转译 JSX。",
      code: STEP2_BODY,
      mode: "react",
    },
    {
      id: "step3",
      label: "③ 组件化重写任务清单",
      brief:
        "预期效果：能添加、能删除（补全 TODO 后）、删空出现空态提示（正文 7.4/7.5）。第 6 章命令式 40 行的手动 DOM 操作，React 版只剩「改 state」。最后删掉 key 看警告。",
      code: STEP3_BODY,
      mode: "react",
    },
  ],
  files: [
    { name: "mini-renderer.html", content: MINI_RENDERER },
    { name: "props-cards.jsx", content: STEP2_BODY },
    { name: "todo-react.jsx", content: STEP3_BODY },
  ],
  readme:
    "mini-renderer.html 双击即可打开（无依赖）；两个 .jsx 是步骤②③参考答案，无法直接双击运行——Vite 工程里的用法见第 5 章。",
  console: true,
};
