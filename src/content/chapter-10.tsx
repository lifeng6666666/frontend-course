"use client";

import { BuildBadge, Callout, H2, KVTable, StepList, Table } from "@/components/course/blocks";
import { CodeBlock } from "@/components/course/code-block";
import { Playground } from "@/components/course/playground";
import { Quiz } from "@/components/course/quiz";
import { EXPERIMENT_10 } from "@/lib/course/experiments";

/* ---------------- 10.1 HTTP 四要素（报文解剖） ---------------- */

const HTTP_SAMPLE = `GET /api/notes HTTP/1.1            ← 请求行：方法 + 路径 + 协议版本
Host: course.example.com          ← 请求头：环境信息，一行一个
Accept: application/json
Content-Type: application/json    ← （有请求体时）说明正文的格式

{ "title": "今天的待办" }          ← 请求体：POST/PUT 才有，通常是 JSON

HTTP/1.1 201 Created              ← 响应行：状态码 + 短语
Content-Type: application/json
X-Course-Api: notes

{ "data": { "id": 4, "title": "今天的待办", "done": false } }   ← 响应体`;

/* ---------------- 10.1 跟练页 v1：第一条真实 GET ---------------- */

const L1_GET = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>笔记 · 第一条真实请求</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 32px auto; padding: 0 16px; color: #1f2937; }
    li { padding: 8px 4px; border-bottom: 1px solid #eee; }
    #status { color: #6b7280; font-size: 14px; }
  </style>
</head>
<body>
  <h2>笔记列表</h2>
  <p id="status">加载中…</p>
  <ul id="list"></ul>

  <script>
    // 四要素在这里各就各位：
    // 方法 GET · 路径 /api/notes · 请求头（浏览器自动带）· 请求体（GET 没有）
    async function load() {
      const res = await fetch("/api/notes");      // 课程站的真实后端，不是模拟数据
      const data = await res.json();              // 响应体：JSON → JS 对象（第 4 章 4.7）

      // 状态码与数据一起展示——以后每条请求都先看它
      document.getElementById("status").textContent =
        "HTTP " + res.status + " · 共 " + data.data.length + " 条";
      document.getElementById("list").innerHTML = data.data
        .map((n) => "<li>" + n.title + (n.done ? " ☑" : " ☐") + "</li>")
        .join("");
    }
    load();
  </script>
</body>
</html>
`;

/* ---------------- 10.2 跟练页 v2：POST 新建（在 v1 基础上加表单） ---------------- */

const L2_POST = `<!-- 在 10.1 跟练页的 <body> 里加一个表单（<ul> 上方） -->
<form id="f">
  <input id="input" placeholder="写一条笔记，回车保存" />
  <button>保存</button>
</form>

<script>
  // ……load() 原样保留，下面是新增部分……
  document.getElementById("f").addEventListener("submit", async (e) => {
    e.preventDefault();                          // 第 4 章：拦下表单默认的整页跳转
    const input = document.getElementById("input");
    const title = input.value.trim();
    if (!title) return;

    const res = await fetch("/api/notes", {
      method: "POST",                            // 要素 1：方法换成 POST
      headers: { "Content-Type": "application/json" },  // 要素 2：头，声明请求体格式
      body: JSON.stringify({ title: title }),    // 要素 3：体，JS 对象 → JSON 文本
    });
    document.getElementById("status").textContent =
      "HTTP " + res.status + (res.status === 201 ? "（新建成功）" : "");
    input.value = "";
    load();                                      // 新建成功后重新拉列表
  });
</script>
<!-- 把 title 留空提交试试：服务器返回 400 与错误信息——校验在后端，前端提示只是善意 -->`;

/* ---------------- 10.3 Express：接口是怎么写的 ---------------- */

const EXPRESS_SAMPLE = `// server.js —— 用 Express 写第一个真实的后端接口（课程站 /api/notes 的同款）
const express = require("express");
const app = express();

app.use(express.json());          // 中间件：把 JSON 请求体解析好挂到 req.body

let notes = [{ id: 1, title: "第一条", done: false }];
let nextId = 2;

// 读：GET 列表
app.get("/api/notes", (req, res) => {
  res.json({ data: notes });
});

// 增：POST 新建（做服务端校验！前端校验只是善意提示）
app.post("/api/notes", (req, res) => {
  const title = (req.body?.title ?? "").trim();
  if (!title || title.length > 60) {
    return res.status(400).json({ error: "title 必填且不超过 60 字" });
  }
  const note = { id: nextId++, title, done: false };
  notes.push(note);
  res.status(201).json({ data: note });
});

app.listen(3000, () => console.log("API 就绪: http://localhost:3000"));`;

/* ---------------- 10.4 跟练页 v3：PATCH 与 DELETE（事件委托补齐 CRUD） ---------------- */

const L3_CRUD = `<script>
  // ……在 10.2 跟练页的基础上：多一个数据缓存 + 渲染函数升级 + 新增委托监听器……
  let notes = [];                              // 缓存最近一次拉到的列表，给 PATCH 取反用

  async function load() { /* 与 10.2 相同：GET → 存入 notes → render(data.data) */ }

  function render(list) {
    document.getElementById("list").innerHTML = list
      .map((n) =>
        '<li>' +
          '<span>' + n.title + '</span>' +
          '<span>' +
            '<button data-toggle="' + n.id + '">' + (n.done ? "取消完成" : "标为完成") + '</button> ' +
            '<button data-del="' + n.id + '">删除</button>' +
          '</span>' +
        '</li>'
      )
      .join("");
  }

  // 第 4 章 4.4 的事件委托：一个监听器管住列表里所有按钮
  document.getElementById("list").addEventListener("click", async (e) => {
    const toggleId = e.target.dataset.toggle;
    const delId = e.target.dataset.del;

    if (toggleId) {
      // 改：PATCH /api/notes/:id —— 路径里的 :id 是「路由参数」，每个笔记一个地址
      const note = notes.find((n) => n.id === Number(toggleId));  // 从缓存里找当前状态
      await fetch("/api/notes/" + toggleId, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !note.done }),               // 把当前状态取反
      });
    } else if (delId) {
      // 删：DELETE /api/notes/:id —— 成功返回 204（成功但无响应体）
      await fetch("/api/notes/" + delId, { method: "DELETE" });
    }
    load();  // 无论改还是删，重新拉列表刷新界面
  });
