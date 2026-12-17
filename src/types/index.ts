export type CurrencyCode = 'CNY' | 'USD' | 'EUR' | 'GBP';

export type ViewMode = 'grid' | 'list' | 'card' | 'table-standard' | 'table-grouped';
export type FilterLayout = 'sidebar' | 'top';
export type FilterDisplayMode = 'expanded' | 'compact';
export type HeaderMode = 'default' | 'hero';
export type SeriesDisplayMode = 'tabs' | 'icon-grid' | 'horizontal-scroll' | 'segmented' | 'dropdown-tree';
export type IndustryDisplayMode = 'full-card' | 'compact-grid' | 'horizontal-scroll' | 'dropdown' | 'tabs';
export type DetailModalSize = 'md' | 'lg' | 'xl' | 'full';

export interface PriceTier {
  label: string;
  minQty: number;
  maxQty: number | null;
  unitPrice: number; // CNY
}

export interface ProductReview {
  id: string;
  author: string;
  company: string;
  rating: number;
  date: string;
  content: string;
  helpful: number;
  verified: boolean;
}

export interface ProductDocument {
  id: string;
  title: string;
  format: 'PDF' | 'DWG' | 'STEP';
  size: string;
  category: string;
}

export interface RelayProduct {
  id: string;
  model: string;
  brand: string;
  brandOrigin: 'international' | 'domestic';
  seriesId: string;
  seriesName: string;
  industries: string[];
  price: number; // CNY base price
  priceTiers: PriceTier[];
  stock: number;
  recommended: boolean;
  coilVoltage: string;
  contactConfig: string;
  ratedCurrent: number; // A
  ratedVoltage: string;
  mountType: string;
  operatingTemp: string;
  coilPower: number; // W
  mechanicalLife: string;
  electricalLife: string;
  contactMaterial: string;
  dimensions: string;
  weight: string;
  certifications: string[];
  features: string[];
  description: string;
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  documents: ProductDocument[];
  imageColor: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  enName: string;
  icon: string;
  description: string;
  enabled: boolean;
  isExample: boolean;
  productCount: number;
  updatedAt: string;
  sourceApp: string;
  dataSource: string;
}

export interface IndustryItem {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  enabled: boolean;
}

export interface SeriesItem {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
}

export type TouchpointTier =
  | 'core-conversion'
  | 'trust-building'
  | 'decision-support'
  | 'experience-exploration'
  | 'service-assurance'
  | 'international';

export interface TouchpointItem {
  id: string;
  name: string;
  description: string;
  tier: TouchpointTier;
  tierLabel: string;
  enabled: boolean;
  developed: boolean;
  recommended?: boolean;
  planned?: boolean;
  configurable?: boolean;
  features: string[];
  conversionLift?: string;
  portalTabs?: string[];
  portalMetrics?: { label: string; value: string; delta?: string }[];
}

export type CascadeChildBehavior = 'disabled' | 'hidden';
export type CascadeUnmatchedBehavior = 'hide' | 'grey-out';
export type CascadeQueryTrigger = 'realtime' | 'on-complete';

export interface FilterCascadeChain {
  id: string;
  name: string;
  fieldKeys: FilterFieldConfig['key'][];
  categoryTreeIds?: string[]; // Multi-select parent category tree root IDs (parent-only, non-empty)
  enabled: boolean;
}

export interface FilterCascadeRuleConfig {
  enabled: boolean;
  greyOutEmpty: boolean;
  echoSelected: boolean;
  childBehavior: CascadeChildBehavior;
  unmatchedOptionBehavior: CascadeUnmatchedBehavior;
  queryTrigger: CascadeQueryTrigger;
  chains: FilterCascadeChain[];
}

export interface FilterFieldConfig {
  id: string;
  key: 'brand' | 'series' | 'coilVoltage' | 'contactConfig' | 'ratedCurrent' | 'mountType' | 'price' | 'operatingTemp' | 'certifications';
  label: string;
  type: 'checkbox' | 'radio' | 'range';
  enabled: boolean;
  order: number;
}

