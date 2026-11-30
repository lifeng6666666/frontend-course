"use client";

import { Callout, H2, KVTable, StepList, Table } from "@/components/course/blocks";
import { CodeBlock } from "@/components/course/code-block";
import { Playground } from "@/components/course/playground";
import { Quiz } from "@/components/course/quiz";
import { EXPERIMENT_11 } from "@/lib/course/experiments";

/* ---------------- 11.1 开发代理与环境变量（概念 + 配置） ---------------- */

const PROXY_SAMPLE = `// vite.config.ts —— 开发代理：让前端请求"看起来"同源
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",  // 后端地址
        changeOrigin: true,
      },
    },
  },
});

// 前端代码里永远写相对路径：fetch("/api/notes")
// 浏览器把请求发给 Vite（同源）→ Vite 转发给 Express → 响应原路返回
// CORS 在开发期被代理"绕开"，生产环境再用同源部署或服务端 CORS 正规解决`;

const ENV_SAMPLE = `# .env.local —— 环境变量：配置与代码分离
VITE_API_BASE=/api            # Vite 约定：VITE_ 前缀的变量才会暴露给前端代码

// 代码里：
const res = await fetch(import.meta.env.VITE_API_BASE + "/notes");

// 三条纪律：
// 1. 密钥绝不放进 VITE_ 变量——它会打进前端产物，任何用户都能看到
//    （真正的密钥只存在于后端环境变量里）
// 2. .env 文件必须写进 .gitignore（.env.example 提交模板）
// 3. 接口地址配置化，换环境（开发/测试/生产）不改代码`;

/* ---------------- 11.2 JWT 签发流程 ---------------- */

const JWT_FLOW = `登录流程的完整时序：

① 前端 POST /api/auth/login { username, password }
② 服务端验证（查库 + 比对哈希），通过 → 签发 JWT：
     header  { "alg": "HS256", "typ": "JWT" }        算法声明
     payload { "sub": "demo", "exp": 1735689600 }    用户信息 + 过期时间
     signature  HMAC-SHA256(header.payload, 服务端密钥)   防伪造
③ 前端保存 Token（本课程用 localStorage）
④ 之后每个受保护请求都带：Authorization: Bearer <token>
⑤ 服务端校验签名与过期时间 → 通过则处理业务；失败返回 401`;

/* ---------------- 11.3 跟练页 v1：登录换 Token ---------------- */

const L1_LOGIN = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>JWT 第一步：登录换取 Token</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 32px auto; padding: 0 16px; color: #1f2937; }
    input { padding: 10px 12px; border: 1px solid #d1d5db; border-radius: 8px; width: 180px; margin-right: 8px; }
    button { padding: 10px 18px; border-radius: 8px; border: none; background: #059669; color: #fff; cursor: pointer; }
    pre { background: #0f172a; color: #e2e8f0; padding: 14px; border-radius: 10px; font-size: 12.5px; white-space: pre-wrap; min-height: 80px; }
    .tip { color: #6b7280; font-size: 13px; }
  </style>
</head>
<body>
  <h2>登录 <span class="tip">（演示账号：demo / demo123）</span></h2>
  <form id="f">
    <input id="user" placeholder="用户名" value="demo" />
    <input id="pass" type="password" placeholder="密码" value="demo123" />
    <button>登录</button>
  </form>
  <pre id="out">（登录结果会打印在这里）</pre>

  <script>
    // 课程站的真实登录接口：POST /api/auth/login
    // 凭证正确 → 服务器签发一个 JWT（三段式的字符串）
    const out = document.getElementById("out");

    document.getElementById("f").addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: document.getElementById("user").value,
            password: document.getElementById("pass").value,
          }),
        });
        if (!res.ok) throw new Error("HTTP " + res.status);   // 密码错 → 401（4.6 坑 1）
        const data = await res.json();

        localStorage.setItem("token", data.token);            // 存 Token（11.8 会讲取舍）

        // JWT 没有魔法：它只是三段 Base64，前两段可以直接解开看
        const parts = data.token.split(".");
        const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
        out.textContent =
          "登录成功，拿到 JWT：\\n" +
          data.token.slice(0, 40) + "…\\n\\n" +
          "它有三段（用 . 分隔）：\\n" +
          "  第 1 段 HEADER（算法声明）\\n" +
          "  第 2 段 PAYLOAD（内容）：" + JSON.stringify(payload) + "\\n" +
          "  第 3 段 SIGNATURE（签名，防伪造）";
      } catch (err) {
        out.textContent = "登录失败：" + err.message + "\\n提示：换一个密码试试（比如 demo456），观察 401。";
      }
    });
  </script>
