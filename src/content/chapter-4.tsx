"use client";

import { Callout, H2, KVTable, StepList, Table } from "@/components/course/blocks";
import { CodeBlock } from "@/components/course/code-block";
import { Playground } from "@/components/course/playground";
import { Quiz } from "@/components/course/quiz";
import { EXPERIMENT_4 } from "@/lib/course/experiments";

/* ---------------- 跟练页：整章共用，每节往上加几行 JS ---------------- */

const LESSON_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px;
           margin: 32px auto; padding: 0 16px; line-height: 1.7; color: #1f2937; }
    .lead { color: #64748b; }
  </style>
</head>
<body>
  <h1 id="title">张小凡的主页</h1>
  <p class="lead">这一页还没有一行 JavaScript，接下来每节加一点。</p>
  <ul id="hobby-list">
    <li>踢足球</li>
    <li>看科幻小说</li>
    <li>折腾 AI 工具</li>
  </ul>
  <script>
    // 4.1 节的第一行 JS 从这里开始写。之后每节都往 <script> 里加几行
  </script>
</body>
</html>
`;

/* 4.1 第一行 JS */

const FIRST_JS = `// 第 1 步：找到元素。引号里写的就是第 3 章学的 CSS 选择器
const title = document.querySelector("#title");

// 第 2 步：改它的文字
title.textContent = "我的第一个 JS 页面";

/*
  三个新面孔：
  document    浏览器把 HTML 解析成的「页面对象」，JS 通过它操作页面
  querySelector("选择器")  按 CSS 选择器找元素，返回第一个匹配
  textContent 该元素的文字——读它是取值，给它赋值就是改文字

  运行后：<h1> 显示的不再是 HTML 里写死的「张小凡的主页」，
  而是 JS 运行时改上去的新文字。页面第一次「动」了。
*/`;

/* 4.2 classList 与 createElement */

const MODIFY_JS = `// 第 1 步：给段落加一个类名——样式变化交给 <style> 里的 .highlight 规则
// （第 3 章说过：JS 改的是「开关」，长什么样是 CSS 的事）
const lead = document.querySelector(".lead");
lead.classList.add("highlight");

// 第 2 步：凭空造一个新元素，挂进列表末尾——三步曲
const li = document.createElement("li");      // 1) 造一个空的 <li>
li.textContent = "用 JS 新增的第四个爱好";     // 2) 填内容（4.1 节同一招）
document.querySelector("#hobby-list").appendChild(li);  // 3) 挂到列表末尾

/*
  记住这三步曲，后面渲染接口数据用的还是它。
  classList 还有另外两个常用动作：remove（删类名）、toggle（有则删无则加）。
*/`;

/* 4.3 事件 */

const EVENT_JS = `// 第 1 步：让按钮「听」点击事件
const btn = document.querySelector("#theme-btn");
btn.addEventListener("click", () => {
  // 这个箭头函数叫「回调」：平时不执行，事件发生的那一刻才被浏览器调用
  document.body.dataset.theme =
    document.body.dataset.theme === "dark" ? "" : "dark";
});

/*
  拆开看 addEventListener("click", 回调)：
  第一个参数   听什么事件（click / input / submit / keydown…）
  第二个参数   事件发生时执行什么

  点按钮后：JS 只改了 body 的 data-theme 属性；
  背景变黑是 <style> 里 body[data-theme="dark"] 那条 CSS 规则干的活。
  HTML 提供内容、CSS 决定样子、JS 负责「开关」——三件套分工在这里闭环。
*/`;

/* 4.4 事件委托：笨办法 vs 聪明办法 */

const NAIVE_JS = `// 笨办法：给每个 li 单独挂一个监听器——现在能跑
document.querySelectorAll("#hobby-list li").forEach((li) => {
  li.addEventListener("click", () => li.classList.toggle("active"));
});
// 但它有两个死穴：
// 1) 4.2 节用 createElement 新增的第四项，挂监听器之后才存在吗？不是——
//    只要新增发生在绑定之后，它就没有监听器，点了没反应
// 2) 列表有 1000 项就要挂 1000 个监听器`;

const DELEGATE_JS = `// 聪明办法（事件委托）：只给父元素 ul 挂一个监听器
document.querySelector("#hobby-list").addEventListener("click", (e) => {
  // e 是「事件对象」：谁被点的、在哪点的，信息都在它身上
  // e.target      真正被点击的那个元素
  // closest("li") 从它向上找最近的 li 祖先（防止点到 li 里的空白处）
  const item = e.target.closest("li");
  if (item) item.classList.toggle("active");
});
/*
  为什么挂在父元素上也能收到子元素的点击？
  事件先在 li 上触发，然后逐级向上报告（这叫「冒泡」），一路传到 ul。
  所以 ul 的监听器能接住所有子项的点击——新增的项也自动被覆盖。
*/`;

/* 4.5 异步与事件循环 */

const EVENTLOOP_JS = `console.log("A：同步代码，立刻执行");
setTimeout(() => console.log("C：定时器到点才执行"), 1000);
console.log("B：上一行只是「登记」定时器，登记完就走");

// 控制台打印顺序：A → B → C
// 把 1000 改成 0 再运行一次——顺序依然是 A → B → C。
// JS 是单线程的：同步代码跑完后，才轮到队列里的回调（哪怕它 0 毫秒前就到点）。
// 这套「跑完手头的，再取队列里的」调度机制，叫事件循环。`;

/* 4.6 fetch 三步 */

const FETCH_JS = `// fetch 是浏览器内置的 HTTP 客户端。课程站的真实接口 /api/quotes 就架在那里
async function load() {
  // 第 1 步：发请求。fetch 返回 Promise；await 在这里「等服务器回话」，
  // 等待期间主线程继续干别的（4.5 节的事件循环在调度）
  const res = await fetch("/api/quotes");
  console.log("HTTP 状态码：", res.status);   // 200 = 成功

  // 第 2 步：把响应体（JSON 文本）解析成 JS 对象
  const data = await res.json();
  console.log("服务器给了", data.data.length, "条名言");

  // 第 3 步：渲染成卡片——用的还是 4.2 节的三步曲
  const box = document.querySelector("#cards");
  data.data.forEach((q) => {
    const card = document.createElement("div");
    const text = document.createElement("blockquote");
    text.textContent = "“" + q.text + "”";   // 接口数据一律 textContent（安全底线）
    const cite = document.createElement("cite");
    cite.textContent = "—— " + q.author;
    card.append(text, cite);
    box.appendChild(card);
  });
}
load();`;

/* 4.7 JSON 与三状态 */

const QUOTE_JSON = `{
  "data": [
    { "text": "种一棵树最好的时间是十年前，其次是现在", "author": "谚语" },
    { "text": "任何足够先进的代码，都与魔法无异", "author": "课程站" }
  ],
  "meta": { "server": "course-api", "count": 2 }
}
/* JSON 就是「长得像 JS 对象的文本」，前后端通用语。
   res.json() 负责把这段文本解析成真正的 JS 对象，之后 data.data[0].author 随便取 */`;

const THREE_STATE_JS = `const statusEl = document.querySelector("#status");
const cardsEl = document.querySelector("#cards");

async function load() {
  cardsEl.textContent = "";
  statusEl.textContent = "加载中…";                    // 状态 1：加载中
  try {
    const res = await fetch("/api/quotes");
    if (!res.ok) throw new Error("HTTP " + res.status); // 坑 1：HTTP 错误不会自动抛，必须自己查
    const data = await res.json();
    render(data.data);                                  // 状态 2：成功
    statusEl.textContent = "共 " + data.data.length + " 条名言";
  } catch (err) {
    statusEl.textContent = "加载失败：" + err.message;  // 状态 3：失败（说人话）
    console.error(err);                                 // 技术细节给开发者看
  }
}

/* 验证：把 /api/quotes 改成 /api/quotes?fail=1 再运行——
   课程站的故障演练参数，接口会返回 500，你刚写的错误分支就该接住它 */`;

/* 4.9 AI 产出精读 */

const AI_JS_SAMPLE = `async function loadPosts() {
  loading.value = true;                    // 1) 先进加载态
  error.value = "";
  try {
    const res = await fetch("/api/posts");
    if (!res.ok) throw new Error("HTTP " + res.status);
    posts.value = await res.json();
  } catch (err) {
    error.value = "加载失败，请稍后重试";   // 2) 用户能看懂的错误文案
    console.error(err);                     // 3) 开发者看的技术细节
  } finally {
    loading.value = false;                  // 4) 无论成败都退出加载态
  }
}`;

const QUIZ = [
  {
    question: "为什么渲染用户输入的内容时，推荐 textContent 而不是 innerHTML？",
    options: [
      "textContent 性能更好",
      "innerHTML 会把内容当 HTML 解析，恶意 <script> 或 <img onerror> 会执行——即 XSS 注入",
      "textContent 支持换行",
      "innerHTML 已被废弃",
    ],
    answerIndex: 1,
    explanation:
      "innerHTML 解析并执行 HTML 标签。凡是渲染「不可信输入」（用户留言、接口数据）都应该用 textContent 或 createElement，这是安全底线。",
  },
  {
    question: "事件委托的核心原理是？",
    options: [
      "事件会从被点击的子元素向上冒泡到父元素，父元素的监听器也能收到",
      "浏览器自动复制监听器给每个子元素",
      "子元素的事件监听器可以继承",
      "父元素可以拦截并吞掉子元素事件",
    ],
    answerIndex: 0,
    explanation:
      "利用冒泡机制只挂一个监听器，配合 e.target / closest 判断真正的目标。列表项再多也只有一个监听器，新增项无需重新绑定。",
  },
  {
    question: "fetch 请求返回 HTTP 500 时，下面哪句话是对的？",
    options: [
      "fetch 会抛异常，必须 catch",
      "fetch 正常返回，只是 res.ok 为 false——必须自己检查 res.ok 并主动 throw",
      "浏览器自动弹出错误提示",
      "res.json() 会抛出 500 错误",
    ],
    answerIndex: 1,
    explanation:
      "fetch 只在网络层失败（断网、DNS 失败）时 reject。HTTP 4xx/5xx 属于「收到了响应」，await 不会抛错——漏查 res.ok 是最高频的接口错误处理 bug。",
  },
  {
    question: "console.log(\"A\") 与 setTimeout(() => console.log(\"B\"), 0) 的打印顺序是？",
    options: ["B 然后 A", "A 然后 B", "同时打印", "不确定"],
    answerIndex: 1,
    explanation:
      "JS 单线程：当前同步代码先全部跑完（A），再由事件循环调度 setTimeout 的回调（B）。哪怕延时 0 毫秒也要排队。",
  },
  {
    question: "「加载态 → 成功态 / 错误态」的三状态设计，目的是？",
    options: [
      "让代码更面向对象",
      "任何网络请求都有延迟与失败可能，用户需要即时反馈才知道发生了什么",
      "浏览器要求必须如此",
      "为了 SEO",
    ],
    answerIndex: 1,
    explanation:
      "加载中给 spinner 或骨架、成功渲染数据、失败给可理解的提示与重试入口。实验 4 步骤③的 fail=1 演练就是为了让这个状态机跑起来。",
  },
];

export function Chapter4() {
  return (
    <>
      <p>
        前三章的页面是「静态的」：HTML 写死什么就显示什么，关掉再打开还是那个样子。
        这一章 JavaScript 登场，主线只有一条：<strong>让页面动起来，再让页面联网</strong>。
        还是第 3 章的学法：每节只加几行代码，每一节都用得上前面每一节——最后你会亲手
        调用课程站的真实接口。学完你将能够：
      </p>
      <StepList
        items={[
          <>4.1 写出第一行 JS：找到元素、改它的文字；</>,
          <>4.2 改类名、动态创建元素（渲染一切数据的「三步曲」）；</>,
          <>4.3 用事件让页面响应点击（JS 与 CSS 的分工在这里闭环）；</>,
          <>4.4 从笨办法到事件委托：一个监听器管住整个列表；</>,
          <>4.5 看懂异步：setTimeout、事件循环；</>,
          <>4.6 / 4.7 用 fetch 调真实接口，建立「加载 / 成功 / 错误」三状态；</>,
          <><strong>实验 4：四个步骤分别实操上面每一节，并逐条核对网络面板里的请求</strong>。</>,
        ]}
      />
      <Callout tone="info" title="本章怎么跟练">
        4.1 会给你一个跟练页。正文每加一段 JS，都可以粘进 4.8 节实验的编辑器（全选覆盖后点「运行」）
        亲眼看效果；涉及接口的段落，请求会实时出现在实验区下方的网络面板里。改坏了点「重置本步」。
      </Callout>

      <H2>4.1 第一行 JS：找到元素，改它的文字</H2>
      <p>
        JS 代码写在 <code>&lt;script&gt;</code> 标签里，放在 <code>&lt;/body&gt;</code> 之前
        （保证运行时页面上元素已经就位）。下面是整章共用的跟练页——先原样运行一次，再往
        <code>&lt;script&gt;</code> 里写第一行 JS：
      </p>
      <CodeBlock code={LESSON_HTML} language="html" filename="lesson.html" />
      <p>
        第一行 JS 只做两件事：<strong>找到元素，改它的文字</strong>。
        找元素用的正是第 3 章学的 CSS 选择器——那章的功夫直接延续到这里：
      </p>
      <CodeBlock code={FIRST_JS} language="javascript" filename="first-js.js" />
      <p>
        动手试：把这段写进跟练页的 <code>&lt;script&gt;</code> 里运行，标题变了。
        再把 <code>"#title"</code> 换成 <code>".lead"</code>、把赋值换成一句话，运行——
        被改的就换成了段落。选择器找谁，就改谁。
      </p>

      <H2>4.2 改类名与造元素：一切渲染的地基</H2>
      <p>
        会改文字之后，再学两个高频动作：<strong>改类名</strong>（外观交给 CSS，JS 只拨开关）
        和<strong>凭空创建元素</strong>。在跟练页里继续加：
      </p>
      <CodeBlock code={MODIFY_JS} language="javascript" filename="modify.js" />
      <p>
        注意 <code>classList.add("highlight")</code> 本身不会让页面变好看——
        还要往 <code>&lt;style&gt;</code> 里补一条第 3 章学的规则
        <code>.highlight {"{ background: #fef9c3; }"}</code>。运行后：段落有了黄色背景，
        列表末尾多出第四项。这个「造元素三步曲」请记牢，4.6 节渲染接口数据用的还是它。
      </p>
      <Callout tone="warn" title="textContent vs innerHTML：安全分界线">
        <code>textContent</code> 把内容当纯文本；<code>innerHTML</code> 把内容当 HTML 解析并可能执行脚本。
        凡是渲染用户输入或接口数据，一律用 textContent——这行纪律能挡住最常见的 XSS 攻击。
      </Callout>

      <H2>4.3 事件：让页面开始「听」</H2>
      <p>
        4.1、4.2 的代码在页面打开时从上到下跑一遍，跑完就结束了——用户点什么都没反应。
        想让页面响应人，就要给元素装「耳朵」：<code>addEventListener(事件名, 回调函数)</code>。
        先往跟练页里加一个按钮和一条暗色规则（CSS 又来了）：
      </p>
      <CodeBlock
        code={`<!-- body 里加一个按钮 -->
<button id="theme-btn">夜间模式</button>

<!-- <style> 里加一条规则：body 带 data-theme="dark" 时的样子 -->
<style>
  body[data-theme="dark"] { background: #111827; color: #e5e7eb; transition: all 0.3s; }
</style>`}
        language="html"
        filename="theme.html"
      />
      <CodeBlock code={EVENT_JS} language="javascript" filename="event.js" />
      <p>
        点按钮试试：页面在暗色与亮色间切换。关键认知在这里闭环——
        <strong>JS 只改了 body 的一个属性，变色的是 CSS</strong>。
        回调函数是「事件发生时才执行」的函数，这是你遇的第一个异步场景：它不在页面打开时跑，
        而是被浏览器「存着」，等点击那一刻再调用。
      </p>

      <H2>4.4 事件委托：从笨办法到聪明办法</H2>
      <p>
        新需求：点击列表项高亮它。先用笨办法——给每个 li 单独挂监听器：
      </p>
      <CodeBlock code={NAIVE_JS} language="javascript" filename="naive.js" />
      <p>
        死穴一验证便知：先运行上面的绑定代码，再用 4.2 节的三步曲追加一个新 li（或直接在
        HTML 里手写第五项），点它——没反应，因为它出生在绑定之后。
        根治靠两个知识点：事件会从被点的元素逐级<strong>向上冒泡</strong>；
        监听器拿到的 <code>e.target</code> 记录着真正被点的元素。于是把监听器挂到父元素 ul 上：
      </p>
      <CodeBlock code={DELEGATE_JS} language="javascript" filename="delegate.js" />
      <p>
        删掉笨办法，只留委托版本再运行：三个初始项、后来新增的项，全部点得动。
        这就是<strong>事件委托</strong>——列表有 1000 项也只挂一个监听器，新增项自动覆盖。
        第 8 章的任务清单、第 9 章的交互列表都会反复用它。
      </p>
      <Callout tone="info" title="事件对象 e 上还有三个高频成员">
        <code>e.preventDefault()</code> 拦截默认行为（4.8 节实验的表单就用它挡住整页跳转）；
        <code>e.stopPropagation()</code> 阻止继续冒泡（少用，会破坏委托）；
        键盘事件里用 <code>e.key === "Enter"</code> 判断按键。
      </Callout>

      <H2>4.5 异步初见：单线程怎么「同时」等很多事</H2>
      <p>
        JS 是单线程的：同一时刻只干一件事。但它能同时等定时器、等接口、等点击——
        靠的是<strong>事件循环</strong>：同步代码立刻执行；耗时的事（定时器、网络）交给浏览器，
        完成后回调排进队列，等主线程空闲再执行。用一段代码亲眼验证：
      </p>
      <CodeBlock code={EVENTLOOP_JS} language="javascript" filename="event-loop.js" />
      <KVTable
        head={["概念", "一句话理解"]}
        rows={[
          { k: "同步", v: "代码按顺序立刻执行，下一行等上一行跑完" },
          { k: "回调", v: "「完事之后请调用这个函数」。嵌套多了就是回调地狱" },
          { k: "Promise", v: "对「未来结果」的占位凭证，可 then/catch 链式处理" },
          { k: "async/await", v: "Promise 的语法糖：用同步的写法写异步，配 try/catch 统一处理错误" },
          { k: "事件循环", v: "主线程跑完同步任务后，反复从队列取回调执行的调度机制" },
        ]}
      />
      <p>
        动手试：把这段粘进实验编辑器运行，在下方<strong>控制台面板</strong>里核对 A、B、C 的顺序；
        再把 1000 改成 0 复测一次。这一节是 4.6 的地基——<code>await</code> 等接口的那段时间，
        就是事件循环在调度别的活。
      </p>

      <H2>4.6 fetch：页面第一次联网</H2>
      <p>
        到目前为止，页面上的数据都是写死的（三个爱好）。<code>fetch</code> 让页面从服务器取数据——
        课程站的真实接口 <code>/api/quotes</code> 就架在那里，返回一批名言。
        一次完整调用分三步，每步都踩在前面的知识上：
      </p>
      <CodeBlock code={FETCH_JS} language="javascript" filename="fetch.js" />
      <p>
        等等，为什么外面要包一层 <code>async function</code>？因为 <code>await</code> 只能在
        async 函数里用——<code>async</code> 给函数打上「内部有等待」的标记，
        <code>await</code> 表示「在这行等结果，等的时候把主线程让出去」（4.5 节）。
        动手试：给跟练页加一个 <code>&lt;div id="cards"&gt;</code> 容器，粘入这段代码运行——
        名言卡片出现了；同时打开实验区下方的<strong>网络面板</strong>，
        你会看到这条 GET 请求的方法、状态码 200 与耗时。
      </p>
      <StepList
        items={[
          <><strong>坑 1：HTTP 错误不会自动抛异常</strong>——接口返回 500 时 fetch 照样返回 res，必须检查 <code>res.ok</code> 自己 throw。</>,
          <><strong>坑 2：只有网络失败才真正 reject</strong>——断网、DNS 失败才走 catch。两类失败要分别处理。</>,
        ]}
      />

      <H2>4.7 JSON 与三状态：把 4.6 写成能上线的样子</H2>
      <p>
        先认识接口给你的数据长什么样。JSON 是前后端通用的数据格式——「长得像 JS 对象的文本」，
        <code>res.json()</code> 把它解析成真正的对象：
      </p>
      <CodeBlock code={QUOTE_JSON} language="json" filename="response.json" />
      <p>
        4.6 的代码只写了「成功」这一种剧情。真实世界里每次请求都可能慢、可能失败，
        所以接口调用要备齐<strong>三状态</strong>：加载中（让用户知道在等）、成功（渲染数据）、
        失败（说人话的提示）。给 load 补上 try/catch 与状态提示：
      </p>
      <CodeBlock code={THREE_STATE_JS} language="javascript" filename="three-state.js" />
      <p>
        动手试：粘入运行（render 沿用 4.6 的渲染代码）→ 一切正常；
        把请求路径临时改成 <code>/api/quotes?fail=1</code> 再运行——
        接口故意返回 500，走错误分支，页面出现「加载失败：HTTP 500」而不是白屏。
        改回正常路径收工。这套三状态形状会在第 10 章被封装成 fetchJSON，成为全栈篇的标配。
      </p>

      <H2>4.8 实验 4：四个步骤，逐节实操</H2>
      <p>
        每一步对应正文的小节：① 4.1/4.2 DOM 查询与修改 → ② 4.3/4.4 事件与委托 →
        ③ 4.5/4.6/4.7 fetch 与三状态 → ④ 表单 POST（综合运用）。
        名言接口就架在课程站服务器上，每条请求都会出现在下方的<strong>网络面板</strong>里：
      </p>
      <Playground experiment={EXPERIMENT_4} />
      <Callout tone="info" title="把网络面板用起来">
        这是 DevTools Network 面板的浓缩版。做完全部步骤后回到步骤③，把每个请求的方法、状态码、耗时
        抄在笔记本上——前三篇的联调实验都依赖这个习惯。
      </Callout>

      <H2>4.9 AI 产出精读：接口调用的标准形状</H2>
      <p>
        让 AI「写个加载数据的函数」，十有八九会得到下面这个形状——它之所以是标准答案，
        是因为它把 4.6 / 4.7 节的所有要求都落实了：
      </p>
      <CodeBlock code={AI_JS_SAMPLE} language="javascript" filename="load-posts.js" source="AI 生成 · 典型形状" />
      <Table
        head={["逐段拆解", "对应的知识点"]}
        rows={[
          [<><code>loading.value = true</code> 先置加载态</>, "三状态设计的第一步：先让用户「看见等待」（4.7 节）"],
          [<><code>if (!res.ok) throw</code></>, "HTTP 错误检查——fetch 不会自动抛（4.6 节坑 1）"],
          [<><code>catch → error.value = 人话</code></>, "网络失败的兜底 + 用户可读文案（4.6 节坑 2 与 4.7 节）"],
          [<><code>finally → loading = false</code></>, "成功失败都必须退出加载态；finally 是唯一保证执行的收尾位置"],
        ]}
      />
      <Callout tone="ai" title="向 AI 追问的正确姿势">
        AI 默认产出通常「只写 happy path」。拿到代码后追问三连：「断网时界面会怎样？」「接口返回 401 时代码走到哪？」「快速连续点击会发生什么？」
        ——三个问题能筛掉大半线上事故。
      </Callout>

      <H2>4.10 自测</H2>
      <Quiz id="quiz-ch4" questions={QUIZ} />
    </>
  );
}