export interface CategoryTreeNode {
  id: string;
  name: string;
  description: string;
  icon: string;
  parentId?: string;
  seriesIds: string[];
  children?: CategoryTreeNode[];
}

export type CategorySelectionMode = 'all' | 'custom';
export type CategoryDisplayScope = 'selected-only' | 'children-only' | 'parent-and-children';

export interface CategoryDisplayConfig {
  mode: CategorySelectionMode;
  scope: CategoryDisplayScope;
  selectedIds: string[];
}

export interface ListFieldConfig {
  id: string;
  key: string;
  label: string;
  visible: boolean;
  fixed?: boolean;
  highlighted?: boolean;
  isAction?: boolean;
  order: number;
}

export interface StepResultExportConfig {
  enabled: boolean;
  enableCopyText: boolean;
  enableExcel: boolean;
  enablePdf: boolean;
  reportTitle: string;
  includeSelectedCriteria: boolean;
  includeSpecs: boolean;
  includePriceStock: boolean;
  includeCompanyFooter: boolean;
}

export type StepContainerStyle = '标准模式' | '内嵌模式' | '极简模式' | '全屏向导';
export type StepIndicatorStyle = '数字' | '进度条' | '纵向步骤' | '页签';
export type StepResultCardStyle = '详情横版' | '紧凑列表' | '产品卡片' | '对比视图';
export type StepWizardMode = 'smart' | 'both' | 'step-only';
export type MobileIndicatorMode = 'progress-bar' | 'scroll-tabs' | 'dropdown';
export type MobilePanelMode = 'bottom-drawer' | 'top-collapse' | 'hidden';

export interface StepWizardResponsiveConfig {
  tabletMaxColumns: 1 | 2;
  mobileCardColumns: 1 | 2;
  mobileIndicatorMode: MobileIndicatorMode;
  mobilePanelMode: MobilePanelMode;
  mobileCompactBanner: boolean;
  mobileStickyFooter: boolean;
}

export interface StepWizardLayoutConfig {
  singlePage: boolean;
  stepStyle: StepContainerStyle;
  indicatorStyle: StepIndicatorStyle;
  resultCardStyle: StepResultCardStyle;
  realtimePanel: boolean;
  showEmptyPanel: boolean;
  showResultProductList: boolean;
  responsive: StepWizardResponsiveConfig;
}

export interface StepWizardStepDef {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  columns?: 1 | 2 | 3;
  allowSkip?: boolean;
  isResult?: boolean;
}

export interface StepWizardConfig {
  enabled: boolean;
  mode: StepWizardMode;
  autoShowOnFirstVisit: boolean;
  steps: StepWizardStepDef[];
  safetyMargins: {
    resistive: number;
    inductive: number;
    capacitive: number;
  };
  weightStrategy: 'spec-first' | 'price-first' | 'brand-first';
  recommendedCount: number;
  showProgressBar: boolean;
  allowSkip: boolean;
  saveHistory: boolean;
  exportReport: StepResultExportConfig;
  layout: StepWizardLayoutConfig;
}

export interface CustomerServiceConfig {
  botName: string;
  welcomeMessage: string;
  service24x7: boolean;
  autoReply: boolean;
  sessionTimeoutMin: number;
  position: 'bottom-right' | 'bottom-left';
  aiSkills: {
    smartRecommend: boolean;
    specCompare: boolean;
    quoteEstimate: boolean;
    datasheetLookup: boolean;
    orderTracking: boolean;
  };
  leadCapture: {
    enabled: boolean;
    channels: Record<string, boolean>;
    triggerOnCart: boolean;
    triggerOnCompare: boolean;
    incentiveText: string;
  };
  humanHandoff: {
    aiFirst: boolean;
    slaUrgent: string;
    slaVip: string;
    slaTech: string;
    slaNormal: string;
  };
  memberCenterEnabled: boolean;
}