</script>
<!-- 每个操作做完都去网络面板核对：PATCH → 200，DELETE → 204 -->`;

/* ---------------- 10.5 跟练页 v4：造轮子 fetchJSON ---------------- */

const FETCHJSON_SAMPLE = `// 造轮子 ③：fetchJSON —— 把 10.2/10.4 重复了四遍的样板代码封装成 20 行
async function fetchJSON(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    throw new Error("HTTP " + res.status + " " + res.statusText);   // 统一抛错（4.6 坑 1）
  }
  return res.status === 204 ? null : res.json();   // 204 无内容，不解析
}

// 之后的业务代码全部变成一行式——对比 10.2/10.4 的写法：
const { data } = await fetchJSON("GET", "/api/notes");
const created = await fetchJSON("POST", "/api/notes", { title: "新笔记" });
await fetchJSON("PATCH", "/api/notes/3", { done: true });
await fetchJSON("DELETE", "/api/notes/3");`;

/* ---------------- 10.6 CORS ---------------- */

const CORS_EXPLAIN = `# 跨域请求的完整对话（前端 5500 端口 → 后端 3000 端口）

# ① 预检（仅"非简单请求"才有，如带 Content-Type: application/json 的 POST）
OPTIONS /api/posts HTTP/1.1
Origin: http://localhost:5500
Access-Control-Request-Method: POST

# ② 服务器应答"我允许你"：
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:5500
Access-Control-Allow-Methods: GET, POST, DELETE
Access-Control-Allow-Headers: Content-Type, Authorization

# ③ 浏览器收到允许后，才发出真正的 POST 请求
# 服务器没应答允许 → 浏览器在控制台报 CORS 错，请求根本发不出去`;

/* ---------------- 10.8 AI 产出精读 ---------------- */

