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
  revealTitle: string;
  introImage?: string;
  description: string;
  accentGradient: string;
  projects: PortfolioProject[];
}

export const VOICE_DEMO_SRC = "/img/indie-commercial/avatar-voice.hd.mp4";

export const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  {
    id: "ux-growth",
    indexLabel: "01",
    name: "B/C用户体验与增长设计",
    shortName: "体验增长",
    englishName: "UX & Growth",
    revealTitle: "B/C用户体验与增长设计",
    description:
      "以数据洞察与体验策略驱动业务核心指标提升，聚焦高转化链路重构、复杂 B/C 端系统体验升级与设计体系落地。",
    accentGradient: "from-foreground/[0.04] via-foreground/[0.015] to-transparent",
    projects: [
      {
        id: "ux-growth-1",
        title: "星星充电APP · 车网互动V2G",
        subtitle: "设计手段推动业务破局 · 0-1 全链路体验设计 · AI 赋能数据闭环",
        role: "全链路设计负责人",
        year: "2025—2026",
        tags: ["深度参与业务", "一线调研", "数据驱动", "AI数据分析"],
        summary:
          "V2G 是由车主反向向电网放电、获得收益的政策驱动新业务。我跨越执行边界深度参与业务，主导线上与线下全链路体验设计，并通过自建体验埋点与 AI Skill 跑通数据闭环，推动业务从 0 到 1 高质量落地。",
        highlights: [
          "集团获奖标杆项目，软件团队唯一获奖成员",
          "放电中后台切回 4–8 次用户占比从 60% 降至 43%",
          "交互冗余度从 3.6 降至 2.5，显著降低决策阻力",
        ],
        image: "/img/starcharge-v2g/01.webp",
        secondaryImages: [
          "/img/starcharge-v2g/02.webp",
          "/img/starcharge-v2g/03.webp",
          "/img/starcharge-v2g/04.webp",
          "/img/starcharge-v2g/05.webp",
          "/img/starcharge-v2g/06.webp",
          "/img/starcharge-v2g/07.webp",
          "/img/starcharge-v2g/08.webp",
          "/img/starcharge-v2g/09.webp",
          "/img/starcharge-v2g/10.webp",
          "/img/starcharge-v2g/11.webp",
          "/img/starcharge-v2g/12.webp",
        ],
        aspect: "video",
        artboardCount: 12,
      },
      {
        id: "ux-growth-2",
        title: "海外EMS能源管理平台",
        subtitle: "工商储能源管理平台 App + Web · DesignSystem · AI Design Native",
        role: "体验设计负责人",
        year: "2025—2026",
        tags: ["DesignSystem", "AI Design Native", "业务增长", "深度体验设计"],
        summary:
          "面向欧美及非洲市场的工商储能源管理平台，围绕资方老板、资方运维与业主方运维三类角色的信息权重，重构微电网能流、拓扑结构、告警巡检与缺省页增长转化，并自研接入真实埋点数据的 EMS DesignOps 动态用户画像决策系统。",
        highlights: [
          "搭建 Token - Component - Markdown 完整深浅双主题设计工程体系",
          "重构微电网能流、收益图表、多层拓扑与同元素快切巡检体验",
          "自研并开源 EMS DesignOps，以真实埋点驱动 AI 多角色辅助设计决策",
        ],
        image: "/img/overseas-ems/01.webp",
        secondaryImages: [
          "/img/overseas-ems/02.webp",
          "/img/overseas-ems/03.webp",
          "/img/overseas-ems/04.webp",
          "/img/overseas-ems/05.webp",
          "/img/overseas-ems/06.webp",
          "/img/overseas-ems/07.webp",
          "/img/overseas-ems/08.webp",
          "/img/overseas-ems/09.webp",
          "/img/overseas-ems/10.webp",
          "/img/overseas-ems/11.webp",
          "/img/overseas-ems/12.webp",
          "/img/overseas-ems/13.webp",
          "/img/overseas-ems/14.webp",
          "/img/overseas-ems/15.webp",
        ],
        aspect: "video",
        artboardCount: 15,
      },
      {
        id: "ux-growth-3",
        title: "其他体验与增长项目速览",
        subtitle: "建站贷金融增长 · 多模态AI数字人 · 京东物流星图低代码 · 星能SAAS",
        role: "体验设计师",
        year: "2023—2025",
        tags: ["金融增长转化", "多模态交互", "低代码平台", "Figma插件提效"],
        summary:
          "收录多个不同业务形态下的亮点体验与增长实践：包括网商银行建站贷配偶担保转化提升、多模态 AI 语音数字人防尬引导设计、京东物流星图低代码可视化编辑平台，以及星能 SAAS 能源管理与自研开源 Figma SVG 变量插件。",
        highlights: [
          "星星充电 & 网商银行建站贷配偶担保页面 CTR 提升 17%",
          "2023 年落地多模态 AI 语音交互数字人主动搭讪与沉默引导体系",
          "自研开源 Figma 插件自动替换 100+ SVG 色值变量，显著降低研发协作成本",
        ],
        image: "/img/ux-other/01.webp",
        secondaryImages: [
          "/img/ux-other/02.webp",
          "/img/ux-other/03.webp",
          "/img/ux-other/04.webp",
          "/img/ux-other/05.webp",
          "/img/ux-other/06.webp",
          "/img/ux-other/jdl-demo.gif",
          "/img/ux-other/07.webp",
          "/img/ux-other/08.webp",
        ],
        aspect: "video",
        artboardCount: 9,
      },
    ],
  },
  {
    id: "ai-design-engineering",
    indexLabel: "02",
    name: "AI设计工程一体化",
    shortName: "AI设计工程",
    englishName: "AI Design Engineering",
    revealTitle: "AI设计工程一体化",
    description:
      "将生成式 AI 与设计工程工作流深度融合，探索人机协同交互范式、AI Native 界面组件与从设计稿到代码的自动化管线。",
    accentGradient: "from-foreground/[0.04] via-foreground/[0.015] to-transparent",
    projects: [
      {
        id: "ai-de-1",
        title: "IkunD在线设计平台",
        subtitle: "AI全栈商业化落地项目 · 官网 + 工作台 + 编辑器 · Win + Mac · 自定义OSS",
        role: "独立设计 & 全栈开发",
        year: "2026",
        tags: ["AI Native", "类Figma设计软件", "自定义OSS", "MCP集成"],
        summary:
          "类 Figma 的在线与桌面端设计软件，主打永久免费、持续更新、数据安全可控与高度 AI 集成。创新采用“软件与云存储解耦（用户自配 OSS）”模式，解决独立开发者高额服务器成本痛点，并沉淀精准设计师与 AI 开发者流量池。",
        highlights: [
          "软件与云存储解耦，实现零服务器亏损与数据主权可控",
          "支持 Win + Mac 桌面端、热更新与 MCP 接入 AI 工作流",
          "已上线完整官网与商业化闭环（https://www.ikund.cn）",
        ],
        image: "/img/ai-design-engineering/ikund/01.webp",
        secondaryImages: ["/img/ai-design-engineering/ikund/02.webp"],
        aspect: "video",
        artboardCount: 2,
      },
      {
        id: "ai-de-2",
        title: "AiGoing - 端侧离线AI出行顾问",
        subtitle: "AI全栈商业化落地项目 · 移动端AI本地部署 · 无网精准翻译与离线对话",
        role: "产品设计 & 端侧AI开发",
        year: "2026",
        tags: ["端侧离线AI", "多模态语音交互", "本地RAG知识库", "零云端API成本"],
        summary:
          "针对海外弱网/无网场景与云端翻译 API 成本高昂的痛点，在移动端本地部署端侧大模型与 RAG 知识库，创新设计快捷回复、档位器、随身卡三种多模态翻译交互形态，并结合提示词边界约束与 2 分钟闲置自动卸载控制性能与发热。",
        highlights: [
          "纯端侧离线运行，无网环境也可实现精准语音翻译与出行问答",
          "创新快捷回复、单位档位器、酒店随身卡三类多模态交互形态",
          "5 轮上下文控制 + 闲置 2 分钟自动卸载模型，平衡端侧内存与发热",
        ],
        image: "/img/ai-design-engineering/aigoing/01.webp",
        secondaryImages: [
          "/img/ai-design-engineering/aigoing/02.webp",
          "/img/ai-design-engineering/aigoing/03.webp",
        ],
        aspect: "video",
        artboardCount: 3,
      },
      {
        id: "ai-de-3",
        title: "家庭AI工作站 - AiStudio",
        subtitle: "个人AI降本项目 · 本地RTX 4070 Ti算力中心 · 云端远程调用生图/生文/生视频",
        role: "独立开发 & 界面设计",
        year: "2026",
        tags: ["本地算力中心", "NVML显存雷达", "防爆门禁", "开源项目"],
        summary:
          "将家用 Windows 电脑（RTX 4070 Ti 12GB + 64GB DDR5）改造为可云端调用的本地 AI 模型算力中心，集成显存与算力活动监控、NVML 显存进程雷达、游戏防打扰与严格防爆模式，大幅降低日常生图、生文与生视频的 AI 调用成本。",
        highlights: [
          "支持云端随时调用家庭主机运行多类本地开源大模型",
          "自研 NVML GPU 显存进程雷达与硬件温度实时趋势保护",
          "项目已开源至 GitHub（https://github.com/IkunHello/AiStudio）",
        ],
        image: "/img/ai-design-engineering/aistudio/01.webp",
        aspect: "video",
        artboardCount: 1,
      },
      {
        id: "ai-de-4",
        title: "星搭无代码3D场景编辑器",
        subtitle: "内部提效工具 · 傻瓜式2D平面图一键转Three.js 3D场景 · 支持UE5一键导入",
        role: "工具设计 & 全栈开发",
        year: "2025",
        tags: ["Three.js", "无代码3D编辑器", "UE5管线打通", "提效60%"],
        summary:
          "针对光储充建站项目中大量中小意向项目挤占 3D 设计师资源的痛点，开发傻瓜式 2D 平面绘制与一键转换 Three.js 3D 场景编辑器，全流程结构化 JSON 封装并支持一键导入 UE5 虚幻引擎精修，让商务团队具备自主输出 60% 效果图的能力。",
        highlights: [
          "释放设计师 60% 的中小项目重复工作量，聚焦高价值重点项目",
          "参数化模型库 + 无限画布 2D 绘制，商务人员零门槛上手",
          "全程结构化 JSON 封装，Web3D 场景可直接一键导入 UE5 精修",
        ],
        image: "/img/ai-design-engineering/xingda/01.webp",
        secondaryImages: [
          "/img/ai-design-engineering/xingda/02.webp",
          "/img/ai-design-engineering/xingda/03.webp",
        ],
        aspect: "video",
        artboardCount: 3,
      },
    ],
  },
  {
    id: "indie-commercial",
    indexLabel: "03",
    name: "(非AI)独立开发与商业化",
    shortName: "独立开发",
    englishName: "Indie Dev & Commercialization",
    revealTitle: "(非AI)独立开发与商业化",
    description:
      "从 0 到 1 独立完成产品定义、品牌视觉、全栈开发与商业化闭环，用真实市场反馈检验设计与工程价值。",
    accentGradient: "from-foreground/[0.04] via-foreground/[0.015] to-transparent",
    projects: [
      {
        id: "indie-1",
        title: "商业化独立开发工具产品（非AI 纯手撸）",
        subtitle: "Blender / UE5 / Figma 插件矩阵 · B站宣传售卖 · 1000+ 份 · 累计收益 43,000+ 元",
        role: "独立开发者 & 产品经营者",
        year: "2023—2025",
        tags: ["Blender插件", "UE5插件", "Figma插件", "独立商业化"],
        summary:
          "在 AI 编程普及之前独立开发并商业化多款 Blender、UE5 与 Figma 效率插件，通过 B 站内容推广与社区口碑售出 1000+ 份，累计营收 43,000+ 元，完整承担产品定义、研发交付与商业化经营闭环。",
        highlights: [
          "累计售出 1000+ 份，个人独立变现 43,000+ 元",
          "覆盖 3D 地图建模、高内核 WebUI、经纬度坐标转换等多款工具插件",
        ],
        image: "/img/indie-commercial/01.webp",
        secondaryImages: [
          "/img/indie-commercial/02.webp",
          "/img/indie-commercial/03.webp",
        ],
        aspect: "video",
        artboardCount: 3,
      },
      {
        id: "indie-2",
        title: "自研参数化建模工具(早期非AI)",
        subtitle: "充电场站建模演示 · 车棚立柱自适应、充电设备切换与灯光调节",
        role: "独立开发者",
        year: "2025",
        tags: ["UE5", "参数化建模", "工具开发"],
        summary: "通过参数配置生成充电场站模型，并实时调整车棚、设备和辅助设施。",
        highlights: [
          "切换车棚造型，自动调整立柱布局",
          "一键切换充电桩、整流和储能模型",
        ],
        image: "/img/indie-commercial/parametric.hd.mp4",
        aspect: "video",
        artboardCount: 1,
      },
      {
        id: "indie-3",
        title: "AI语音数字人(内部竞赛作品)",
        subtitle: "StarHuman · 待机状态与语音交互演示",
        role: "独立开发者",
        year: "",
        tags: ["AI数字人", "语音交互", "内部竞赛"],
        summary: "展示 StarHuman 数字人的待机表现与语音交互过程。",
        highlights: ["待机状态", "语音交互"],
        image: "/img/indie-commercial/avatar-idle.hd.mp4",
        secondaryImages: [VOICE_DEMO_SRC],
        aspect: "video",
        artboardCount: 2,
      },
    ],
  },
  {
    id: "digital-twin",
    indexLabel: "04",
    name: "全栈数字孪生开发&美术",
    shortName: "数字孪生",
    englishName: "Full-Stack Digital Twin",
    revealTitle: "全栈数字孪生开发&美术",
    introImage: "/img/digital-twin/01.webp",
    description:
      "融合实时空间数据、UE5 / Blender 3D 引擎与指挥大屏交互，从 0 到 1 独立搭建数字孪生业务线，累计落地 6 个项目。",
    accentGradient: "from-foreground/[0.04] via-foreground/[0.015] to-transparent",
    projects: [
      {
        id: "twin-1",
        title: "济南文誉城VR房产平台",
        subtitle: "UI + 建模 + 3D美术 + 开发部署 · Blender / CityEngine / UE5 Lumen · 4080Ti 稳定 40FPS",
        role: "全栈数字孪生开发 & 美术",
        year: "2024—2025",
        tags: ["UE5 Lumen", "Blender", "CityEngine", "VR房产平台"],
        summary:
          "核心园区基于 CAD 与照片用 Blender 高精度复刻，周边采用 CityEngine 生成；结合 UDS 天空氛围、Lumen、精细化园林 PCG 与夜景灯光优化，纯蓝图开发并完成真机部署交付。",
        highlights: [
          "独立完成 UI、3D 建模、UE5 美术渲染、蓝图开发与部署全流程",
          "日夜景实时切换与高精度室内样板间烘培展示",
        ],
        image: "/img/digital-twin/02.webp",
        secondaryImages: [
          "/img/digital-twin/wenyucheng/2.mp4",
          "/img/digital-twin/wenyucheng/3.webp",
          "/img/digital-twin/wenyucheng/4.webp",
          "/img/digital-twin/wenyucheng/5.webp",
          "/img/digital-twin/wenyucheng/6.webp",
          "/img/digital-twin/wenyucheng/7.webp",
          "/img/digital-twin/wenyucheng/8.webp",
          "/img/digital-twin/wenyucheng/9.webp",
          "/img/digital-twin/wenyucheng/10.webp",
        ],
        aspect: "video",
        artboardCount: 10,
      },
      {
        id: "twin-2",
        title: "盐城西伏河零碳园区",
        subtitle: "UI + 建模 + 3D美术 + 3D开发 · 标杆项目 · QGIS + Blender + UE5 + WebSocket",
        role: "全栈数字孪生开发 & 美术",
        year: "2024—2025",
        tags: ["零碳园区", "UE5 + WebUI", "WebSocket实时通信", "标杆项目"],
        summary:
          "基于 QGIS + Blender 构建零碳园区场景，通过 UE5 蓝图开发 3D 交互与 POI 撒点弹窗，结合 VaRest 接入数据与 WebUI 嵌套图表，实现大屏展厅实时监控与展示落地。",
        highlights: [
          "首批落地标杆项目，助力集团拿下约 3000 万元级软硬件总包",
          "打通 WebSocket 实时数据与 UE5 3D 场景双向通信",
        ],
        image: "/img/digital-twin/05.webp",
        secondaryImages: [
          "/img/digital-twin/xifuhe/2.mp4",
          "/img/digital-twin/06.webp",
        ],
        aspect: "video",
        artboardCount: 3,
      },
      {
        id: "twin-3",
        title: "其他3D数字孪生项目速览",
        subtitle: "UI + 建模 + 美术 + 开发 · 国际物流园区 / 智慧医院 / 校园孪生 / 智慧服务区 / 体感交互",
        role: "全栈数字孪生开发 & 美术",
        year: "2023—2025",
        tags: ["智慧物流", "智慧医院", "智慧校园", "手势体感交互"],
        summary:
          "覆盖国际物流产业园、中国医科大学附属第一医院、天元公学西站校区、滆湖智慧服务区、星星充电智能充电网及海岛风电手势体感交互等多个 3D 数字孪生落地项目。",
        highlights: [
          "覆盖园区、医院、校园、交通服务区与能源多行业场景",
          "支持大屏展厅汇报与手势体感等多模态交互形式",
        ],
        image: "/img/digital-twin/other-cover.webp",
        secondaryImages: [
          "/img/digital-twin/kanghua/demo.mp4",
          "/img/digital-twin/kanghua/01.webp",
          "/img/digital-twin/kanghua/02.webp",
          "/img/digital-twin/kanghua/03.webp",
          "/img/digital-twin/kanghua/04.webp",
          "/img/digital-twin/other-01.webp",
          "/img/digital-twin/other-02.webp",
          "/img/digital-twin/other-03.webp",
          "/img/digital-twin/other-04.webp",
          "/img/digital-twin/other-05.webp",
          "/img/digital-twin/other-06.webp",
          "/img/digital-twin/other-07.webp",
          "/img/digital-twin/other-08.webp",
          "/img/digital-twin/other-09.webp",
          "/img/digital-twin/other-10.webp",
          "/img/digital-twin/other-11.webp",
          "/img/digital-twin/other-12.webp",
          "/img/digital-twin/other-13.webp",
          "/img/digital-twin/other-14.portrait.mp4",
          "/img/digital-twin/other-15.webp",
          "/img/digital-twin/other-16.webp",
          "/img/digital-twin/other-17.webp",
        ],
        aspect: "video",
        artboardCount: 23,
      },
      {
        id: "twin-4",
        title: "可视化UI设计项目速览",
        subtitle: "只做设计，由前端开发 · 储能监控 / 企业展厅 / 旅游大数据 / 亚运会指挥调度 / 经济驾驶舱",
        role: "数据可视化 UI 设计师",
        year: "2022—2024",
        tags: ["数据可视化", "指挥调度大屏", "数字展厅UI", "驾驶舱设计"],
        summary:
          "精选多个大型数据可视化与指挥大屏 UI 设计项目，涵盖储能监控可视化平台、企业线上数字展厅、杭州旅游数据可视化、杭州亚运会开闭幕式智能指挥调度系统及城市经济管理驾驶舱。",
        highlights: [
          "兼顾远距大屏数据可读性与复杂态势信息层级",
          "沉淀多套深色科技风与浅色政务风可视化视觉体系",
        ],
        image: "/img/digital-twin/12.webp",
        secondaryImages: [
          "/img/digital-twin/viz-ui/1.mp4",
          "/img/digital-twin/viz-ui/2.anim.webp",
          "/img/digital-twin/viz-ui/3.mp4",
          "/img/digital-twin/viz-ui/4.anim.webp",
          "/img/digital-twin/viz-ui/6.webp",
          "/img/digital-twin/viz-ui/7.webp",
          "/img/digital-twin/viz-ui/8.webp",
        ],
        aspect: "video",
        artboardCount: 8,
      },
    ],
  },
  {
    id: "3d-visual",
    indexLabel: "05",
    name: "3D美术视觉(非AI)",
    shortName: "3D视觉",
    englishName: "3D Art & Visuals",
    revealTitle: "3D美术视觉(非AI)",
    description:
      "探索光影、材质、构图与实时渲染的视觉边界，以雕塑感与氛围美学赋能品牌主视觉、产品发布与空间叙事。",
    accentGradient: "from-foreground/[0.04] via-foreground/[0.015] to-transparent",
    projects: [
      {
        id: "3d-1",
        title: "建站写实视觉（非AI）",
        subtitle: "光储充场站写实 3D 效果图与视频",
        role: "3D 技术美术",
        year: "2023—2025",
        tags: ["UE5 / Blender", "建站效果图"],
        summary:
          "涵盖多类海外与国内光储充智慧能源场站的非 AI 写实 3D 效果图与动画表现。",
        highlights: [
          "全流程非 AI 手工建模布光渲染，支撑海内外多类能源建站项目汇报",
        ],
        image: "/img/3d-visual/01.mp4",
        secondaryImages: [
          "/img/3d-visual/02.mp4",
          "/img/3d-visual/03.mp4",
          "/img/3d-visual/04.mp4",
          "/img/3d-visual/05-a.webp",
          "/img/3d-visual/05-b.webp",
          "/img/3d-visual/06.webp",
          "/img/3d-visual/07.webp",
          "/img/3d-visual/08.webp",
          "/img/3d-visual/09.webp",
          "/img/3d-visual/10.webp",
          "/img/3d-visual/11.webp",
          "/img/3d-visual/12.webp",
        ],
        aspect: "video",
        artboardCount: 13,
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