export interface GlossaryTerm {
  id: string;
  zh: string;
  en: string;
  usageCount: number;
}

export interface CompareFieldConfig {
  id: string;
  key: string;
  label: string;
  alias: string;
  fieldType: 'text' | 'image';
  position: 'header' | 'content';
  enabled: boolean;
  order: number;
}

export interface SmartSearchConfig {
  enabled: boolean;
  searchableFields: string[];
  maxSuggestions: number;
  highlightKeyword: boolean;
  layout: 'image-text' | 'compact' | 'spec-card';
  displayFields: {
    showImage: boolean;
    showTitle: boolean;
    showSummary: boolean;
    specTags: string[];
    rightField: 'price' | 'stock' | 'none';
  };
}

export interface TouchpointConfigs {
  compare: {
    showHeaderImage: boolean;
    headerImageFieldKey?: string; // '' = 未配置（前台空不占位）
    headerTitleFieldKey?: string; // '' = 未配置（前台空不占位）
    headerImageRatio: '4:3' | '1:1';
    fields: CompareFieldConfig[];
  };
  smartSearch: SmartSearchConfig;
}

export type PortalSettingTab =
  | '综合介绍'
  | '数据设置'
  | '步骤编排'
  | '价值触点'
  | '布局设置'
  | '风格设置'
  | '语言与文字'
  | '深度配置';

export interface ChangelogGuideTarget {
  tab: PortalSettingTab;
  anchorId: string;
  title: string;
  steps: { title: string; desc: string }[];
}

export interface ChangelogItem {
  module: string;
  type: 'UI优化' | '新增功能' | '后台配置' | '前后台联动';
  group?: 'improvement' | 'fix';
  audiences: ('designer' | 'developer' | 'pm')[];
  summary: string;
  guide?: ChangelogGuideTarget;
  before?: string;
  after?: string;
  files?: string[];
  acceptance?: string;
}

export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  overview?: string;
  items: ChangelogItem[];
}

