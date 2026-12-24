export interface PortfolioProject {
  id: string;
  title: string;
  subtitle: string;
  role: string;
  year: string;
  tags: string[];
  summary: string;
  highlights: string[];
  image: string;
  secondaryImages?: string[];
  aspect?: "video" | "wide" | "tall";
  artboardCount?: number;
}

export interface PortfolioCategory {
  id: string;
  indexLabel: string;
  name: string;
  shortName: string;
  englishName: string;
  description: string;
  accentGradient: string;
  projects: PortfolioProject[];
}

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  {
    id: "ux-growth",
    indexLabel: "01",
    name: "用户体验与增长",
    shortName: "体验增长",
    englishName: "UX & Growth",
    description:
      "以数据洞察与体验策略驱动业务核心指标提升，聚焦高转化链路重构、复杂 B/C 端系统体验升级与设计体系落地。",
    accentGradient: "from-indigo-500/20 via-blue-500/10 to-transparent",
    projects: [
      {
        id: "ux-growth-1",
        title: "核心转化链路与增长体验重构",
        subtitle: "全链路漏斗诊断 · 关键节点交互减阻 · A/B 实验验证",
        role: "体验设计负责人",
        year: "2025",
        tags: ["增长设计", "漏斗优化", "体验度量"],
        summary:
          "针对首购与留存关键路径的流失痛点，重构信息架构与决策反馈机制，以低干扰引导与渐进式披露提升整体转化效率。",
        highlights: ["核心路径转化率显著提升", "搭建可复用的增长实验组件库", "沉淀完整体验指标度量体系"],
        image: "/img/mock1_compressed.webp",
        aspect: "wide",
        artboardCount: 12,
      },
      {
        id: "ux-growth-2",
        title: "复杂业务工作台与设计系统升级",
        subtitle: "多端一致规范 · 信息密度平衡 · 高频操作提效",
        role: "高级产品设计师",
        year: "2024",
        tags: ["Design System", "B端工作台", "信息架构"],
        summary:
          "梳理多业务线高频任务流，建立统一的视觉层级、Token 规范与交互范式，大幅降低新用户上手成本与研发交付周期。",
        highlights: ["组件复用率提升至 85%+", "高频任务操作步骤缩减 40%", "支持深浅双主题无损切换"],
        image: "/img/mock2_compressed.webp",
        aspect: "wide",
        artboardCount: 10,
      },
      {
        id: "ux-growth-3",
        title: "会员体系与长期留存体验设计",
        subtitle: "权益感知可视化 · 激励节奏设计 · 生命周期触达",
        role: "UX 设计师",
        year: "2024",
        tags: ["用户留存", "会员体系", "情感化设计"],
        summary:
          "重塑会员成长路径与权益卡片视觉表达，让用户在关键节点直观感知价值回报，提升复购与活跃粘性。",
        highlights: ["会员续费意愿与权益点击双增长", "建立分级动效与微交互规范"],
        image: "/img/mock3_compressed.webp",
        aspect: "wide",
        artboardCount: 8,
      },
    ],
  },
  {
    id: "ai-design-engineering",
    indexLabel: "02",
    name: "AI设计工程",
    shortName: "AI设计工程",
    englishName: "AI Design Engineering",
    description:
      "将生成式 AI 与设计工程工作流深度融合，探索人机协同交互范式、AI Native 界面组件与从设计稿到代码的自动化管线。",
    accentGradient: "from-violet-500/20 via-indigo-500/10 to-transparent",
    projects: [
      {
        id: "ai-de-1",
        title: "AI Native 多模态对话与画布工作流",
        subtitle: "流式推理可视化 · 上下文可控编辑 · 实时预览协同",
        role: "AI 设计工程师",
        year: "2026",
        tags: ["AI Native", "多模态交互", "Design Engineering"],
        summary:
          "打破传统单栏聊天框局限，结合画布式实时渲染与结构化意图控件，让复杂生成任务的每一步都可预览、可微调、可回溯。",
        highlights: ["流式生成过程的渐进式模糊过渡动效", "设计到前端代码一键双向同步", "完整的 Agent 状态反馈微交互"],
        image: "/img/mock4_compressed.webp",
        aspect: "wide",
        artboardCount: 10,
      },
      {
        id: "ai-de-2",
        title: "Design-to-Code 智能研发提效管线",
        subtitle: "MCP 工具链集成 · Token 自动映射 · 规范自检",
        role: "设计工程负责人",
        year: "2025",
        tags: ["MCP", "Design-to-Code", "前端工程化"],
        summary:
          "连接 MasterGo / Figma 设计稿与本地代码仓库，通过结构化语义解析与组件库约束，实现高还原度的生产级界面交付。",
        highlights: ["视觉走查差异率大幅降低", "设计变量与 Tailwind Token 自动对齐"],
        image: "/img/mock5_compressed.webp",
        aspect: "wide",
        artboardCount: 8,
      },
      {
        id: "ai-de-3",
        title: "智能体评测与提示词编排平台",
        subtitle: "可视化节点流 · 效果对比矩阵 · 实时调试沙盒",
        role: "产品与前端设计",
        year: "2025",
        tags: ["Agent Workflow", "可视化编排", "React"],
        summary:
          "面向模型调优与业务落地的可视化工作台，支持多模型输出横向对比、链路耗时追踪与一键发布。",
        highlights: ["清晰的节点拓扑与状态可视化", "支持快捷键与高频键盘流操作"],
        image: "/img/mock6_compressed.webp",
        aspect: "wide",
        artboardCount: 7,
      },
    ],
  },
  {
    id: "indie-commercial",
    indexLabel: "03",
    name: "独立开发与商业化落地",
    shortName: "独立开发",
    englishName: "Indie Dev & Commercialization",
    description:
      "从 0 到 1 独立完成产品定义、品牌视觉、全栈开发与商业化闭环，用真实市场反馈检验设计与工程价值。",
    accentGradient: "from-sky-500/20 via-indigo-500/10 to-transparent",
    projects: [
      {
        id: "indie-1",
        title: "独立 SaaS 产品全栈打造与商业变现",
        subtitle: "产品定位 · 订阅计费闭环 · 品牌官网与增长落地",
        role: "独立开发者 & 设计师",
        year: "2026",
        tags: ["独立开发", "Next.js", "商业化闭环"],
        summary:
          "独立负责需求调研、品牌识别、全栈架构及支付订阅链路，在极简体验与高转化官网叙事之间找到平衡。",
        highlights: ["全流程独立上线并实现正向营收", "极速首屏加载与高质感交互动效"],
        image: "/img/mock7_compressed.webp",
        aspect: "wide",
        artboardCount: 6,
      },
      {
        id: "indie-2",
        title: "创作者效率工具与插件生态",
        subtitle: "轻量工作流切入 · 口碑自然传播 · 持续迭代",
        role: "创始人 & 全栈设计",
        year: "2025",
        tags: ["效率工具", "产品增长", "全栈开发"],
        summary:
          "围绕设计师与开发者的日常高频痛点打造轻量级工具，凭借克制的界面与顺滑的交互获得社区自发推荐。",
        highlights: ["零投放获取首批核心付费用户", "高频迭代响应真实用户需求"],
        image: "/img/mock8_compressed.webp",
        aspect: "wide",
        artboardCount: 5,
      },
    ],
  },
  {
    id: "digital-twin",
    indexLabel: "04",
    name: "全栈数字孪生",
    shortName: "数字孪生",
    englishName: "Full-Stack Digital Twin",
    description:
      "融合实时空间数据、WebGL / 3D 引擎与指挥大屏交互，打造兼具工业级精度与电影级质感的智慧园区、医疗与能源孪生系统。",
    accentGradient: "from-cyan-500/20 via-blue-600/10 to-transparent",
    projects: [
      {
        id: "twin-1",
        title: "智慧医院与综合园区全栈数字孪生",
        subtitle: "三维空间映射 · IoT 实时态势 · 多视角联动巡检",
        role: "全栈数字孪生设计师",
        year: "2025",
        tags: ["数字孪生", "WebGL", "智慧大屏"],
        summary:
          "构建高精度建筑与设备孪生体，打通实时告警、能耗监测与空间漫游交互，让复杂运维数据一目了然。",
        highlights: ["毫秒级数据驱动与流畅镜头调度", "兼顾大屏远距可读性与近距操控细节"],
        image: "/img/mock9_compressed.webp",
        aspect: "wide",
        artboardCount: 6,
      },
      {
        id: "twin-2",
        title: "智慧能源 V2G 与 VR 沉浸式全栈系统",
        subtitle: "实时潮流可视化 · 空间光影渲染 · 跨端交互体验",
        role: "视觉与前端架构",
        year: "2024",
        tags: ["智慧能源", "VR 交互", "数据可视化"],
        summary:
          "将抽象的能源调度与充放电网络转化为直观的三维动态视觉语言，支持多终端沉浸式演示与实时控制。",
        highlights: ["定制化着色器与粒子流光效果", "完整前后端数据对接与场景编排"],
        image: "/img/mock10_compressed.webp",
        aspect: "wide",
        artboardCount: 5,
      },
    ],
  },
  {
    id: "3d-visual",
    indexLabel: "05",
    name: "3D美术视觉",
    shortName: "3D视觉",
    englishName: "3D Art & Visuals",
    description:
      "探索光影、材质、构图与实时渲染的视觉边界，以雕塑感与氛围美学赋能品牌主视觉、产品发布与空间叙事。",
    accentGradient: "from-blue-500/20 via-purple-500/10 to-transparent",
    projects: [
      {
        id: "3d-1",
        title: "未来科技感品牌主视觉与材质实验",
        subtitle: "物理光影 · 玻璃折射与次表面散射 · 动静结合",
        role: "3D 视觉艺术家",
        year: "2025",
        tags: ["3D 美术", "材质光影", "品牌主视觉"],
        summary:
          "以深邃蓝紫调与微粒质感为核心视觉语言，打造极具辨识度的数字艺术静帧与动态片头。",
        highlights: ["电影级灯光布景与后期调色", "可直接服务于 Web 端实时展示"],
        image: "/img/mock11_compressed.webp",
        aspect: "wide",
        artboardCount: 5,
      },
      {
        id: "3d-2",
        title: "概念空间与产品级渲染作品集",
        subtitle: "工业级建模 · 氛围叙事 · 多镜头表现",
        role: "3D 美术设计",
        year: "2024",
        tags: ["概念场景", "产品渲染", "艺术指导"],
        summary:
          "聚焦克制的几何比例与情绪光影，呈现从概念草图到最终成片的高精度三维视觉表达。",
        highlights: ["细腻的表面微瑕与光感控制", "多尺寸适配官网与展览大屏"],
        image: "/img/mock12_compressed.webp",
        aspect: "wide",
        artboardCount: 4,
      },
    ],
  },
];

export const TOP_NAV_ITEMS = [
  { id: "hero", label: "首屏" },
  ...PORTFOLIO_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: cat.name,
    shortLabel: cat.shortName,
    firstProjectId: cat.projects[0]?.id ?? cat.id,
  })),
];