</body>
</html>
`;

/* ---------------- 11.4 跟练页 v2：带 Token 调受保护接口 ---------------- */

const L2_ME = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>JWT 第二步：带着 Token 调受保护接口</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 640px; margin: 32px auto; padding: 0 16px; color: #1f2937; }
    button { padding: 10px 16px; border-radius: 8px; border: 1px solid #d1d5db; background: #fff; cursor: pointer; margin: 4px 8px 4px 0; }
    pre { background: #0f172a; color: #e2e8f0; padding: 14px; border-radius: 10px; font-size: 12.5px; white-space: pre-wrap; min-height: 100px; }
  </style>
</head>
<body>
  <h2>受保护接口 /api/me</h2>
  <button id="no-token">① 不带 Token 请求</button>
  <button id="with-token">② 带 Token 请求</button>
  <button id="bad-token">③ 带伪造 Token 请求</button>
  <pre id="out">先去第①步登录拿 Token，再回到这里做实验。（如果直接做②会失败——顺序就是真实用户的顺序）</pre>

  <script>
    const out = document.getElementById("out");

    async function callMe(withHeader) {
      const headers = {};
      const token = localStorage.getItem("token");
      if (withHeader === "with" && token) {
        // 关键一行：Authorization 头 + Bearer 方案——所有受保护接口都认它
        headers.Authorization = "Bearer " + token;
      }
      if (withHeader === "bad") {
        // 把签名段篡改两位，模拟伪造——服务器重算签名对不上就露馅
        const parts = token.split(".");
        parts[2] = parts[2].slice(0, -2) + "xx";
        headers.Authorization = "Bearer " + parts.join(".");
      }
      const res = await fetch("/api/me", { headers: headers });
      out.textContent =
        "请求头：" + (headers.Authorization ? "Authorization: Bearer …" : "（无）") + "\\n" +
        "状态码：" + res.status + "\\n";
      if (res.ok) {
        out.textContent += "响应体：" + JSON.stringify(await res.json(), null, 2);
      } else {
        out.textContent += "响应体：" + JSON.stringify(await res.json());
      }
    }

    document.getElementById("no-token").onclick = () => callMe("no");
    document.getElementById("with-token").onclick = () => callMe("with");
    document.getElementById("bad-token").onclick = () => callMe("bad");
  </script>
</body>
</html>
`;

/* ---------------- 11.4 authFetch：把手写流程封装起来 ---------------- */

const JWT_SAMPLE = `// 把 11.4 的手写流程封装成 authFetch：自动带 Token、统一处理 401
let token = localStorage.getItem("token");

async function authFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers ?? {}),
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
  });

  if (res.status === 401) {
    // Token 过期/无效：清掉本地凭证，交还登录页
    localStorage.removeItem("token");
    token = null;
    location.hash = "#/login";
    throw new Error("登录已过期，请重新登录");
  }
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.status === 204 ? null : res.json();   // 10.5 fetchJSON 的全部纪律都在
}`;

const QUIZ = [
  {
    question: "开发期「代理」解决跨域的原理是？",
    options: [
      "修改了后端代码",
      "浏览器把请求发给同源的开发服务器，由它转发给后端——浏览器视角根本不存在跨域",
      "关闭了浏览器安全机制",
      "修改了 hosts 文件",
    ],
    answerIndex: 1,
    explanation:
      "同源策略只约束浏览器行为。Vite 作为中间人转发请求，前后端代码都不用改——这是开发期最优雅的方案。",
  },
  {
    question: "JWT 的第三段（签名）的作用是？",
    options: [
      "加密 payload 不让用户看到",
      "防伪造：服务端用密钥重算签名比对，改过任何一个字都会对不上",
      "压缩数据",
      "标记来源 IP",
    ],
    answerIndex: 1,
    explanation:
      "注意：JWT 是签名不是加密——payload 是 Base64，谁都能解开看（11.3 节你就解过）。签名保证的是「内容未被篡改」，机密内容不要放 payload。",
  },
  {
    question: "Token 放 localStorage 与放 HttpOnly Cookie 的取舍，正确的是？",
    options: [
      "localStorage 完全没有风险",
      "localStorage 读取方便但易受 XSS 窃取；HttpOnly Cookie JS 读不到、天然防 XSS，但要配 CSRF 防护",
      "Cookie 已经淘汰",
      "两者完全等价",
    ],
    answerIndex: 1,
    explanation:
      "工程上的经典权衡：XSS 风险 vs CSRF 风险。课程实验用 localStorage 便于教学演示；生产系统通常 HttpOnly Cookie + CSRF Token。",
  },
  {
    question: "VITE_ 前缀的环境变量为什么不能放密钥？",
    options: [
      "变量名太长",
      "Vite 会把 VITE_ 变量直接打进前端构建产物——任何用户打开浏览器源码都能看到",
      "系统限制",
      "加密会失败",
    ],
    answerIndex: 1,
    explanation:
      "前端代码最终跑在用户浏览器里，没有秘密可言。密钥只放在后端环境变量中，前端通过调用后端接口间接使用。",
  },
  {
    question: "用户报告「刷新后退出登录了」，最可能的原因是？",
    options: [
      "服务器挂了",
      "Token 只存在内存变量里没持久化；应存 localStorage（或 Cookie），刷新后先读再挂到请求头",
      "JWT 过期时间设太长",
      "代理配置错误",
    ],
    answerIndex: 1,
    explanation:
      "内存变量随页面刷新清空。登录态属于「跨刷新存活」的数据，必须持久化——项目三复盘的追问一就是这个案例。",
  },
];