export interface SystemConfig {
  version: string;
  lastSavedAt: string;
  passcodes: {
    systemAdmin: string;
    quickRelay: string;
  };
  copy: {
    companyDemoName: string;
    brandName: string;
    brandEnName: string;
    systemTitle: string;
    systemSubtitle: string;
    searchPlaceholder: string;
    industrySectionTitle: string;
    industrySectionSubtitle: string;
    seriesSectionTitle: string;
    seriesSectionSubtitle: string;
    expertBannerTitle: string;
    expertBannerSubtitle: string;
    inquiryPromiseText: string;
    sampleRuleText: string;
    cartDemoNotice: string;
    footerCompanyDesc: string;
    footerConsultTitle: string;
    footerConsultBtnText: string;
    demoNavItems: string[];
  };
  layout: {
    headerMode: HeaderMode;
    seriesDisplayMode: SeriesDisplayMode;
    industryDisplayMode: IndustryDisplayMode;
    enabledFilterLayouts: FilterLayout[];
    defaultFilterLayout: FilterLayout;
    defaultFilterDisplayMode: FilterDisplayMode;
    enabledViewModes: ViewMode[];
    defaultViewMode: ViewMode;
    defaultPageSize: number;
    detailModal: {
      openMode: 'modal' | 'page';
      size: DetailModalSize;
      showGallery: boolean;
      showSpecs: boolean;
      showDescription: boolean;
      showRecommended: boolean;
      showBottomGuide: boolean;
      specColumns: 2 | 3;
      showSpecBadges: boolean;
      mobileFullscreen: boolean;
    };
  };
  style: {
    logoText: string;
    logoImageUrl: string;
    primaryColor: string;
    heroBgImageUrl: string;
    heroBgOpacity: number;
    heroGradient: [string, string, string];
    seriesGradient: [string, string, string];
    seriesBorderColor: string;
    industryGradient: [string, string, string];
    industryBorderColor: string;
    pageBgMode: 'solid' | 'image';
    pageBgColor: string;
    pageBgImageUrl: string;
    showSiteHeaderFooter: boolean;
    headerTopOffset: string;
    visualRadius: string;
    visualGap: string;
    visualShadow: number;
  };
  dataConfig: {
    sourceApp: string;
    dataSource: string;
    attributeTemplateName: string;
    syncedRecordCount: number;
  };
  language: {
    currentLang: 'zh-CN' | 'en-US';
    aiAssistTranslate: boolean;
    preserveGlossary: boolean;
    glossary: GlossaryTerm[];
  };
  stepWizard: StepWizardConfig;
  deepConfig: {
    filterFields: FilterFieldConfig[];
    listFieldsByView: Record<ViewMode, ListFieldConfig[]>;
    categoryDisplay: CategoryDisplayConfig;
    filterCascade: FilterCascadeRuleConfig;
    autoHideEmptyFields: boolean;
    highlightKeySpecs: boolean;
    autoConvertUnits: boolean;
    allowUserFieldCustomize: boolean;
    rememberUserPrefs: boolean;
  };
  businessParams: {
    maxCompareCount: number;
    maxSavedFilterPlans: number;
    maxSampleQtyPerModel: number;
    currentRangeMax: number;
    priceRangeMax: number;
    currencyRates: Record<CurrencyCode, number>;
    tradeTerms: {
      moq: number;
      leadTime: string;
      warrantyMonths: number;
      port: string;
      paymentTerms: string;
    };
  };
  featureFlags: {
    enableSmartSelection: boolean;
    enableCompare: boolean;
    enableInquiry: boolean;
    enableSample: boolean;
    enableCart: boolean;
    enableFavorites: boolean;
    enableSavedFilters: boolean;
    enableBatchExport: boolean;
    enableCustomerService: boolean;
    enableFloatingCategoryDock: boolean;
  };
  categories: CategoryItem[];
  industries: IndustryItem[];
  series: SeriesItem[];
  touchpoints: TouchpointItem[];
  touchpointConfigs: TouchpointConfigs;
  customerService: CustomerServiceConfig;
}

export interface FilterState {
  search: string;
  industryId: string;
  seriesId: string;
  coilVoltages: string[];
  contactConfigs: string[];
  brands: string[];
  mountTypes: string[];
  certifications: string[];
  currentRange: [number, number];
  priceRange: [number, number];
}

export interface BasketItem {
  productId: string;
  quantity: number;
  note?: string;
}

export interface SavedFilterPlan {
  id: string;
  name: string;
  createdAt: string;
  filters: FilterState;
  matchCount: number;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

export interface SampleSubmissionRecord {
  id: string;
  formNo: string;
  status: '待审核' | '已通过' | '已发货' | '已驳回';
  visibleStatus: '显示' | '隐藏';
  submitter: string;
  submittedAt: string;
  device: 'PC端' | '移动端';
  ip: string;
  ipLocation: string;
  sourceUrl: string;
  visitorSource: string;
  appName: string;
  dataSource: string;
  phone: string;
  address: string;
  company: string;
  email: string;
  note: string;
  contactName: string;
  purpose: string;
  expectedDate: string;
  productSummary: string;
  totalQty: number;
  site: string;
}

export interface InquirySubmissionRecord {
  id: string;
  formNo: string;
  status: '待处理' | '已报价' | '跟进中' | '已完成';
  visibleStatus: '显示' | '隐藏';
  submitter: string;
  submittedAt: string;
  device: 'PC端' | '移动端';
  ip: string;
  ipLocation: string;
  sourceUrl: string;
  visitorSource: string;
  contactName: string;
  appName: string;
  email: string;
  dataSource: string;
  phone: string;
  company: string;
  requirement: string;
  productSummary: string;
  totalQty: number;
  site: string;
}
