"use client";

import { Callout, DevNote, H2, KVTable, StepList, Table } from "@/components/course/blocks";
import { CodeBlock } from "@/components/course/code-block";
import { TerminalLab } from "@/components/course/terminal-lab";
import { Quiz } from "@/components/course/quiz";

/* ---------------- 5.1 痛点现场：可运行的「全局作用域冲突」演示页 ---------------- */

const COLLISION_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <title>单文件的第一个坑：全局作用域</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 560px; margin: 28px auto; padding: 0 16px; color: #1f2937; line-height: 1.7; }
    button { padding: 8px 16px; border-radius: 8px; border: 1px solid #d1d5db; background: #fff; cursor: pointer; }
    #out { margin-top: 12px; padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; min-height: 24px; }
  </style>
</head>
<body>
  <h2>两个「文件」共处一页</h2>
  <p>假设下面两个 &lt;script&gt; 是两个独立文件：utils.js 做环境检查，cart.js 管购物车。它们都定义了 init()。</p>
  <button id="btn">初始化页面</button>
  <p id="out">（还没初始化）</p>

  <!-- 文件 1：utils.js -->
  <script>
    function init() {
      document.getElementById("out").textContent = "utils.js：环境检查完毕 ✓";
    }
    console.log("utils.js 加载完成，注册了 init()");
  </script>

  <!-- 文件 2：cart.js -->
  <script>
    function init() {
      document.getElementById("out").textContent = "cart.js：购物车已就绪——utils.js 被我悄悄覆盖了";
    }
    console.log("cart.js 加载完成，重新注册了 init()");
  </script>

  <script>
    // 页面自己的代码：点击按钮时调用 init()
    document.getElementById("btn").addEventListener("click", () => init());
  </script>
</body>
</html>
`;

/* 5.2 模块对照（真实工程里的多文件写法） */

const MOD_SAMPLE = `<!-- 单文件时代：三个 script 共享同一个全局作用域，谁先谁后靠人肉保证 -->
<script src="utils.js"></script>
<script src="cart.js"></script>

<!-- 模块时代：每个文件一个独立作用域，依赖关系写在代码里 -->
<script type="module">
  import { formatPrice } from "./utils/format.js";
  import { addToCart } from "./cart.js";
</script>

// utils.js 里必须主动「导出」：export function formatPrice(...) {...}
// cart.js 里才能「导入」：import { formatPrice } from "./utils/format.js"`;

/* 5.4 package.json 解剖 */

const PKG_SAMPLE = `{
  "name": "task-app",
  "scripts": {
    "dev": "vite",                        // npm run dev → 启动开发服务器
    "build": "tsc -b && vite build"       // npm run build → 类型检查 + 打包
  },
  "dependencies": {
    "react": "^19.1.0"                    // ^19.1.0 = 接受 19.x.x 的更新，锁住大版本
  },
  "devDependencies": {
    "vite": "^6.3.5"                      // 只在开发期用的工具
  }
}`;

/* 5.7 Git 三板斧 */

const GIT_BASIC = `git init                       # 让这个目录变成 Git 仓库（只需一次）
git add .                      # 把当前所有改动放进「暂存区」
git commit -m "完成响应式作品集"  # 存档：以后随时可以回到这个时刻
git log --oneline              # 查看存档历史`;

/* 5.9 AI 产出精读 */

const QUIZ = [
  {
    question: "5.1 节演示里，点按钮执行的是哪个 init()？",
    options: [
      "先定义的 utils.js 的 init()",
      "后定义的 cart.js 的 init()——后者覆盖了前者，因为它们共享同一个全局作用域",
      "两个都会执行",
      "浏览器报错，都不执行",
    ],
    answerIndex: 1,
    explanation:
      "经典 script 声明的函数都挂在全局对象上，同名函数后者覆盖前者。模块化（每个文件独立作用域）正是为根治这类冲突而生。",
  },
  {
    question: "package.json 里的 scripts 字段是干什么的？",
    options: [
      "声明网页里要加载的脚本文件",
      "把常用命令起短名字：npm run dev 实际执行的是 scripts.dev 的内容",
      "列出项目的所有源码文件",
      "存放接口地址",
    ],
    answerIndex: 1,
    explanation:
      "scripts 是项目命令的别名表。除了 dev/build/preview，你也可以加 \"lint\": \"eslint .\" 之类的自定义命令。",
  },
  {
    question: "dependencies 与 devDependencies 的区别是？",
    options: [
      "一个是官方包，一个是第三方包",
      "前者运行时需要（会被打进产物），后者只在开发期用（如构建工具、类型包）",
      "前者免费，后者收费",
      "没有区别",
    ],
    answerIndex: 1,
    explanation:
      "react 是 dependencies；vite、typescript 是 devDependencies。装错位置一般不影响本地开发，但会影响生产安装体积。",
  },
  {
    question: "HMR（热模块替换）和「手动刷新页面」的区别是？",
    options: [
      "没有区别，只是自动刷新",
      "HMR 只替换被修改的模块并保留应用状态（输入框内容、当前路由都不丢）",
      "HMR 只在生产环境生效",
      "HMR 需要重启服务器",
    ],
    answerIndex: 1,
    explanation:
      "整页刷新会丢掉所有运行时状态；HMR 做最小替换。改个弹窗样式不用重新走完「下单流程」才能看效果——这是开发体验的关键差异。",
  },
  {
    question: "npm run build 之后 dist/ 里的文件为什么都带哈希后缀（如 app.3f9c2a.js）？",
    options: [
      "加密保护代码",
      "内容一变文件名就变，让 CDN 和浏览器放心地长期缓存；没变的文件继续用缓存",
      "防止用户复制代码",
      "压缩需要",
    ],
    answerIndex: 1,
    explanation:
      "这是「内容哈希」缓存策略：文件名 = 内容指纹。改版后新文件名强制缓存失效，未改动的依赖继续命中缓存。",
  },
];

export function Chapter5() {
  return (
    <>
      <p>
        前四章的代码都活在「一个文件」里：打开、编辑、点运行就能看结果。真实项目动辄上百个文件、几十个依赖，
        必须有工具链来管理。这一章的主线只有一条：<strong>把一个单文件页面，一步步升级为标准 Vite 工程</strong>——
        每一节向前推进一步，实验 5 的终端回放与虚拟文件树就是这趟升级的全程录像。学完你将能够：
      </p>
      <StepList
        items={[
          <>5.1 在可运行示例里亲眼看见单文件的「全局作用域冲突」；</>,
          <>5.2 用 import / export 写出模块化对照版；</>,
          <>5.3 / 5.4 / 5.5 跟着终端回放走完 create → install → dev 三步，读懂 HMR 日志；</>,
          <>5.6 在虚拟文件树里读懂 index.html → main.tsx → App.tsx 加载链；</>,
          <>5.7 掌握 Git 三板斧；</>,
          <><strong>实验 5：四组任务分别实操上面 5.3~5.6 节的内容</strong>。</>,
        ]}
      />
      <Callout tone="info" title="本章怎么跟练">
        本章的「跟练页」比较特殊：5.1 节的可运行示例粘进实验 5 之外的编辑器跑不了——实验 5 是终端回放 +
        虚拟文件树。跟练方法：正文每讲一步，就到实验 5 里找到<strong>回放的对应段落</strong>（① 创建工程 /
        ② 安装依赖 / ③ 启动开发服务器）或<strong>文件树里的对应文件</strong>，亲手点开、逐行核对。
        5.1 的演示页可以直接粘进实验 4 的编辑器运行（它不依赖工程化）。
      </Callout>

      <H2>5.1 痛点现场：全局作用域冲突（可运行）</H2>
      <p>
        单文件的天花板不是「文件大」，而是<strong>所有经典 script 共享一个全局作用域</strong>。
        下面这个跟练页把它演成了一场事故——两个「文件」都定义了 init()：
      </p>
      <CodeBlock code={COLLISION_HTML} language="html" filename="collision.html" />
      <p>
        动手试：把这段粘进<strong>实验 4</strong> 的编辑器运行（选任一步骤，全选覆盖），点「初始化页面」——
        你预期的 utils.js 环境检查，实际执行的是 cart.js：<strong>后加载的文件悄悄覆盖了先加载的</strong>。
        再去控制台面板看两行加载日志，同名函数谁最后定义谁生效。
        动手修：把文件 2 的 <code>function init()</code> 改名 <code>function initCart()</code>，按钮行为恢复正常——
        但如果这两个文件是同事各写各的呢？靠人肉改名，项目一大必然崩。
      </p>
      <KVTable
        head={["单文件的三个天花板", "表现"]}
        rows={[
          { k: "命名冲突", v: "所有 script 共享全局作用域，两个文件定义同名函数就打架（5.1 已亲眼所见）" },
          { k: "加载顺序脆弱", v: "utils.js 必须写在 cart.js 前面，全靠人肉记忆，HTML 里 30 个 script 就是灾难" },
          { k: "无法复用", v: "想把购物车逻辑搬去另一个页面，只能复制粘贴，改一处忘一处" },
        ]}
      />

      <H2>5.2 模块：import / export，冲突的根治方案</H2>
      <p>
        模块（ES Modules）的思路：每个文件自带<strong>独立作用域</strong>，想给别人用必须主动 <code>export</code>，
        想用别人必须显式 <code>import</code>——依赖关系从「文件排列顺序」变成「写在代码里」：
      </p>
      <CodeBlock code={MOD_SAMPLE} language="html" filename="modules.html" />
      <Callout tone="info" title="为什么本节不能在线运行">
        模块要拆成多个真实文件才有意义，而实验编辑器每次只跑一个单文件——这正是单文件的局限本身。
        真实工程里的多文件形态，马上在 5.3 节的虚拟文件树里逐个打开看。第 7 章起所有 React 实验的
        <code>import React, {"{ useState }"} from "react"</code>，用的就是这套机制（由沙箱预转译）。
      </Callout>

      <H2>5.3 npm create vite：一行命令生成工程</H2>
      <p>
        工程不必手工搭。<strong>Vite</strong>（法语「快」，读 /vit/）官方提供了脚手架命令，
        一行生成带完整配置的标准工程。打开<strong>实验 5</strong>，看回放<strong>第 1 段</strong>：
      </p>
      <CodeBlock
        code={`npm create vite@latest task-app -- --template react-ts
# 交互式询问：项目名（task-app）、框架（React）、语言（TypeScript）
# 然后输出：◆ Scaffolding project in ./task-app...
#          └─ Done. Now run: cd task-app → npm install → npm run dev`}
        language="bash"
        filename="step1-create.sh"
      />
      <p>
        这条命令做了一件事：把一个<strong>已经配置好的空工程</strong>复制进 task-app/ 目录。
        生成物在回放里看不见全貌——去实验 5 的<strong>虚拟文件树</strong>点开 <code>index.html</code>、
        <code>src/main.tsx</code>、<code>package.json</code>，它们就是 5.6 节的主角。
      </p>

      <H2>5.4 npm install：按说明书装依赖（终端段②）</H2>
      <p>
        回放<strong>第 2 段</strong>：<code>npm install</code>。<strong>npm</strong> 是 Node.js 的包管理器——
        一个装着 200 多万个开源包的仓库 + 一条安装命令。它装什么、装哪个版本，唯一的依据是工程说明书
        <code>package.json</code>：
      </p>
      <CodeBlock code={PKG_SAMPLE} language="json" filename="package.json" />
      <p>
        安装结果 <code>added 152 packages in 18s</code>：react 自己只算一两个包，
        其余 150 个是 react 的依赖的依赖——npm 沿着说明书<strong>递归安装整棵依赖树</strong>，
        全部落进 node_modules/ 目录。到文件树里点开 <code>package.json</code> 对照本节代码。
      </p>
      <KVTable
        head={["命令", "作用", "记忆点"]}
        rows={[
          { k: "npm install", v: "按 package.json 装好所有依赖到 node_modules", v2: "新机器 / 新同事克隆项目后第一条命令" },
          { k: "npm run dev", v: "执行 scripts 里的 dev", v2: "开发期常驻终端" },
          { k: "npm run build", v: "打包产出 dist/ 目录", v2: "产物才是真正部署上线的文件" },
          { k: "npm install <pkg>", v: "安装新依赖并写入 package.json", v2: "加 --save-dev 进 devDependencies" },
        ]}
      />
      <Callout tone="info" title="版本号 ^19.1.0 的含义">
        语义化版本 = 大版本.小版本.补丁（19.1.0）。前缀 <code>^</code> 表示「接受 19.x.x 内的更新」。
        精确锁版本靠 package-lock.json——它记录每个依赖的精确版本，团队协作与部署环境靠它保证「装的都一样」。
      </Callout>

      <H2>5.5 npm run dev：开发服务器与 HMR（终端段③）</H2>
      <p>
        回放<strong>第 3 段</strong>：<code>npm run dev</code>。Vite 同时扮演两个角色，
        这一段终端日志里能看全第一个：
      </p>
      <StepList
        items={[
          <><strong>开发期：开发服务器。</strong>日志里的 <code>VITE ready in 312 ms</code> 与
          <code>Local: http://localhost:5173/</code> 就是它——浏览器请求哪个模块才即时编译哪个，
          所以项目再大启动也快。它还内置 <strong>HMR（热模块替换）</strong>：改代码保存后，浏览器只替换改动的模块，
          <strong>页面状态不丢、不整页刷新</strong>。</>,
          <><strong>交付期：构建工具。</strong><code>npm run build</code> 把上百个源文件打包、压缩、
          加上内容哈希，产出可部署的 dist/ 目录（第 11 章部署时用）。</>,
        ]}
      />
      <p>
        回放最后一行的 <code>hmr update /src/App.tsx</code> 就是 HMR 的现场：修改文件保存 →
        Vite 推送补丁给浏览器 → 界面即时更新，终端只打一行日志。一句话总结分工：
        <strong>开发看 Vite，部署看 dist</strong>——你平时 90% 的时间活在开发服务器里。
      </p>

      <H2>5.6 读懂工程三件套：index.html → main.tsx → App.tsx</H2>
      <p>
        5.3 生成的文件里，只有三个需要立刻读懂。到文件树里依次点开，跟着下面这条<strong>加载链</strong>走：
      </p>
      <StepList
        items={[
          <><strong>index.html</strong>：整个工程唯一的 HTML，body 里只有一个空挂载点
          <code>&lt;div id="root"&gt;</code> 和一行 <code>&lt;script type="module" src="/src/main.tsx"&gt;</code>——
          对应第 1 章「三件套」里的结构层。</>,
          <><strong>src/main.tsx</strong>：JS 入口。<code>createRoot(document.getElementById("root")).render(&lt;App /&gt;)</code>
          把组件挂进挂载点——第 4 章 DOM 查询 + 第 5 章模块 import 在这里会合。</>,
          <><strong>src/App.tsx</strong>：第一个组件。里面有一个 <code>useState</code> 计数器——
          它就是第 7 章「组件与 JSX」、第 8 章「Hooks」的预告片。</>,
        ]}
      />
      <Callout tone="info" title="呼应后文">
        第 7 章起的所有 React 实验都在「Vite 工程的心智模型」下进行：浏览器内转译只是教学沙箱，
        真实形态就是这里创建的 task-app。两章内容会互相对照。
      </Callout>

      <H2>5.7 Git 三板斧</H2>
      <p>
        版本管理不是选修课。AI 时代更需要它：改坏了随时回退，是放心大改代码的底气。
        第一篇只需要三条命令：
      </p>
      <CodeBlock code={GIT_BASIC} language="bash" filename="git-3.sh" />
      <p>
        建议节奏：每完成一个实验就 commit 一次，注释写清楚做了什么。附录 B 有完整的环境安装与远程仓库说明。
      </p>

      <H2>5.8 实验 5：终端跟练与文件树寻宝</H2>
      <p>
        现在把整个流程「演」一遍。四组任务分别对应 5.3~5.6 节：① 5.3 创建工程 → ② 5.4 安装依赖 →
        ③ 5.5 启动与 HMR → ④ 5.6 加载链。跟着终端输出逐行读，回放结束后用虚拟文件树找到每个关键文件：
      </p>
      <DevNote>
        {"// 注：终端内容为预录回放，逐行高亮由课程页驱动；你在本机执行同样的命令会得到相同输出（版本号可能不同）。\n// 虚拟文件树的内容即真实 Vite 模板文件，「篇末落地二」会在你自己的电脑上把这五条命令真跑一遍。"}
      </DevNote>
      <TerminalLab />

      <H2>5.9 AI 产出精读：package.json 里藏着项目说明书</H2>
      <p>
        拿到任何 AI 生成的工程，第一件事是读 package.json——5.4 节你已经逐字段认识它。三问定位法：
      </p>
      <Table
        head={["看哪里", "能判断什么"]}
        rows={[
          [<><code>scripts</code></>, "项目怎么跑：dev 的命令是什么？build 前有没有 lint/type-check？命令名字能看出团队习惯"],
          [<><code>dependencies</code></>, "技术栈与版本：react 还是 vue？用的还是不是 Active 维护的大版本（如 React 19 而不是 16）"],
          [<><code>devDependencies</code></>, "工程化水平：有没有 TypeScript、ESLint、Prettier——齐全说明工程规范；全空就要警惕代码质量"],
        ]}
      />
      <Callout tone="ai" title="给 AI 的迁移提示词模板">
        「我有一个单文件 HTML 前端项目（见附件）。请帮我迁移到 Vite 工程：保持功能与样式完全不变；
        按「页面结构 / 样式 / 工具函数 / 数据」拆分模块；index.html 只保留挂载点；
        最后给出 npm 命令清单与目录树。」——先拆分再迁移，比让 AI 一次性重写安全得多。
        这五步正对应本章的递进：拆模块（5.2）→ 建工程（5.3）→ 装依赖（5.4）→ 跑起来（5.5）。
      </Callout>

      <H2>5.10 自测</H2>
      <Quiz id="quiz-ch5" questions={QUIZ} />
    </>
  );
}