export function Chapter11() {
  return (
    <>
      <p>
        接口能通了（第 10 章），真实联调还有三关：<strong>环境关</strong>（开发期代理与配置）、
        <strong>安全关</strong>（登录与鉴权）、<strong>交付关</strong>(构建与部署)。
        安全关是本章的主线：<strong>先手写一次「登录 → 拿 Token → 调受保护接口」的完整流程，
        再把它封装成 authFetch</strong>——与第 10 章 fetchJSON 的封装一脉相承。学完你将能够：
      </p>
      <StepList
        items={[
          <>11.1 配置 Vite 开发代理与环境变量，并记住密钥的纪律；</>,
          <>11.2 解释 JWT 的三段结构与签发流程；</>,
          <>11.3 跟练 v1：真实登录，亲手拆开 JWT 看里面装了什么；</>,
          <>11.4 跟练 v2：带 Token 调受保护接口，经历 401 / 200 / 伪造 401 三种结局，封装成 authFetch；</>,
          <>11.5 补全加载态闭环：空态与竞态；</>,
          <>11.6 理解构建产物与部署形态；</>,
          <><strong>实验 11：两步分别实操 11.3 / 11.4，全程核对网络面板</strong>。</>,
        ]}
      />
      <Callout tone="info" title="本章怎么跟练">
        两段跟练页都用课程站的真实鉴权接口：11.3 的登录页、11.4 的受保护接口页，分别对应实验 11 的
        步骤①②（全选覆盖后点「运行」）。演示账号 demo / demo123。每条请求实时出现在网络面板里——
        登录的 POST、受保护请求的 401/200 都要亲手核对。改坏了点「重置本步」。
      </Callout>

      <H2>11.1 开发代理与环境变量</H2>
      <p>
        10.6 节说过开发期跨域用代理最优雅——配置只有五行：
      </p>
      <CodeBlock code={PROXY_SAMPLE} language="javascript" filename="vite.config.ts" />
      <p>
        环境变量则解决「换环境不改代码」：接口地址、开关都写进 <code>.env</code> 文件：
      </p>
      <CodeBlock code={ENV_SAMPLE} language="bash" filename="env.md" />
      <Callout tone="warn" title="安全红线">
        <strong>任何前端可见的配置都不是秘密。</strong>VITE_ 变量会原样打进产物，用户在浏览器里全能看到。
        密钥只属于后端。评审 AI 生成的代码时，看到前端代码里出现 API Key，直接判不合格。
      </Callout>

      <H2>11.2 JWT：从登录到受保护接口的完整时序</H2>
      <p>
        HTTP 本身「无状态」——服务器不记得你是谁。传统方案是 Session（服务端存状态，Cookie 带编号）；
        移动互联网时代更流行 <strong>JWT（JSON Web Token）</strong>：登录后服务器签发一个自带信息、防伪造的字符串，
        之后每个请求带着它，服务器验证签名即可，<strong>无需存会话</strong>。整条链路五步：
      </p>
      <CodeBlock code={JWT_FLOW} language="text" filename="jwt-flow.txt" />
      <p>
        五步里前端的职责只有三件：<strong>③ 存 Token、④ 每个请求带上它、⑤ 拿到 401 就退回登录</strong>。
        接下来两节把这三件事各写一遍真代码。
      </p>

      <H2>11.3 跟练 v1：登录换取 Token，亲手拆开 JWT</H2>
      <p>
        第一段真实代码。演示账号 demo / demo123，登录接口是课程站上真实运行的
        <code>POST /api/auth/login</code>：
      </p>
      <CodeBlock code={L1_LOGIN} language="html" filename="lesson-login.html" />
      <p>
        动手试：粘进实验 11 步骤①运行，点「登录」——控制台输出区展开 JWT 的三段结构，
        PAYLOAD 里能看到用户名与过期时间。<strong>再把密码改成 demo456 登录</strong>：
        网络面板里出现一条 401——服务器拒绝签发，catch 分支接住了它。
        顺带记住一个事实：JWT 是<strong>签名</strong>不是<strong>加密</strong>，payload 谁都能解开看，
        机密内容不能放进去。
      </p>

      <H2>11.4 跟练 v2：受保护接口的三种结局，封装成 authFetch</H2>
      <p>
        第二段真实代码。受保护接口 <code>/api/me</code> 只认 <code>Authorization: Bearer &lt;token&gt;</code> 头。
        一次体验三种结局——不带 Token、带真 Token、带伪造 Token：
      </p>
      <CodeBlock code={L2_ME} language="html" filename="lesson-me.html" />
      <p>
        动手试：粘进实验 11 步骤②运行（先完成步骤①拿到 Token）。三个按钮依次点：
        <strong>401 → 200 → 401</strong>。第三种结局最有意思：签名段被改了两位，
        服务器重算签名对不上——JWT 的防伪造就在这一步生效。
      </p>
      <p>
        三种结局都见过之后，把手写流程封装起来（第 10 章 fetchJSON 的升级版）：
      </p>
      <CodeBlock code={JWT_SAMPLE} language="javascript" filename="auth-fetch.js" />
      <p>
        <code>authFetch</code> 做了三件事：自动挂 Authorization 头（11.2 的第④步）、
        401 统一清理凭证并跳回登录（第⑤步）、其余沿用 fetchJSON 的纪律。业务代码从此不再关心鉴权细节。
      </p>

      <H2>11.5 加载态的完整闭环：五种分支</H2>
      <p>
        第 4 章的三状态（加载/成功/错误）在真实项目里还要补两个分支：
        <strong>空态</strong>（请求成功但没数据——「暂无内容」也是 UI）与
        <strong>慢请求的竞态</strong>（用户连续切换筛选，先发的请求后到，会覆盖新数据——处理办法是记录请求序号或直接 abort 旧请求）。
        五种分支，每一种都要有界面回应。
      </p>

      <H2>11.6 构建与部署</H2>
      <p>
        <code>npm run build</code> 产出 dist/ 静态文件后，部署形态按后端有无分两类：
      </p>
      <KVTable
        head={["形态", "内容", "典型平台"]}
        rows={[
          { k: "纯静态托管", v: "dist/ 直接扔给静态服务器（无后端逻辑，接口来自第三方）", v2: "GitHub Pages、Netlify、Vercel、对象存储 + CDN" },
          { k: "Node 服务器", v: "Express 同时托管静态文件与 /api 接口（落地三的同款架构）", v2: "VPS、容器、Serverless 函数" },
          { k: "前后端分离部署", v: "前端静态 + 后端 API 独立域名，需正式配置 CORS 或网关", v2: "中大型项目" },
        ]}
      />

      <H2>11.7 实验 11：真实鉴权全流程</H2>
      <p>
        两个步骤对应正文小节：① 11.3 登录换 Token（拆 JWT、看 401）→
        ② 11.4 受保护接口的三种结局（401 / 200 / 伪造 401）：
      </p>
      <Playground experiment={EXPERIMENT_11} />

      <H2>11.8 AI 产出精读：鉴权代码的三个必查点</H2>
      <Table
        head={["必查点", "典型事故"]}
        rows={[
          [<><strong>Token 持久化</strong></>, "只存内存变量，刷新即丢登录态（自测第 5 题的案例；11.3 我们存的是 localStorage）"],
          [<><strong>401 的统一处理</strong></>, "每个接口自己 try/catch 401，代码重复且行为不一致；应收敛在 authFetch 里（11.4 的做法）"],
          [<><strong>密码明文传输/存储</strong></>, "生产必须 HTTPS + 服务端 bcrypt 哈希存储；课程接口用演示账号，真实项目绝不如此"],
        ]}
      />
      <Callout tone="ai" title="追问模板">
        「请补全鉴权方案的边界情况：Token 过期时怎么无感刷新？多个标签页同时登录态变化怎么同步？
        登出时除了清 Token 还要清理什么？」——把安全细节逼出来，而不是默认 AI 写的就是安全的。
      </Callout>

      <H2>11.9 自测</H2>
      <Quiz id="quiz-ch11" questions={QUIZ} />
    </>
  );
}