const QUIZ = [
  {
    question: "HTTP 请求由哪四要素组成？",
    options: [
      "URL、Cookie、缓存、代理",
      "请求方法、路径、请求头、请求体",
      "状态码、响应头、响应体、超时",
      "域名、端口、协议、路径",
    ],
    answerIndex: 1,
    explanation:
      "方法（GET/POST…）+ 路径（/api/notes）+ 头（环境与格式信息）+ 体（数据）。响应同构：状态行 + 响应头 + 响应体。",
  },
  {
    question: "REST 风格里「删除第 3 篇文章」的正确请求是？",
    options: [
      "GET /api/delete-post?id=3",
      "DELETE /api/posts/3",
      "POST /api/posts/remove {id:3}",
      "GET /api/posts/3?delete=1",
    ],
    answerIndex: 1,
    explanation:
      "REST 把「操作」映射到「资源 + 方法」：/api/posts/3 是资源地址，DELETE 是动作。动词进方法，名词进路径。",
  },
  {
    question: "CORS 报错是谁抛出的？",
    options: [
      "服务器拒绝响应",
      "浏览器：收到响应但发现来源未获允许，拦截不给页面用",
      "前端框架",
      "DNS",
    ],
    answerIndex: 1,
    explanation:
      "服务器其实返回了数据，是浏览器出于同源策略把响应扣下了。所以「Postman 里正常、浏览器里报错」——Postman 没有同源策略。",
  },
  {
    question: "手写 fetchJSON 时，为什么 204 要特殊处理？",
    options: [
      "204 是错误状态码",
      "204 表示成功但无响应体，对空 body 调 res.json() 会抛解析错误",
      "204 会自动重定向",
      "没有必要特殊处理",
    ],
    answerIndex: 1,
    explanation:
      "res.json() 对空体会抛「Unexpected end of JSON input」。约定删除类接口返回 204，客户端就跳过解析。",
  },
  {
    question: "为什么 Express 接口必须再做一次服务端校验？",
    options: [
      "为了性能",
      "前端校验可以完全绕过（直接构造 HTTP 请求），服务端校验才是安全防线",
      "为了 SEO",
      "浏览器要求",
    ],
    answerIndex: 1,
    explanation:
      "curl、Postman 或恶意脚本都能绕过页面直接打接口。前端校验提升体验，服务端校验保证安全，两者缺一不可。",
  },
];

