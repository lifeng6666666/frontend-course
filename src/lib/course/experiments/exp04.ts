import type { Experiment } from "./types";

// 步骤① 对应正文 4.1（querySelector / textContent）与 4.2（classList / createElement）
const STEP1_CODE = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>DOM 查询与修改</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 32px auto; padding: 0 16px; line-height: 1.7; color: #1f2937; }
    .lead { color: #64748b; }
    .highlight { background: #fef9c3; }
  </style>
</head>
<body>
  <h1 id="title">张小凡的主页</h1>
  <p class="lead">这一段的文字由 JS 来改。</p>
  <ul id="hobby-list">
    <li>踢足球</li>
    <li>看科幻小说</li>
    <li>折腾 AI 工具</li>
  </ul>

  <script>
    // ---------- 4.1：找到元素，改它的文字 ----------
    const title = document.querySelector("#title");
    // TODO 1：把标题文字改成「我的第一个 JS 页面」
    //         提示：title.textContent = "……"

    // ---------- 4.2：改类名 + 造新元素 ----------
    const lead = document.querySelector(".lead");
    lead.classList.add("highlight");   // 黄色背景来自 <style> 里的 .highlight 规则
    // TODO 2：用三步曲往 #hobby-list 末尾追加一项「用 JS 新增的爱好」：
    //         document.createElement("li") → textContent 赋值 → appendChild
  </script>
</body>
</html>
`;

// 步骤② 对应正文 4.3（addEventListener / JS 改开关 CSS 变样）与 4.4（冒泡与事件委托）
const STEP2_CODE = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>暗色模式与事件委托</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 32px auto; padding: 0 16px; line-height: 1.7; color: #1f2937; transition: background 0.3s, color 0.3s; }
    body[data-theme="dark"] { background: #111827; color: #e5e7eb; }
    body[data-theme="dark"] .tip { color: #9ca3af; }
    button { font-size: 14px; padding: 8px 16px; border-radius: 8px; border: 1px solid #d1d5db; cursor: pointer; }
    ul { padding-left: 20px; }
    li { padding: 6px 10px; border-radius: 6px; cursor: pointer; }
    li.active { background: #059669; color: #fff; }
  </style>
</head>
<body>
  <button id="theme-btn">切换暗色模式</button>
  <h2>我的三个爱好 <span class="tip">（点击列表项试试）</span></h2>
  <ul id="hobby-list">
    <li>踢足球</li>
    <li>看科幻小说</li>
    <li>折腾 AI 工具</li>
  </ul>

  <script>
    // ---------- 4.3：事件 —— JS 只改属性，样子交给 CSS ----------
    const body = document.body;
    document.getElementById("theme-btn").addEventListener("click", () => {
      body.dataset.theme = body.dataset.theme === "dark" ? "" : "dark";
    });

    // ---------- 4.4：事件委托 —— 只在父元素上挂一个监听器 ----------
    // 点击发生在 li 上，但事件会「冒泡」到父级 ul，所以这里能统一接住。
    document.getElementById("hobby-list").addEventListener("click", (e) => {
      // TODO 1：e.target 是真正被点的元素。只有当它确实是 LI 时才处理
      //         （提示：e.target.tagName === "LI"）
      // TODO 2：给它切换 active 类：
      //         e.target.classList.toggle("active")
    });
  </script>
</body>
</html>
`;

// 步骤③ 对应正文 4.5（事件循环：看控制台打印顺序）、4.6（fetch 三步）、4.7（三状态与错误演练）
const STEP3_CODE = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>名言卡片 · 调用真实接口</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 680px; margin: 32px auto; padding: 0 16px; color: #1f2937; }
    #status { color: #6b7280; font-size: 14px; min-height: 24px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 16px 18px; margin: 12px 0; }
    .card blockquote { margin: 0; font-size: 15px; }
    .card cite { display: block; margin-top: 8px; color: #059669; font-style: normal; font-size: 13px; }
    .error { background: #fef2f2; border-color: #fca5a5; color: #b91c1c; padding: 12px 16px; border-radius: 10px; font-size: 14px; }
  </style>
</head>
<body>
  <h2>名言卡片</h2>
  <button id="reload-btn">重新加载</button>
  <p id="status"></p>
  <div id="cards"></div>

  <script>
    const statusEl = document.getElementById("status");
    const cardsEl = document.getElementById("cards");

    // ---------- 4.5：先看事件循环 ----------
    console.log("① 这行是同步代码，最先执行");

    async function loadQuotes() {
      statusEl.textContent = "加载中…";                 // 4.7 状态 1：加载中
      try {
        // 课程站的真实接口。发出请求后遇到 await 会暂停，主线程先去干别的
        const res = await fetch("/api/quotes");
        // TODO 1：HTTP 层面的失败（如 500）不会抛异常，要自己检查 res.ok，
        //         不满足就 throw new Error("HTTP " + res.status)
        const data = await res.json();
        console.log("③ 数据到手，开始渲染");            // 4.6 第 2 步之后
        render(data.data);
        statusEl.textContent = "共 " + data.data.length + " 条名言";
      } catch (err) {
        // TODO 2：把「加载中…」替换成用户能看懂的错误提示，并给卡片容器渲染一个 .error 提示块
        console.error("加载失败：", err);
        statusEl.textContent = "出了点问题";
      }
    }

    function render(list) {
      cardsEl.innerHTML = list
        .map((q) =>
          '<div class="card"><blockquote>“' + q.text + '”</blockquote><cite>—— ' + q.author + "</cite></div>"
        )
        .join("");
    }

    document.getElementById("reload-btn").addEventListener("click", loadQuotes);
    loadQuotes();
    console.log("② loadQuotes 里遇到 await 暂停了，这行先于③执行——事件循环在调度");
  </script>
</body>
</html>
`;

// 步骤④ 综合运用：4.3 的 preventDefault + 4.7 的 try/catch 三状态 + 4.6 的 POST
const STEP4_CODE = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>提交你的名言（POST）</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 680px; margin: 32px auto; padding: 0 16px; color: #1f2937; }
    form { display: flex; gap: 8px; margin: 16px 0; }
    input { flex: 1; padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 8px; font-size: 14px; }
    button { padding: 10px 18px; border-radius: 8px; border: none; background: #059669; color: #fff; font-size: 14px; cursor: pointer; }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    #status { color: #6b7280; font-size: 14px; min-height: 22px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; margin: 10px 0; font-size: 14px; }
  </style>
</head>
<body>
  <h2>写一条名言，交给服务器</h2>
  <form id="quote-form">
    <input id="text-input" placeholder="写下你的名言" maxlength="50" />
    <button type="submit" id="submit-btn">提交</button>
  </form>
  <p id="status"></p>
  <div id="cards"></div>

  <script>
    const form = document.getElementById("quote-form");
    const input = document.getElementById("text-input");
    const btn = document.getElementById("submit-btn");
    const statusEl = document.getElementById("status");
    const cardsEl = document.getElementById("cards");

    form.addEventListener("submit", async (e) => {
      e.preventDefault(); // 4.3 的 preventDefault：拦下表单默认的「整页提交跳转」
      const text = input.value.trim();
      if (!text) {
        statusEl.textContent = "先写点什么再提交";
        return;
      }

      btn.disabled = true;
      statusEl.textContent = "提交中…";                      // 状态 1：加载中
      try {
        const res = await fetch("/api/quotes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: text, author: "我" }),
        });
        if (!res.ok) throw new Error("HTTP " + res.status);   // 别忘了 4.6 坑 1
        input.value = "";
        statusEl.textContent = "提交成功（状态码 " + res.status + "）";  // 状态 2
        loadQuotes(); // 重新拉取列表
      } catch (err) {
        statusEl.textContent = "提交失败：" + err.message;    // 状态 3
      } finally {
        btn.disabled = false;                                 // 无论成败都收尾
      }
    });

    async function loadQuotes() {
      const res = await fetch("/api/quotes");
      const data = await res.json();
      cardsEl.innerHTML = data.data
        .map((q) => '<div class="card">“' + q.text + "” —— " + q.author + "</div>")
        .join("");
    }
    loadQuotes();
  </script>
</body>
</html>
`;

export const EXPERIMENT_4: Experiment = {
  id: "exp4",
  badge: "真实接口 · 真实请求",
  title: "实验 4 · DOM、事件与动态数据：逐节实操",
  intro:
    "四步分别实操正文各节：① 4.1/4.2 DOM 查询与修改 → ② 4.3/4.4 事件与委托 → ③ 4.5/4.6/4.7 fetch 与三状态 → ④ 综合运用（POST）。名言接口（/api/quotes）就架在课程站上，是货真价实的 HTTP 服务；每条请求都会出现在下方网络面板里。",
  tasks: [
    "步骤①：完成 TODO 1、2——改标题文字，再用三步曲追加第四个爱好（4.1/4.2）",
    "步骤②：完成委托的两个 TODO，点击列表项高亮；点「切换暗色模式」，想清楚 JS 改了什么、CSS 做了什么（4.3/4.4）",
    "步骤③：先看控制台面板里 ①②③ 的打印顺序理解事件循环，再完成两个 TODO，并用 /api/quotes?fail=1 演练错误分支（4.5/4.6/4.7）",
    "步骤④：提交一条你自己的名言，在网络面板里找到那条 POST，确认状态码是 201",
  ],
  steps: [
    {
      id: "step1",
      label: "① DOM 查询与修改",
      brief: "预期效果：标题变成「我的第一个 JS 页面」，段落有黄色背景，列表末尾多出第四项。TODO 用到的都是正文 4.1/4.2 的原文招式：querySelector 找、textContent 改、createElement 三步曲。",
      code: STEP1_CODE,
    },
    {
      id: "step2",
      label: "② 事件与委托",
      brief: "预期效果：点任意列表项变绿色高亮（包括新增的项），点按钮页面变暗。两个 TODO 在事件委托那段（正文 4.4）；暗色模式按钮演示 4.3 的分工——JS 改 data-theme，CSS 负责变色。",
      code: STEP2_CODE,
      mode: "html",
    },
    {
      id: "step3",
      label: "③ fetch 与三状态",
      brief: "预期效果：打开控制台面板看到 ①②③ 按序打印（事件循环实证，4.5）；名言卡片出现且网络面板有一条 GET 请求。TODO 1 补 res.ok 检查，TODO 2 补错误提示；最后把路径改成 /api/quotes?fail=1 验证错误分支，改回再跑一次。",
      code: STEP3_CODE,
    },
    {
      id: "step4",
      label: "④ POST 提交名言",
      brief: "预期效果：提交后状态栏显示「提交成功（状态码 201）」，新名言出现在列表里。综合运用：preventDefault 挡住表单跳转（4.3）、提交中/成功/失败三状态（4.7）、res.ok 检查（4.6）。",
      code: STEP4_CODE,
    },
  ],
  files: [
    { name: "dom-basics.html", content: STEP1_CODE },
    { name: "theme-delegation.html", content: STEP2_CODE },
    { name: "quotes-fetch.html", content: STEP3_CODE },
    { name: "quotes-post.html", content: STEP4_CODE },
  ],
  readme:
    "第 4 章四个练习的参考答案。均为单文件 HTML，双击即可在浏览器打开；其中 quotes 两个文件需要网络（接口架在课程站，本地打开时会因找不到接口而走错误分支——正好用来检验错误处理）。",
  console: true,
  net: true,
};
