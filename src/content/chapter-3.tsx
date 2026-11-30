"use client";

import { Callout, H2, KVTable, StepList, Table } from "@/components/course/blocks";
import { CodeBlock } from "@/components/course/code-block";
import { Playground } from "@/components/course/playground";
import { Quiz } from "@/components/course/quiz";
import { EXPERIMENT_3 } from "@/lib/course/experiments";

/* ---------------- 跟练页面：整章共用，每节往上加几行 CSS ---------------- */

const LESSON_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <style>
    /* 3.1 节的第一行 CSS 写在这里。之后每一节都往 <style> 里加规则 */
  </style>
</head>
<body>
  <h1>张小凡</h1>
  <p class="lead">前端学习者，正在把第一份作品集做漂亮。</p>
  <div class="card">
    <h2>关于我</h2>
    <p>白天做数据分析师，晚上学写代码。</p>
  </div>
</body>
</html>
`;

/* 3.1 规则的解剖 */

const RULE_ANATOMY = `h1 {
  color: #2563eb;
}
/*
  解剖一下这条规则，只有三部分：
  h1          选择器 —— 改谁？（页面上所有 <h1>）
  color       属性   —— 改什么？（文字颜色）
  #2563eb     值     —— 改成什么样？（一个蓝色）

  固定套路：选择器 { 属性: 值; }  多条声明用分号隔开，都写在大括号里
*/`;

/* 3.2 三种常用选择器：CSS 与 HTML 对照 */

const SELECTORS_CSS = `p        { color: #64748b; }   /* 1. 标签选择器：页面上所有 <p> 都中 */
.lead    { color: #1f2937; }   /* 2. 类选择器：所有 class="lead" 的元素 */
.card p  { color: #94a3b8; }   /* 3. 后代选择器：.card 里面的 <p> 才中 */`;

const SELECTORS_HTML = `<p>命中第 1 条 → 中灰。</p>

<p class="lead">第 1、2 条都命中，第 2 条更具体（3.5 节讲裁决）→ 深灰。</p>

<div class="card">
  <p>第 1、3 条都命中 → 浅灰：只有 .card 里面的 p 才符合第 3 条。</p>
</div>`;

/* 3.3 高频属性：逐行加，逐行看效果 */

const COMMON_PROPS = `/* 往 3.1 的跟练页里逐行加，每加一行就运行一次 */
h1 {
  color: #1f2937;        /* 文字颜色 */
  font-size: 32px;       /* 文字大小 */
  text-align: center;    /* 文字水平居中 */
}

.card {
  background: #f8fafc;        /* 背景色 */
  border: 1px solid #e2e8f0;  /* 边框：粗细 样式 颜色 */
  border-radius: 10px;        /* 圆角 */
  padding: 16px;              /* 内容到边框的空隙（3.4 细讲） */
}`;

/* 3.4 盒模型：width 到底算哪一层 */

const BOX_SIZING = `/* 同样写 width: 200px，两种口径结果不同： */
.a {
  width: 200px;
  padding: 20px;
  border: 3px solid #059669;
  box-sizing: content-box;  /* 默认口径：width 只管内容层。
                               实际占宽 = 200 + 20*2 + 3*2 = 246px，越加越宽 */
}
.b {
  width: 200px;
  padding: 20px;
  border: 3px solid #059669;
  box-sizing: border-box;   /* 换算口径：width = 内容 + padding + border。
                               说 200 就是 200，内容区自动被压缩 */
}

/* 工程惯例：每个项目的开局第一行，全站统一成 border-box。
   你在 AI 生成的代码里几乎必然见到它 */
*, *::before, *::after { box-sizing: border-box; }`;

/* 3.5 层叠与优先级 */

const SPECIFICITY = `/* 同一个元素可能被多条规则命中，谁赢？看优先级，从高到低： */
#hero .title        { color: red; }      /* ID + 类：最具体 */
#hero               { color: orange; }   /* ID（# 开头） */
.title              { color: green; }    /* 类（. 开头） */
h1                  { color: blue; }     /* 标签 */
*                   { color: gray; }     /* 通配：最低 */

/* 两条优先级相同的规则，写在后面的赢： */
p  { color: black; }
p  { color: purple; }   /* 生效的是紫色 */

/* 内联样式（style 属性）赢过以上一切；!important 再赢过内联——但它是代码异味 */`;

/* 3.6 Flex：六步加法 */

const FLEX_STEPS = `/* 第 1 步：什么都不做。
   块级元素（div / p / h*）默认各自占满一整行，从上到下摞着——这叫文档流 */

/* 第 2 步：一行代码，直接子项全部横排 */
.nav {
  display: flex;
}

/* 第 3 步：主轴（当前是水平方向）如何分配空间 */
.nav {
  justify-content: space-between;  /* 两端顶格，中间留白；也试 center */
}

/* 第 4 步：交叉轴（垂直方向）如何对齐 */
.nav {
  align-items: center;             /* 高矮不一的子项垂直居中 */
}

/* 第 5 步：子项之间的间距，一个属性搞定，不用给每个子项写 margin */
.nav {
  gap: 12px;
}

/* 第 6 步：让某个子项吃掉剩余空间——「弹簧」，做两端布局的占位神器 */
.nav .spacer { flex: 1; }`;

/* 3.7 Grid：三步加法 */

const GRID_STEPS = `.cards {
  /* 第 1 步：声明网格，规划 3 列。1fr 是「1 份剩余空间」，三份平分 */
  display: grid;
  grid-template-columns: repeat(3, 1fr);

  /* 第 2 步：加间距（行、列都管） */
  gap: 16px;

  /* 第 3 步：黄金组合，把上面那行列定义替换成——
     每列最小 200px、最大平分剩余空间，一行放不下自动换行。
     列数由浏览器自己算：窗口拉窄自动变 2 列、1 列，不用写媒体查询 */
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
}`;

/* 3.8 媒体查询 */

const MEDIA_SYNTAX = `/* 语法拆开看：@media (条件) { 条件成立时才生效的规则 } */
@media (max-width: 640px) {              /* 屏幕宽度 ≤ 640px 时…… */
  h1 { font-size: 26px; }                /* ……标题缩小 */
  .cards { grid-template-columns: 1fr; } /* ……卡片叠成一列 */
}`;

const MOBILE_FIRST = `/* 移动优先：基础样式面向最小屏，用 min-width 逐级「增强」到桌面。
   对照读：上面是「桌面优先」（max-width 收窄），下面是「移动优先」（min-width 增强）。
   效果等价，移动优先让窄屏设备不必先加载一整套桌面规则再覆盖掉 */
.cards { grid-template-columns: 1fr; }          /* 手机：单列 */

@media (min-width: 768px) {                      /* 平板起：两列 */
  .cards { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 1080px) {                     /* 桌面：三列 */
  .cards { grid-template-columns: repeat(3, 1fr); }
}

/* clamp(最小, 首选, 最大)：字号随视口平滑缩放，一条声明替代两三个断点 */
h1 { font-size: clamp(28px, 5vw, 44px); }`;

/* 3.10 AI 产出精读 */

const AI_CSS_SAMPLE = `*, *::before, *::after { box-sizing: border-box; }  /* 1 */

.card {
  padding: clamp(16px, 3vw, 28px);        /* 2 */
  font-size: 1rem;
  line-height: 1.7;
}
.title {
  font-size: clamp(28px, 5vw, 44px);      /* 3 */
}

@media (max-width: 640px) {                /* 4 */
  .cards { grid-template-columns: 1fr; }
}`;

const QUIZ = [
  {
    question: "默认盒模型下，width: 200px 的元素加了 padding: 20px 和 border: 5px，实际占多宽？",
    options: ["200px", "210px", "240px", "250px"],
    answerIndex: 3,
    explanation:
      "默认 box-sizing: content-box，实际宽度 = 200（内容）+ 40（左右 padding）+ 10（左右 border）= 250px。改成 border-box 后 width 就是最终宽度。",
  },
  {
    question: "Flex 布局的 justify-content 和 align-items 分别控制什么？",
    options: [
      "都是水平对齐",
      "主轴对齐 / 交叉轴对齐",
      "都是垂直对齐",
      "一个管间距一个管换行",
    ],
    answerIndex: 1,
    explanation:
      "justify-content 管主轴（默认水平），align-items 管交叉轴（默认垂直）。flex-direction 改变方向时，两者角色随之对调。",
  },
  {
    question: "哪行 CSS 能让卡片网格「每张最小 200px、自动填满一行、放不下自动换行」？",
    options: [
      "display: flex; flex-wrap: wrap;",
      "grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));",
      "grid-auto-flow: row;",
      "float: left; width: 200px;",
    ],
    answerIndex: 1,
    explanation:
      "repeat + auto-fill + minmax + fr 是响应式网格的黄金组合：浏览器自己计算列数与换行，不需要写媒体查询。",
  },
  {
    question: "「移动优先」写法的特点是？",
    options: [
      "先写桌面样式，再用 max-width 收窄",
      "默认样式就是移动端布局，用 min-width 逐级向大屏增强",
      "必须用 rem 才算移动优先",
      "手机上禁用媒体查询",
    ],
    answerIndex: 1,
    explanation:
      "移动优先 = 基础样式面向最小屏，@media (min-width: 768px) 逐级增强。这样窄屏设备不用加载并覆盖一大堆桌面规则。",
  },
  {
    question: "以下选择器优先级最高的是？",
    options: [".card .title", "h1 span", "#main .card .title", "div p *"],
    answerIndex: 2,
    explanation:
      "ID 的权重远高于类与标签。#main .card .title 含一个 ID + 两个类，胜过只有类或标签的组合。尽量靠「类组合」而非 !important 解决冲突。",
  },
];

export function Chapter3() {
  return (
    <>
      <p>
        上一章搭好的作品集骨架还是「素面朝天」：标题是默认的黑色，内容全挤在页面左侧，间距全靠浏览器随手安排。
        这一章给它穿上衣服。CSS 的知识点又多又碎，所以本章只按一条主线走：
        <strong>每节只往前挪一小步，每一步都改一两行代码、立刻运行、立刻看到变化</strong>。
      </p>
      <StepList
        items={[
          <>3.1 写出第一行 CSS：规则 = 选择器 + 属性 + 值，并接到 HTML 上；</>,
          <>3.2 学会三种常用选择器，精准指定「改谁」；</>,
          <>3.3 掌握八组高频属性，页面开始变好看；</>,
          <>3.4 看懂盒模型：所有间距与宽度问题的根源；</>,
          <>3.5 弄明白两条规则打架时谁说了算（层叠与优先级）；</>,
          <>3.6 / 3.7 用「一行一行加」的方式学会 Flex 与 Grid 两大布局；</>,
          <>3.8 用媒体查询让页面适配手机；</>,
          <><strong>实验 3：四步给作品集上样式，在 375px 手机宽度下不破版</strong>。</>,
        ]}
      />
      <Callout tone="info" title="本章怎么跟练">
        3.1 会给你一个十来行的跟练页。正文每加一段 CSS，你都可以把它粘贴进 3.9 节实验的编辑器
        （全选覆盖后点「运行」），亲眼确认效果再往下读。所有实验共用同一个沙箱，改坏了就点「重置本步」。
      </Callout>

      <H2>3.1 第一行 CSS：一条规则只有三部分</H2>
      <p>
        CSS 的一条规则结构固定，先记住套路再动手——<strong>选择器</strong>回答「改谁」，
        <strong>属性</strong>回答「改什么」，<strong>值</strong>回答「改成什么样」：
      </p>
      <CodeBlock code={RULE_ANATOMY} language="css" filename="rule.css" />
      <p>
        规则写在哪里，浏览器才能读到？三种接入方式，从最直观的开始：
      </p>
      <KVTable
        head={["方式", "写法", "适用场景"]}
        rows={[
          { k: "行内 style 属性", v: '写进标签：<code>&lt;h1 style="color: blue"&gt;</code>', v2: "只管一个元素，改一处就要动 HTML，不适合批量" },
          { k: "<style> 块", v: "写在 HTML 的 head 里，本课实验全部用它", v2: "所见即所得，最适合学习与小型页面" },
          { k: "独立 .css 文件", v: "HTML 里 <code>&lt;link rel=\"stylesheet\" href=\"style.css\"&gt;</code> 引入", v2: "工程标准做法，一份样式喂给所有页面；AI 生成的项目一律是这种" },
        ]}
      />
      <p>
        本课实验用 <code>&lt;style&gt;</code> 块。下面是整章共用的跟练页——先原样运行一次，
        再把 <code>#2563eb</code> 改成 <code>#dc2626</code> 运行第二次。两次之间只差一个颜色值，
        但你已经完成了「写规则 → 运行 → 看到变化」的完整闭环：
      </p>
      <CodeBlock code={LESSON_HTML} language="html" filename="lesson.html" />

      <H2>3.2 选择器：告诉浏览器「改谁」</H2>
      <p>
        上一节的 <code>h1 {"{ … }"}</code> 会命中页面上<strong>所有</strong> h1。
        想「只改这一段」就需要更精准的武器。三个最常用的选择器，从粗到细：
      </p>
      <CodeBlock code={SELECTORS_CSS} language="css" filename="selectors.css" />
      <CodeBlock code={SELECTORS_HTML} language="html" filename="selectors.html" />
      <p>
        逐个说：<strong>标签选择器</strong>最粗，一句话扫倒一片，适合全局默认值；
        <strong>类选择器</strong>（点开头，如 <code>.lead</code>）是日常主力——给任意元素贴上同一个
        class 名，它们就共享同一套样式，样式与标签彻底解耦；
        <strong>后代选择器</strong>（<code>.card p</code>，中间有空格）读作「先找 .card，再往里找 p」，
        负责「容器里面的局部样式」。另外记住：<code>.</code> 是类，<code>#</code> 是 id——
        id 也能当选择器，但 3.5 节会讲到它的优先级太强，日常尽量少用。
      </p>

      <H2>3.3 八组高频属性：一行一行加，页面一行行变</H2>
      <p>
        规则的结构你已经会写了，缺的只是「属性词汇量」。下面这八组覆盖日常八成场景。
        别一次抄完——逐行加进 3.1 的跟练页，每加一行运行一次，亲眼看到页面变多少：
      </p>
      <CodeBlock code={COMMON_PROPS} language="css" filename="common.css" />
      <KVTable
        head={["属性", "作用", "常用值示例"]}
        rows={[
          { k: "color", v: "文字颜色", v2: "#2563eb / gray / rgb(37 99 235)" },
          { k: "font-size", v: "文字大小", v2: "14px / 1rem / 32px" },
          { k: "text-align", v: "文字水平对齐", v2: "left / center / right" },
          { k: "font-weight", v: "文字粗细", v2: "400（正常）/ 700（加粗）" },
          { k: "line-height", v: "行高（无单位值随字号等比缩放）", v2: "1.7" },
          { k: "background", v: "背景色 / 背景图", v2: "#f8fafc / linear-gradient(…)" },
          { k: "border", v: "边框：粗细、样式、颜色三件套", v2: "1px solid #e2e8f0 / none" },
          { k: "border-radius", v: "圆角大小", v2: "10px / 50%（圆形）/ 9999px（胶囊）" },
        ]}
      />
      <Callout tone="info" title="色值不必背">
        <code>#2563eb</code> 这类六位十六进制就是「红绿蓝各配多少」的调色方案。
        开发时几乎没人手写：从设计稿取色器拿、或记住几个顺手的，其余交给 DevTools 的颜色面板调。
      </Callout>

      <H2>3.4 盒模型：浏览器给每个元素套了四层「包裹」</H2>
      <p>
        加过 <code>padding</code> 后你会发现：内容到边框之间多了一圈空白。这不是巧合——
        浏览器把每个元素都画成一个四层包裹，从里到外依次是：
      </p>
      <StepList
        items={[
          <><strong>content（内容）</strong>：元素本身装的东西，文字、图片都在这一层；</>,
          <><strong>padding（内边距）</strong>：边框内侧的「缓冲棉」，内容和边框之间的空隙；</>,
          <><strong>border（边框）</strong>：盒子外壳，3.3 节你已经用它给 .card 描过一圈；</>,
          <><strong>margin（外边距）</strong>：这个盒子与相邻盒子之间的距离。</>,
        ]}
      />
      <p>
        四层里两层看不见（padding、margin 透明无色），于是有了调试第一招：
        <strong>给元素临时加 <code>border: 1px solid red</code></strong>，盒子边界立刻现形——
        实验 3 步骤①就靠它观察盒模型，DevTools 的元素面板里也能直接看到这四层的彩色示意图。
      </p>
      <p>
        另一个高频坑：<code>width</code> 到底指定的是哪一层的宽度？两种口径并存，对调一下立刻明白：
      </p>
      <CodeBlock code={BOX_SIZING} language="css" filename="box-sizing.css" />
      <Callout tone="info" title="margin 合并现象">
        垂直方向上，相邻两个元素的 margin 会「取大者合并」而不是相加（20px + 30px ≠ 50px，而是 30px）。
        排版间距时若发现「间距没有叠加」，通常就是它。实用对策：布局间距尽量只给一侧（常用 margin-bottom）或统一用 gap。
      </Callout>

      <H2>3.5 层叠与优先级：两条规则打架，听谁的</H2>
      <p>
        3.2 的对照例里已经埋了伏笔：<code>p</code> 和 <code>.lead</code> 同时命中一个段落，
        最后显示的是 .lead 的颜色。CSS 名字里的 C 就是 Cascade（层叠）——同一属性被多条规则命中时，
        按<strong>优先级</strong>裁决，规则清晰可背：
      </p>
      <CodeBlock code={SPECIFICITY} language="css" filename="specificity.css" />
      <p>
        日常开发守则一条：<strong>用「类 + 组合」组织样式，不轻易动用 id 与 !important</strong>。
        优先级失控（被迫层层加码、最后全靠 !important 压制）是样式代码腐化的第一步，AI 生成的代码里也要专门盯这一点。
      </p>

      <H2>3.6 Flex：一行一行加，六步学会一维布局</H2>
      <p>
        到目前为止，所有元素还是从上到下一个摞一个。要把导航项排成一行、让两张卡片并排，
        就需要布局武器。第一个叫 <strong>Flex</strong>，专管「一行（或一列）内怎么排」：
        导航栏、按钮组、卡片行都是它的主场。它最好的学法就是下面的六步加法——
        每加一行运行一次，观察子项的变化：
      </p>
      <CodeBlock code={FLEX_STEPS} language="css" filename="flex-steps.css" />
      <p>
        第 3、4 步的两个词需要多解释一句：启用 Flex 后，子项排列的方向叫<strong>主轴</strong>
        （默认水平），与它垂直的方向叫<strong>交叉轴</strong>（默认垂直）。
        <code>justify-content</code> 管主轴分配，<code>align-items</code> 管交叉轴对齐——
        两者名字里不含横竖，所以靠「主轴 / 交叉轴」来记，而不是靠「水平 / 垂直」。
      </p>
      <KVTable
        head={["属性", "作用", "常用值"]}
        rows={[
          { k: "justify-content", v: "主轴方向的对齐与分配", v2: "flex-start / center / space-between / space-evenly" },
          { k: "align-items", v: "交叉轴方向的对齐", v2: "center / stretch / flex-end" },
          { k: "gap", v: "子项间距（推荐替代 margin）", v2: "12px / 8px 16px" },
          { k: "flex: 1", v: "子项伸缩：吃掉剩余空间", v2: "1 / 0 auto" },
          { k: "flex-wrap", v: "放不下时是否换行", v2: "wrap" },
        ]}
      />
      <p>
        实验 3 步骤②就是这套代码：TODO 两项分别对应第 3 步（space-between）与第 5 步（gap），做完运行，导航栏应该「logo 靠左、链接靠右、中间有间隙」。
      </p>

      <H2>3.7 Grid：三步学会二维布局</H2>
      <p>
        Flex 管一条线，Grid 管一张网：<strong>几行几列一次规划</strong>——卡片墙、表单布局、整页骨架都用它。三步加法：
      </p>
      <CodeBlock code={GRID_STEPS} language="css" filename="grid-steps.css" />
      <Callout tone="info" title="Flex 还是 Grid，一句话判断">
        内容沿着一条线排（一行按钮、一列步骤）→ Flex；需要「几行几列」的对齐关系 → Grid。
        两者不是二选一，真实项目经常嵌套：页面骨架用 Grid，局部一排按钮用 Flex。
      </Callout>
      <p>
        实验 3 步骤③：把固定两列改成黄金组合那一行，然后拖动预览宽度——5 张卡片会随宽度自动在 1～3 列之间重排，这行代码你已经写出响应式的一半了。
      </p>

      <H2>3.8 响应式：媒体查询，按屏宽切换规则</H2>
      <p>
        黄金组合能自适应列数，但标题字号、整页骨架还需要手动切换——工具是<strong>媒体查询</strong>：
        给一组规则加一个「屏幕宽度条件」，条件成立才生效。语法拆开看只有两部分：
      </p>
      <CodeBlock code={MEDIA_SYNTAX} language="css" filename="media-query.css" />
      <p>
        条件用 <code>max-width</code> 还是 <code>min-width</code>，对应两种流派，对照着读一遍就懂：
      </p>
      <CodeBlock code={MOBILE_FIRST} language="css" filename="responsive.css" />
      <p>
        别忘了第 1 章埋的伏笔：<code>&lt;meta name="viewport"&gt;</code> 是手机正常显示的前提，
        没有它手机会按桌面宽度缩放整个页面，媒体查询形同虚设。实验 3 步骤④补全媒体查询后，
        用预览窗格上方的宽度按钮在 375 / 640 / 820px 之间切换验证。
      </p>

      <H2>3.9 实验 3：给作品集上样式，并完成响应式挑战</H2>
      <p>
        四步实验：盒模型观察 → Flex 导航栏 → Grid 作品网格 → 响应式挑战。
        每一步都在前面正文里出现过对应段落，卡住就回正文找那一节：
      </p>
      <Playground experiment={EXPERIMENT_3} />

      <H2>3.10 AI 产出精读：AI 的 CSS 出厂设置</H2>
      <p>AI 生成样式时几乎总会带上这四样，现在你已经学到了能逐个看懂它们的程度：</p>
      <CodeBlock code={AI_CSS_SAMPLE} language="css" filename="ai-sample.css" />
      <Table
        head={["AI 的默认动作", "背后的原因"]}
        rows={[
          [<><code>*, *::before, *::after {"{ box-sizing: border-box }"}</code></>, "3.4 节的工程惯例：统一盒模型口径，width 即最终宽度，预估尺寸不再失灵"],
          [<><code>clamp(16px, 3vw, 28px)</code></>, "3.8 节的弹性字号：随视口缩放但设上下限，一条声明替代两三个断点"],
          [<><code>line-height: 1.7</code>（无单位）</>, "无单位行高随字号等比缩放；写死 24px 则字号一改就乱"],
          [<><code>@media (max-width: …)</code> 收窄</>, "AI 默认「桌面优先」写法（3.8 节两种流派的对照）。功能等价，但与「移动优先」理念相反——读懂即可，不必强改"],
        ]}
      />
      <Callout tone="ai" title="审 AI 样式代码的三问">
        一问：盒模型统一了吗（有没有 border-box 声明）？二问：间距用的是 margin 硬凑还是 flex/grid 的 gap？
        三问：断点是「每个元素一套」还是「整页布局级」？——三问过不了的样式，大方向上就值得返工。
      </Callout>

      <H2>3.11 自测</H2>
      <Quiz id="quiz-ch3" questions={QUIZ} />
    </>
  );
}