export function Chapter10() {
  return (
    <>
      <p>
        前端应用的边界终于来了：数据存在哪、谁来验证、别的应用怎么调用——答案都在服务器上。
        这一章的主线是<strong>一个笔记应用逐节长出完整的 CRUD</strong>：10.1 第一条 GET → 10.2 POST →
        10.4 PATCH/DELETE → 10.5 把重复四遍的样板代码封装成 fetchJSON。接口全部是课程站上的真实后端，
        每条请求都会出现在网络面板里。学完你将能够：
      </p>
      <StepList
        items={[
          <>10.1 拆出 HTTP 请求/响应的四要素，发出第一条真实 GET；</>,
          <>10.2 按 REST 风格发出 POST，用对状态码（201 / 400）；</>,
          <>10.3 读懂 Express 接口：路由、中间件、服务端校验；</>,
          <>10.4 用事件委托补齐 PATCH 与 DELETE（200 / 204）；</>,
          <><strong>10.5 手造 fetchJSON 封装</strong>（造轮子 ③），业务代码一行式；</>,
          <>10.6 说清同源策略与 CORS 的来龙去脉；</>,
          <><strong>实验 10：两步分别实操 10.5 / 10.2+10.4，全程核对网络面板</strong>。</>,
        ]}
      />
      <Callout tone="info" title="本章怎么跟练">
        10.1 会给你跟练页（单文件 HTML，粘进实验 10 的编辑器运行）。正文每一节往前推进一步：
        v1 GET → v2 POST → v3 CRUD → v4 fetchJSON 重构，后一节都建立在前一节的代码上。
        课程站的实验沙箱与接口<strong>同源</strong>，直接可跑；每条请求实时出现在实验区下方的网络面板里。
      </Callout>

      <H2>10.1 HTTP 四要素：一条报文的解剖 + 第一条真实 GET</H2>
      <p>
        第 1 章初见 HTTP 时只记了「请求-响应」形状。现在拆开看细节——以后你在网络面板里看到的每一行都有名字了：
      </p>
      <CodeBlock code={HTTP_SAMPLE} language="text" filename="http-message.txt" />
      <p>对照着发第一条真实请求。跟练页 v1：</p>
      <CodeBlock code={L1_GET} language="html" filename="lesson-v1.html" />
      <p>
        动手试：粘进实验 10 编辑器运行——笔记列表出现，状态栏显示 <code>HTTP 200 · 共 3 条</code>。
        打开实验区下方的<strong>网络面板</strong>，找到这条 <code>GET /api/notes</code>：
        方法、状态码、耗时都在——10.1 报文解剖里的每个字段，在这里都变成了实物。
      </p>
      <Table
        head={["方法", "语义", "典型状态码"]}
        rows={[
          [<><code>GET</code></>, "读资源，无副作用", "200"],
          [<><code>POST</code></>, "新建资源", "201（已创建）"],
          [<><code>PATCH</code></>, "部分修改资源", "200"],
          [<><code>DELETE</code></>, "删除资源", "204（成功无内容）"],
          [<><code>OPTIONS</code></>, "询问允许范围（CORS 预检）", "204"],
        ]}
      />

      <H2>10.2 REST 与 POST：状态码第一次「说话」</H2>
      <p>
        <strong>REST</strong> 是一套接口设计约定：<strong>名词进路径、动词进方法、状态码表达结果</strong>。
        <code>/api/notes</code> 是资源集合，<code>/api/notes/3</code> 是第 3 条资源——路径是名词，动作交给方法。
        给跟练页加一个表单，发出第一条 POST：
      </p>
      <CodeBlock code={L2_POST} language="html" filename="lesson-v2.html" />
      <p>
        动手试：粘入运行，写一条笔记保存——状态栏显示 <code>HTTP 201（新建成功）</code>，
        网络面板里多出一条 POST。再<strong>把 title 留空提交</strong>——服务器返回 <code>400</code>：
        校验在服务端做，前端提示只是善意。这两次交互里，状态码第一次替服务器「说话」。
      </p>

      <H2>10.3 Express：你调的接口是怎么写出来的</H2>
      <p>
        切到服务器视角。<strong>Express</strong> 是 Node.js 最流行的 Web 框架，
        课程站的 <code>/api/notes</code> 就是它的同款——读完这段，接口对你不再神秘：
      </p>
      <CodeBlock code={EXPRESS_SAMPLE} language="javascript" filename="server.js" />
      <p>
        三个关键概念：路由（<code>app.get/post</code> 把「方法+路径」映射到处理函数——10.1 的四要素在服务端的镜像）；
        中间件（<code>express.json()</code> 在请求到达处理函数前先加工一道）；
        服务端校验（POST 里的 if——10.2 你试出来的 400 就来自这里，<strong>它才是真正的安全防线</strong>）。
        「篇末落地三」你会在本机把这份代码真的跑起来。
      </p>

      <H2>10.4 PATCH 与 DELETE：事件委托补齐 CRUD</H2>
      <p>
        还差「改」和「删」。路径里的 <code>:id</code> 是<strong>路由参数</strong>——每条笔记一个资源地址；
        事件处理继续用第 4 章的事件委托（一个监听器管住所有按钮）。在 10.2 跟练页上升级渲染函数、加委托监听器：
      </p>
      <CodeBlock code={L3_CRUD} language="html" filename="lesson-v3.html" />
      <p>
        动手试：粘入运行（load 里记得把拉到的数据存进 <code>notes</code> 缓存），点「标为完成」→
        网络面板出现 <code>PATCH</code> 且状态码 200；点「删除」→ <code>DELETE</code> 且状态码
        <strong>204</strong>（成功但无响应体——记住它，10.5 要用它）。
        到这里 CRUD 四个动词全部到齐，但每个操作都在重复「设 header、查 res.ok、解析 JSON」——该封装了。
      </p>

      <H2>10.5 先手造：fetchJSON 封装</H2>
      <p>
        <BuildBadge>造轮子 ③</BuildBadge>
        10.2/10.4 的四段请求代码几乎一样——这就是封装的信号。把它们抽成一个函数，业务代码从此只剩一行：
      </p>
      <CodeBlock code={FETCHJSON_SAMPLE} language="javascript" filename="fetch-json.js" />
      <p>
        动手试：到实验 10 步骤①把这个封装补全（一个 TODO），用三个按钮验收它能同时处理
        成功（JSON）、空内容（204）与失败（throw）。
        这个 20 行的函数会在第 11 章再升级一次（加 Authorization 头与 401 统一处理）——
        造过轮子，才知道工业级的轮子（axios、TanStack Query）替你做了什么。
      </p>

      <H2>10.6 CORS：跨域为什么会报错</H2>
      <p>
        浏览器的<strong>同源策略</strong>：默认禁止页面读取「不同源」的响应（协议、域名、端口任一不同即不同源）。
        这是安全机制——没有它，任何网页都能偷读你登录过的银行页面。开发期前后端分开跑
        （Vite 5173、Express 3000）恰好构成跨域，于是就有了著名的红色 CORS 报错：
      </p>
      <CodeBlock code={CORS_EXPLAIN} language="bash" filename="cors-flow.txt" />
      <KVTable
        head={["解决方式", "做法", "适用"]}
        rows={[
          { k: "服务端开 CORS", v: "后端加 cors 中间件或手动写 Access-Control-Allow-Origin 头", v2: "接口明确要给多方使用" },
          { k: "开发代理", v: "Vite 的 server.proxy 把 /api 转发到后端——请求变成同源", v2: "开发期首选（第 11 章 11.1 实操）" },
          { k: "同源部署", v: "上线时前后端放在同一域名下（或反向代理）", v2: "生产环境常规形态" },
        ]}
      />
      <Callout tone="info" title="本课程实验的巧妙之处">
        课程站的实验沙箱与 <code>/api/*</code> 接口同源，所以你在实验里不会遇到 CORS——
        而「篇末落地三」会让你在本机亲手制造并修复一次 CORS 报错，把这个知识点焊牢。
      </Callout>

      <H2>10.7 实验 10：真实 CRUD 全流程</H2>
      <p>
        两个步骤对应正文小节：① 10.5 fetchJSON 封装（含 10.1 的 GET 验证按钮）→
        ② 10.2/10.4 完整 CRUD（用 10.5 的封装）。每完成一个操作就去网络面板核对状态码：
      </p>
      <Playground experiment={EXPERIMENT_10} />
      <Callout tone="info" title="把状态码抄在笔记本上">
        做完后回到步骤②，把你触发过的每条请求（GET/POST/PATCH/DELETE）与状态码（200/201/204/400）整理成一张表——
        下一章的鉴权流程、项目三的联调实验都依赖这张底表。
      </Callout>

      <H2>10.8 AI 产出精读：后端代码的评审清单</H2>
      <p>
        让 AI 生成 Express 接口，逐条核对这份清单——前两条是最常被漏掉的：
      </p>
      <Table
        head={["检查项", "为什么"]}
        rows={[
          [<><code>express.json()</code> 中间件</>, "没加它，POST 的 req.body 是 undefined——最高频的新手事故"],
          [<><strong>服务端参数校验</strong></>, "前端校验可被绕过；400 响应应说明哪里错了（10.2 你亲手触发的就是它）"],
          [<>状态码语义</>, "新建 201、删除 204、找不到 404、参数错 400、服务端崩 500——AI 有时全用 200，要追问"],
          [<><code>/:id</code> 路由参数</>, "req.params.id 是字符串！与数字 id 比较前要 Number() 转换（10.4 的 find 里我们转过）"],
          [<>错误兜底路由</>, "app.use((req,res)=>res.status(404)…) 让未知路径也有明确响应"],
        ]}
      />
      <Callout tone="ai" title="追问模板">
        「请给出每个接口的失败场景清单：参数缺失、id 不存在、非法 JSON 各返回什么状态码与响应体？」
        ——让 AI 自己先把边界情况说清，比事后修补便宜十倍。
      </Callout>

      <H2>10.9 自测</H2>
      <Quiz id="quiz-ch10" questions={QUIZ} />
    </>
  );
}
