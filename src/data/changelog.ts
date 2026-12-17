import { ChangelogEntry } from '../types';

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    version: 'v2.4.17',
    date: '2026年12月16日',
    title: '分步筛选后台全驱动三套风格、独立结果汇总页与多端响应式配置',
    overview: '此版本将三种前端分步筛选形态完全映射至后台控制项组合，默认启用「全屏向导 + 页签 + 独立结果汇总页」风格，并新增多端响应式配置与三端视口预览。',
    items: [
      {
        module: '分步筛选',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm', 'designer'],
        summary: '升级「全屏向导 + 页签」为默认前台分步样式，支持实心主题色顶栏横幅、右上角「重新选型」按钮、横向页签步骤条及独立「结果」分组汇总页（含修改参数、导出报告多格式菜单与可开关下方匹配产品列表）。',
        guide: {
          tab: '布局设置',
          anchorId: 'layout-mode-switcher',
          title: '自由组合后台控件切换三套前端风格',
          steps: [
            { title: '切换至「分步选型」', desc: '在布局设置左侧顶部切换至「分步选型」，自由组合步骤模式（标准模式/全屏向导）、指示器样式（数字/进度条/页签）与实时面板模式。' },
            { title: '保存并查看前台效果', desc: '点击右下角「保存并预览」，前台实时按后台组合渲染对应风格与独立结果汇总页。' },
          ],
        },
      },
      {
        module: '响应式配置',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm', 'designer'],
        summary: '布局设置新增「响应式配置」面板与右侧 PC / 平板 / 手机三端视口切换预览，支持配置平板/手机表单列数、移动端步骤导航降级、紧凑横幅、吸底操作栏及条件面板移动端形态。',
        guide: {
          tab: '布局设置',
          anchorId: 'step-responsive-config',
          title: '配置分步筛选多端响应式规则',
          steps: [
            { title: '展开「响应式配置」面板', desc: '在布局设置 → 分步选型中调整平板/手机列数、移动端指示器降级（进度条/横滑页签/下拉）及吸底操作栏。' },
            { title: '切换右侧 PC / 平板 / 手机预览', desc: '点击右侧预览栏顶部的设备切换图标，即刻核对三种屏幕宽度下的实时重排效果。' },
          ],
        },
      },
      {
        module: '步骤编排',
        type: '后台配置',
        group: 'fix',
        audiences: ['pm'],
        summary: '将「步骤编排」中的步骤名称、描述、每行显示字段列数与启停状态接入配置持久化，修改后同步驱动前台步骤与结果页分组汇总。',
        guide: {
          tab: '步骤编排',
          anchorId: 'step-type-selector',
          title: '编辑步骤名称与每行列数',
          steps: [
            { title: '调整任意步骤基本信息', desc: '选中步骤修改名称、描述或每行显示字段列数（1~3列），保存后前台桌面端自动按新列数排版。' },
          ],
        },
      },
    ],
  },
  {
    version: 'v2.4.16',
    date: '2026年12月14日',
    title: '步骤类型单选联动前台分步筛选入口与独占模式',
    overview: '此版本将「步骤编排 → 步骤类型」三个单选项（产品智能选型 / 分步筛选+产品智能选型 / 分步筛选）接入持久化并精确控制前台入口显示与视图路由。',
    items: [
      {
        module: '步骤编排',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm'],
        summary: '选择「产品智能选型」时前台仅展示产品列表筛选，隐藏专家横幅、工具栏与右下角所有分步筛选入口按钮。',
        guide: {
          tab: '步骤编排',
          anchorId: 'step-type-selector',
          title: '切换步骤类型控制前台展示形态',
          steps: [
            { title: '选择步骤类型单选', desc: '在「步骤编排」顶部切换三个单选之一，下方即时提示前台生效规则。' },
            { title: '保存并预览', desc: '点击右下角「保存并预览」即可在前台实时看到对应入口显隐或独占分步筛选效果。' },
          ],
        },
      },
      {
        module: '步骤编排',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm'],
        summary: '选择「分步筛选+产品智能选型」时同时展示产品列表筛选与分步筛选入口，支持双向切换；选择「分步筛选」时前台仅显示分步筛选向导并隐藏产品列表与返回列表入口。',
        guide: {
          tab: '步骤编排',
          anchorId: 'step-type-selector',
          title: '配置仅分步筛选模式',
          steps: [
            { title: '选中「分步筛选」', desc: '选中第三个单选并保存后，前台打开即直接进入分步选型，完成选型后原地展开推荐清单与导出报告。' },
          ],
        },
      },
      {
        module: '步骤编排',
        type: '后台配置',
        group: 'fix',
        audiences: ['pm'],
        summary: '修复此前步骤类型仅存于临时状态、刷新或保存后无法区分「混合模式」与「仅分步筛选」的问题。',
        guide: {
          tab: '步骤编排',
          anchorId: 'step-type-selector',
          title: '检查步骤类型持久化',
          steps: [
            { title: '切换并保存验证', desc: '切换任意单选并保存后，重新进入后台仍保持所选状态，右侧预览同步反映入口显隐。' },
          ],
        },
      },
    ],
  },
  {
    version: 'v2.4.15',
    date: '2026年12月14日',
    title: '分步选型前后台 1:1 视觉还原（卡片头部指示器、工况灰底输入与右侧悬浮选型条件卡）',
    overview: '此版本按真实分步选型视觉规范 1:1 复刻了前台向导与后台右侧实时预览，统一白底主卡片、头部内嵌数字/进度条指示器及右侧独立悬浮「选型条件」侧栏。',
    items: [
      {
        module: '分步选型UI',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm', 'designer'],
        summary: '进入分步选型时隐藏顶部行业/系列/专家横幅，直接展示「← 返回产品列表」与清爽白底主卡片，卡片头部左置标题、右置内嵌数字/进度条步骤指示器。',
        guide: {
          tab: '布局设置',
          anchorId: 'layout-mode-switcher',
          title: '查看分步选型 1:1 实时预览',
          steps: [
            { title: '切换至「分步选型」', desc: '在布局设置左侧顶部点击「分步选型」，右侧实时展示 1:1 前台分步卡片效果。' },
            { title: '切换步骤指示器样式', desc: '点击「数字 / 进度条 / 纵向步骤 / 页签」可直观对比内嵌圆形节点与右侧进度条形态。' },
          ],
        },
      },
      {
        module: '分步选型UI',
        type: 'UI优化',
        group: 'improvement',
        audiences: ['designer'],
        summary: '步骤1升级为3列带图标与右上角选中勾标卡片，步骤2采用灰底内嵌单位输入框与暖黄提示条，底部新增「当前匹配 N 个产品」与「预览产品」展开条。',
        guide: {
          tab: '布局设置',
          anchorId: 'layout-mode-switcher',
          title: '预览各步骤交互与结果卡片',
          steps: [
            { title: '点击步骤切换查看', desc: '在右侧实时预览中点击「下一步 >」可直接预览步骤1行业卡片与步骤2工况表单。' },
          ],
        },
      },
      {
        module: '分步选型UI',
        type: '前后台联动',
        group: 'fix',
        audiences: ['pm', 'designer'],
        summary: '开启「实时匹配结果面板」时升级为右侧独立圆角悬浮卡片，顶部采用主题色实心标题栏「选型条件」，下方联动展示已选条件标签与实时匹配清单。',
        guide: {
          tab: '布局设置',
          anchorId: 'layout-mode-switcher',
          title: '开启右侧独立「选型条件」悬浮面板',
          steps: [
            { title: '打开「实时匹配结果面板」', desc: '在布局设置 → 分步选型中开启该开关，右侧立即出现主题色标题栏的悬浮「选型条件」卡片。' },
          ],
        },
      },
    ],
  },
  {
    version: 'v2.4.14',
    date: '2026年12月14日',
    title: '分步选型布局与风格设置全量开关联动预览及前台生效',
    overview: '此版本打通了布局设置「分步选型」与风格设置的所有功能开关，点击任意开关即可实时刷新右侧预览并在保存后同步生效至前台页面。',
    items: [
      {
        module: '布局设置',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm'],
        summary: '分步选型 6 项开关（单页展示、步骤风格、步骤指示器、结果卡片、实时匹配结果面板、无匹配时空态面板）全部接入草稿持久化与前后台实时联动。',
        guide: {
          tab: '布局设置',
          anchorId: 'layout-mode-switcher',
          title: '配置分步选型布局并实时预览',
          steps: [
            { title: '切换至「分步选型」', desc: '点击左侧顶部的「分步选型」模式标签，展开 6 项分步布局控件。' },
            { title: '点击开关观察右侧实时变化', desc: '逐项切换单页模式、4种步骤风格/指示器/结果卡片与实时匹配面板，保存后同步生效至前台向导。' },
          ],
        },
      },
      {
        module: '风格设置',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm'],
        summary: '背景图片上传与透明度、顶部预留高度、组件圆角/卡片间距/阴影深度等风格细节全部接入实时预览与前台页面渲染。',
        guide: {
          tab: '风格设置',
          anchorId: 'style-mode-switcher',
          title: '调整风格细节与页面背景',
          steps: [
            { title: '选择主题与页面背景', desc: '在风格设置中配置主题色、纯色/图片背景（支持本地上传或工业示例图）及透明度。' },
            { title: '微调视觉细节并保存', desc: '修改顶部预留高度、圆角、间距与阴影深度，右侧实时可见，保存后前台同步更新。' },
          ],
        },
      },
      {
        module: '布局与风格',
        type: '后台配置',
        group: 'fix',
        audiences: ['pm'],
        summary: '修复此前分步布局和视觉细节仅存于临时本地状态、切换页面或保存后未同步前台的问题。',
        guide: {
          tab: '布局设置',
          anchorId: 'layout-mode-switcher',
          title: '验证保存与持久化生效',
          steps: [
            { title: '保存并预览', desc: '调整任意布局或风格开关后点击右下角「保存并预览」，进入前台「智能选型向导」即可看到一致效果。' },
          ],
        },
      },
    ],
  },
  {
    version: 'v2.4.13',
    date: '2026年12月14日',
    title: '产品对比固定表头字段、多选新增字段弹窗与拖拽排序',
    overview: '此版本重构了产品对比配置体验，支持固定表头图片/标题绑定、统一数据源多选弹窗以及内容字段拖拽排序。',
    items: [
      {
        module: '产品对比',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm'],
        summary: '顶部新增固定字段「图片」和「标题」（不可拖拽），未配置时前台展示为空且不占位。',
        guide: {
          tab: '价值触点',
          anchorId: 'tp-card-compare',
          title: '配置产品对比固定字段',
          steps: [
            { title: '打开产品对比配置', desc: '点击高亮卡片「产品对比功能」右下角的「配置服务」。' },
            { title: '绑定顶部图片与标题', desc: '在固定字段区选择对应数据源字段，选「不配置」则前台为空不占位。' },
          ],
        },
      },
      {
        module: '产品对比',
        type: 'UI优化',
        group: 'improvement',
        audiences: ['pm'],
        summary: '移除外露自定义图片添加框，统一点击「添加字段」弹窗多选数据源全部文本与图片字段。',
        guide: {
          tab: '价值触点',
          anchorId: 'tp-card-compare',
          title: '多选添加数据源对比字段',
          steps: [
            { title: '点击「+ 添加字段」', desc: '在产品对比配置弹窗中点击「+ 添加字段」，弹出全量数据源多选列表。' },
            { title: '批量勾选并确定', desc: '一次勾选多个文本或图片字段，点击确定批量加入对比内容列表。' },
          ],
        },
      },
      {
        module: '产品对比',
        type: '后台配置',
        group: 'fix',
        audiences: ['pm'],
        summary: '下方对比字段支持拖拽排序与自定义别名，修改别名后前台展示别名，留空默认展示字段名称。',
        guide: {
          tab: '价值触点',
          anchorId: 'tp-card-compare',
          title: '拖拽排序与别名设置',
          steps: [
            { title: '拖拽调整顺序', desc: '按住任意非固定字段左侧手柄拖拽即可重排前台展示顺序。' },
            { title: '按需填写显示别名', desc: '输入别名即优先展示别名，留空则默认展示原字段名称。' },
          ],
        },
      },
    ],
  },
  {
    version: 'v2.4.12',
    date: '2026年12月11日',
    title: '多级筛选字段级联、任意层级绑定分类与拖拽排序',
    overview: '此版本在深度配置中新增通用 2～N 级筛选字段级联引擎，支持分类绑在任意层级、不匹配项隐藏/置灰及拖拽同步模拟。',
    items: [
      {
        module: '筛选级联',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm'],
        summary: '支持在「筛选展示规则」中配置任意 2～N 级字段级联链，选定上级后动态返回下级有效选项。',
        guide: {
          tab: '深度配置',
          anchorId: 'deep-filter-cascade',
          title: '配置多级筛选级联关系',
          steps: [
            { title: '新增或加载级联链', desc: '在「字段级联关联关系配置」中新增级联关系或点击「末级分类反查示例」。' },
            { title: '保存并预览', desc: '点击底部「保存并预览」，在前台体验逐级收敛筛选。' },
          ],
        },
      },
      {
        module: '筛选级联',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm'],
        summary: '支持将「所属分类」绑在首级或末级反查，并通过树型弹窗自由勾选绑定的父级与子分类范围。',
        guide: {
          tab: '深度配置',
          anchorId: 'deep-filter-cascade',
          title: '绑定分类数据源与拖拽排序',
          steps: [
            { title: '绑定分类数据源', desc: '在含「所属分类」的链条中点击「选择分类」，按需勾选父级或子分类。' },
            { title: '拖拽调整层级位置', desc: '直接拖拽各层级卡片可互换位置，下方汽配四级模拟实时同步生效。' },
          ],
        },
      },
      {
        module: '筛选级联',
        type: '后台配置',
        group: 'fix',
        audiences: ['pm'],
        summary: '新增未选上级禁用/逐级隐藏、不匹配项隐藏/置灰及选完级联后查询等行为规则配置。',
        guide: {
          tab: '深度配置',
          anchorId: 'deep-filter-cascade',
          title: '调整级联展示与查询规则',
          steps: [
            { title: '切换三条级联规则', desc: '在级联配置卡片下方分别设置未选上级策略、不匹配项处理与查询触发时机。' },
          ],
        },
      },
    ],
  },
  {
    version: 'v2.4.8',
    date: '2026年12月11日',
    title: '结果页导出报告配置、模式切换前置与前台真实预览',
    overview: '此版本新增分步选型结果页多格式导出报告配置，并将布局/风格设置升级为左侧模式切换与右侧真实前台预览。',
    items: [
      {
        module: '步骤编排',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm'],
        summary: '分步筛选「结果」节点新增导出报告配置，支持独立开关复制文本、下载Excel与下载PDF格式。',
        guide: {
          tab: '步骤编排',
          anchorId: 'step-result-export',
          title: '配置结果页导出报告',
          steps: [
            { title: '勾选导出格式', desc: '在「结果 → 导出报告配置」中按需开启复制文本、Excel 或 PDF 格式。' },
            { title: '保存同步前台', desc: '保存后在前台智能选型第 3 步结果区即可一键导出。' },
          ],
        },
      },
      {
        module: '布局与风格设置',
        type: 'UI优化',
        group: 'improvement',
        audiences: ['pm'],
        summary: '将「产品智能选型 / 分步选型」切换入口前置到左侧顶部，右侧实时预览升级为真实前台页面效果。',
        guide: {
          tab: '布局设置',
          anchorId: 'layout-mode-switcher',
          title: '体验左侧模式切换与真实预览',
          steps: [
            { title: '切换配置模式', desc: '点击左侧顶部「产品智能选型 / 分步选型」即可同步切换左侧配置与右侧前台预览。' },
          ],
        },
      },
      {
        module: '布局设置',
        type: '后台配置',
        group: 'fix',
        audiences: ['pm'],
        summary: '移除分步筛选安全余量系数配置区，并将「其他设置 → 品类开关」统一为公共通用开关。',
        guide: {
          tab: '布局设置',
          anchorId: 'layout-mode-switcher',
          title: '查看公共品类开关',
          steps: [
            { title: '查看左侧底部通用区', desc: '在「布局设置」左侧栏底部可随时启停所有模式共用的「品类开关」。' },
          ],
        },
      },
    ],
  },
  {
    version: 'v2.4.6',
    date: '2026年12月11日',
    title: '深度配置分类展示范围与字段弹窗统一优化',
    overview: '此版本支持自定义选择分类的前台层级展示范围，并统一优化了深度配置中所有非筛选字段的编辑弹窗。',
    items: [
      {
        module: '分类配置',
        type: '新增功能',
        group: 'improvement',
        audiences: ['pm'],
        summary: '选择分类时支持配置前台展示范围（仅选中分类 / 仅子集分类 / 父级和子集分类）并实时联动筛选。',
        guide: {
          tab: '深度配置',
          anchorId: 'deep-category-config',
          title: '配置树型分类与前台展示范围',
          steps: [
            { title: '打开选择分类弹窗', desc: '在「分类配置」点击「+ 新增分类 → 选择分类」。' },
            { title: '选择范围并保存', desc: '选定前台展示范围与树节点后点击确定并保存。' },
          ],
        },
      },
      {
        module: '深度配置',
        type: 'UI优化',
        group: 'fix',
        audiences: ['pm'],
        summary: '统一列表结果、分类配置与详情结果的字段编辑弹窗样式，优化留白与开关交互。',
        guide: {
          tab: '深度配置',
          anchorId: 'deep-category-config',
          title: '体验统一字段配置弹窗',
          steps: [
            { title: '点击任意字段编辑图标', desc: '在列表/分类/详情字段行点击蓝色编辑图标即可打开优化后的字段配置弹窗。' },
          ],
        },
      },
    ],
  },
  {
    version: 'v2.4.0',
    date: '2026年12月10日',
    title: '价值触点漏斗布局、智能联想搜索双配置与产品对比图片',
    overview: '此版本重塑了价值触点页面排版，并上线智能联想搜索数据源下拉配置、右侧常驻实时预览与产品对比图片比对。',
    items: [
      {
        module: '价值触点',
        type: 'UI优化',
        group: 'improvement',
        audiences: ['pm'],
        summary: '优化价值触点页面布局，按「核心转化 / 决策加速 / 留存协同」漏斗分组展示各项服务及完整度。',
        guide: {
          tab: '价值触点',
          anchorId: 'tp-overview',
          title: '查看价值触点漏斗布局',
          steps: [
            { title: '查看转化闭环看板', desc: '顶部看板实时展示已启用触点数量、完整度进度与状态筛选。' },
          ],
        },
      },
      {
        module: '智能联想搜索',
        type: '前后台联动',
        group: 'improvement',
        audiences: ['pm'],
        summary: '支持下拉即选即加可搜索字段与附属展示字段，弹窗右侧常驻 1:1 实时预览，默认条数 0 展示全部。',
        guide: {
          tab: '价值触点',
          anchorId: 'tp-card-search',
          title: '配置智能联想搜索',
          steps: [
            { title: '打开联想搜索配置', desc: '点击「智能联想搜索」卡片右下角的「配置服务」。' },
            { title: '下拉添加字段并实时预览', desc: '左侧下拉选中字段即自动添加，右侧同步预览下拉结果效果。' },
          ],
        },
      },
      {
        module: '产品对比',
        type: '新增功能',
        group: 'improvement',
        audiences: ['pm'],
        summary: '产品对比支持表头主图与内容区图片字段展示，前台支持点击弹出多型号大图灯箱比对。',
        guide: {
          tab: '价值触点',
          anchorId: 'tp-card-compare',
          title: '配置产品对比图片',
          steps: [
            { title: '打开产品对比配置', desc: '点击「产品对比功能」卡片右下角的「配置服务」即可配置主图与图片行。' },
          ],
        },
      },
    ],
  },
];

export function formatChangelogMarkdown(entries: ChangelogEntry[]): string {
  const lines: string[] = ['# 更新日志', ''];

  entries.forEach((entry) => {
    lines.push(`## ${entry.version} ${entry.title} (${entry.date})`);
    if (entry.overview) lines.push(entry.overview);
    const improvements = entry.items.filter((i) => i.group !== 'fix');
    const fixes = entry.items.filter((i) => i.group === 'fix');
    if (improvements.length > 0) {
      lines.push('', `### 改进 (${improvements.length})`);
      improvements.forEach((item) => lines.push(`- ${item.summary}`));
    }
    if (fixes.length > 0) {
      lines.push('', `### 修改 (${fixes.length})`);
      fixes.forEach((item) => lines.push(`- ${item.summary}`));
    }
    lines.push('');
  });

  return lines.join('\n');
}
