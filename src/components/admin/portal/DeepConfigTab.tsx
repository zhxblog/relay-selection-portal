import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Edit3,
  Trash2,
  Plus,
  Download,
  RotateCcw,
  X,
  GripVertical,
  Filter,
  List,
  FileText,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  FolderTree,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  CategoryDisplayScope,
  FilterFieldConfig,
  ListFieldConfig,
  SystemConfig,
  ViewMode,
} from '../../../types';
import { RELAY_CATEGORY_TREE, resolveDisplayCategories } from '../../../data/categories';
import { FilterCascadeConfigPanel } from './FilterCascadeConfigPanel';

const FIELD_POSITIONS: Record<string, string> = {
  image: '在图片位置显示',
  model: '在标题位置显示',
  brand: '在分类位置显示',
  seriesName: '在分类位置显示',
  price: '在价格位置显示',
  stock: '在库存位置显示',
  coilVoltage: '在参数位置显示',
  contactConfig: '在参数位置显示',
  ratedCurrent: '在参数位置显示',
  ratedVoltage: '在参数位置显示',
  mountType: '在备注位置显示',
  certifications: '在标签位置显示',
};

const FIELD_SOURCE_TAGS: Record<string, string> = {
  model: '产品标题',
  brand: '产品品牌',
  seriesName: '产品分类',
  coilVoltage: '线圈电压',
  contactConfig: '触点配置',
  ratedCurrent: '额定电流',
  ratedVoltage: '额定电压',
  mountType: '安装方式',
  certifications: '认证标准',
  price: '价格',
  stock: '库存',
  actions: '操作区',
};

interface CategoryFieldItem {
  id: string;
  label: string;
  sourceTag: string;
  positionTag: string;
  visible: boolean;
}

interface DetailFieldItem {
  id: string;
  label: string;
  positionTag: string;
  visible: boolean;
}

interface UnifiedFieldEdit {
  section: 'list' | 'category' | 'detail';
  id: string;
  fieldName: string;
  alias: string;
  positionTag?: string;
  fixed: boolean;
  visible: boolean;
  highlighted?: boolean;
  clickable?: boolean;
}

interface Props {
  draft: SystemConfig;
  setDraft: React.Dispatch<React.SetStateAction<SystemConfig>>;
  onExportJson: () => void;
  onResetDefault: () => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  highlightAnchorId?: string | null;
}

export const DeepConfigTab: React.FC<Props> = ({
  draft,
  setDraft,
  onExportJson,
  onResetDefault,
  showToast,
  highlightAnchorId,
}) => {
  const [deepView, setDeepView] = useState<ViewMode>('grid');
  const [editingFilter, setEditingFilter] = useState<FilterFieldConfig | null>(null);
  const [filterAlias, setFilterAlias] = useState('');
  const [filterGuide, setFilterGuide] = useState('');

  const [editingField, setEditingField] = useState<UnifiedFieldEdit | null>(null);

  // Interactive rule toggles (Section 2, 3, 4)
  const [listRules, setListRules] = useState({
    hideEmpty: true,
    highlightKey: true,
    enableSort: true,
  });
  const [sortFields, setSortFields] = useState<string[]>(['默认排序']);
  const [categoryFields, setCategoryFields] = useState<CategoryFieldItem[]>([
    { id: 'cf-name', label: '分类名称', sourceTag: '分类名称', positionTag: '在标题位置显示', visible: true },
    { id: 'cf-img', label: '图片', sourceTag: '分类图片', positionTag: '在图片位置显示', visible: true },
    { id: 'cf-note', label: '备注', sourceTag: '备注', positionTag: '在备注位置显示', visible: false },
  ]);
  const [catHideEmpty, setCatHideEmpty] = useState(true);
  const [detailFields, setDetailFields] = useState<DetailFieldItem[]>([
    { id: 'df-title', label: '标题', positionTag: '在标题位置显示', visible: true },
    { id: 'df-gallery', label: '轮播图', positionTag: '在图片位置显示', visible: true },
    { id: 'df-price', label: '价格', positionTag: '在价格位置显示', visible: true },
    { id: 'df-cat', label: '分类', positionTag: '在分类位置显示', visible: true },
    { id: 'df-stock', label: '库存', positionTag: '在库存位置显示', visible: true },
    { id: 'df-desc', label: '描述', positionTag: '在描述位置显示', visible: true },
    { id: 'df-detail', label: '详情', positionTag: '在详情位置显示', visible: true },
    { id: 'df-specs', label: '技术规格', positionTag: '在技术规格位置显示', visible: true },
  ]);
  const [detailRules, setDetailRules] = useState({
    hideEmpty: true,
    twoColSpecs: true,
  });

  // Section 3: + 新增分类 dropdown & 管理产品系列 tree modal
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [catDraftScope, setCatDraftScope] = useState<CategoryDisplayScope>(
    draft.deepConfig.categoryDisplay.scope
  );
  const [catDraftSelectedIds, setCatDraftSelectedIds] = useState<string[]>(
    draft.deepConfig.categoryDisplay.selectedIds
  );
  const [expandedParents, setExpandedParents] = useState<Record<string, boolean>>({
    'cat-electromagnetic': true,
    'cat-solid-timing': true,
    'cat-automotive-special': true,
  });

  const openCategoryTreeModal = () => {
    setCatMenuOpen(false);
    setCatDraftScope(draft.deepConfig.categoryDisplay.scope);
    setCatDraftSelectedIds([...draft.deepConfig.categoryDisplay.selectedIds]);
    setCatModalOpen(true);
  };

  const selectAllCategories = () => {
    setCatMenuOpen(false);
    setDraft((p) => ({
      ...p,
      deepConfig: {
        ...p.deepConfig,
        categoryDisplay: {
          ...p.deepConfig.categoryDisplay,
          mode: 'all',
        },
      },
    }));
    showToast('已切换为「全部分类」，前台将按当前分类风格展示所有分类', 'success');
  };

  const toggleTreeParent = (parentId: string, childIds: string[]) => {
    setCatDraftSelectedIds((prev) => {
      const hasParent = prev.includes(parentId);
      if (catDraftScope === 'parent-and-children') {
        if (hasParent) {
          return prev.filter((id) => id !== parentId && !childIds.includes(id));
        }
        return Array.from(new Set([...prev, parentId, ...childIds]));
      }
      // For selected-only or children-only, toggle the parent node cleanly
      if (hasParent) {
        return prev.filter((id) => id !== parentId);
      }
      return [...prev, parentId];
    });
  };

  const toggleTreeChild = (parentId: string, childId: string, allSiblingIds: string[]) => {
    setCatDraftSelectedIds((prev) => {
      const exists = prev.includes(childId);
      let next = exists ? prev.filter((id) => id !== childId) : [...prev, childId];
      if (catDraftScope === 'parent-and-children') {
        const anySiblingChecked = allSiblingIds.some((sid) => next.includes(sid));
        if (anySiblingChecked && !next.includes(parentId)) {
          next = [...next, parentId];
        } else if (!anySiblingChecked) {
          next = next.filter((id) => id !== parentId);
        }
      }
      return next;
    });
  };

  const saveCategoryTreeModal = () => {
    if (catDraftSelectedIds.length === 0) {
      showToast('请至少选择一个分类', 'warning');
      return;
    }
    setDraft((p) => ({
      ...p,
      deepConfig: {
        ...p.deepConfig,
        categoryDisplay: {
          mode: 'custom',
          scope: catDraftScope,
          selectedIds: catDraftSelectedIds,
        },
      },
    }));
    setCatModalOpen(false);
    showToast('已更新前台分类展示配置，点击底部「保存」即可同步至前台', 'success');
  };

  const SERIES_STYLE_LABELS: Record<string, string> = {
    tabs: '标签页模式',
    'icon-grid': '图标网格模式',
    'horizontal-scroll': '横向滚动模式',
    'dropdown-tree': '下拉树型分类模式',
    segmented: '分段胶囊模式',
  };

  const SCOPE_LABELS: Record<CategoryDisplayScope, string> = {
    'selected-only': '当前选中的分类',
    'children-only': '当前分类的子集分类',
    'parent-and-children': '当前选中的父级和子集分类',
  };

  const currentCatDisplay = draft.deepConfig.categoryDisplay;
  const resolvedCurrentCats = resolveDisplayCategories(currentCatDisplay);
  const resolvedModalPreview = resolveDisplayCategories({
    mode: 'custom',
    scope: catDraftScope,
    selectedIds: catDraftSelectedIds,
  });

  const openEditFilter = (f: FilterFieldConfig) => {
    setEditingFilter(f);
    setFilterAlias(f.label);
    setFilterGuide('');
  };

  const saveEditFilter = () => {
    if (!editingFilter) return;
    setDraft((p) => ({
      ...p,
      deepConfig: {
        ...p.deepConfig,
        filterFields: p.deepConfig.filterFields.map((x) =>
          x.id === editingFilter.id
            ? { ...x, label: filterAlias.trim() || x.label, type: editingFilter.type }
            : x
        ),
      },
    }));
    showToast('已更新筛选字段配置', 'success');
    setEditingFilter(null);
  };

  const openEditListField = (lf: ListFieldConfig) => {
    setEditingField({
      section: 'list',
      id: lf.id,
      fieldName: FIELD_SOURCE_TAGS[lf.key] ?? lf.label,
      alias: lf.label,
      positionTag: FIELD_POSITIONS[lf.key],
      fixed: Boolean(lf.fixed),
      visible: lf.visible,
      highlighted: Boolean(lf.highlighted),
      clickable: lf.key === 'model',
    });
  };

  const openEditCategoryField = (cf: CategoryFieldItem) => {
    setEditingField({
      section: 'category',
      id: cf.id,
      fieldName: cf.sourceTag,
      alias: cf.label,
      positionTag: cf.positionTag,
      fixed: cf.id === 'cf-name',
      visible: cf.visible,
    });
  };

  const openEditDetailField = (df: DetailFieldItem) => {
    setEditingField({
      section: 'detail',
      id: df.id,
      fieldName: df.label,
      alias: df.label,
      positionTag: df.positionTag,
      fixed: df.id === 'df-title',
      visible: df.visible,
    });
  };

  const saveEditField = () => {
    if (!editingField) return;
    const nextLabel = editingField.alias.trim() || editingField.fieldName;
    if (editingField.section === 'list') {
      setDraft((p) => ({
        ...p,
        deepConfig: {
          ...p.deepConfig,
          listFieldsByView: {
            ...p.deepConfig.listFieldsByView,
            [deepView]: p.deepConfig.listFieldsByView[deepView].map((x) =>
              x.id === editingField.id
                ? {
                    ...x,
                    label: nextLabel,
                    visible: editingField.fixed ? true : editingField.visible,
                    highlighted: Boolean(editingField.highlighted),
                  }
                : x
            ),
          },
        },
      }));
      showToast('已更新列表字段配置', 'success');
    } else if (editingField.section === 'category') {
      setCategoryFields((prev) =>
        prev.map((x) =>
          x.id === editingField.id
            ? { ...x, label: nextLabel, visible: editingField.fixed ? true : editingField.visible }
            : x
        )
      );
      showToast('已更新分类字段配置', 'success');
    } else {
      setDetailFields((prev) =>
        prev.map((x) =>
          x.id === editingField.id
            ? { ...x, label: nextLabel, visible: editingField.fixed ? true : editingField.visible }
            : x
        )
      );
      showToast('已更新详情字段配置', 'success');
    }
    setEditingField(null);
  };

  const moveFilter = (idx: number, dir: -1 | 1) => {
    const sorted = [...draft.deepConfig.filterFields].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    setDraft((p) => ({
      ...p,
      deepConfig: {
        ...p.deepConfig,
        filterFields: sorted.map((item, i) => ({ ...item, order: i + 1 })),
      },
    }));
  };

  const addSortField = () => {
    const candidates = ['价格升序', '库存优先', '推荐度排序', '最新上架'];
    const next = candidates.find((c) => !sortFields.includes(c));
    if (!next) {
      showToast('已添加全部可用排序字段', 'info');
      return;
    }
    setSortFields((prev) => [...prev, next]);
    showToast(`已添加排序字段「${next}」`, 'success');
  };

  const renderRuleRow = (label: string, enabled: boolean, onToggle: () => void) => (
    <button
      key={label}
      type="button"
      onClick={onToggle}
      className="w-full px-3.5 py-2.5 rounded-lg bg-[#f8fafc] hover:bg-gray-100/80 border border-gray-100 flex items-center justify-between text-left transition-colors"
    >
      <span className="text-[12px] text-gray-700 font-medium">{label}</span>
      {enabled ? (
        <CheckCircle2 className="w-4 h-4 text-[#10b981] flex-shrink-0" />
      ) : (
        <Circle className="w-4 h-4 text-gray-300 flex-shrink-0" />
      )}
    </button>
  );

  const sortedFilterFields = [...draft.deepConfig.filterFields].sort((a, b) => a.order - b.order);
  const currentListFields = draft.deepConfig.listFieldsByView[deepView] ?? [];

  return (
    <div className="space-y-6 text-xs">
      {/* Top Blue Intro Banner (1:1 Match to Reference Screenshot) */}
      <div className="px-4 py-3 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#334155] flex flex-wrap items-center justify-between gap-3 text-[12px]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#2563eb] flex-shrink-0" />
          <span>
            高级和深度配置项，用于精细化调整系统行为，包括筛选参数字段配置、结果展示字段、高级筛选逻辑等设置，满足个性化需求。
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            type="button"
            onClick={onExportJson}
            className="h-7 px-2.5 rounded border border-blue-200 bg-white text-gray-600 hover:text-blue-600 hover:border-blue-300 flex items-center gap-1 text-[11px]"
          >
            <Download className="w-3 h-3" /> 导出配置JSON
          </button>
          <button
            type="button"
            onClick={onResetDefault}
            className="h-7 px-2.5 rounded border border-red-200 bg-white text-red-600 hover:bg-red-50 flex items-center gap-1 text-[11px]"
          >
            <RotateCcw className="w-3 h-3" /> 重置默认
          </button>
        </div>
      </div>

      {/* SECTION 1: 筛选参数字段配置 */}
      <div className="space-y-3">
        <h3 className="font-bold text-[14px] text-gray-900 flex items-center gap-1.5">
          <Filter className="w-4 h-4 text-gray-700" />
          <span>筛选参数字段配置</span>
        </h3>

        <div className="p-5 rounded-xl border border-gray-200 bg-white space-y-5">
          {/* Sub-block: 字段管理 */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-[13px] text-gray-900">字段管理</div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  拖拽调整字段顺序，点击编辑按钮修改字段配置
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast('当前数据源全部筛选字段已同步至列表', 'info')}
                className="h-8 px-3 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-[12px] font-medium flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> 添加字段
              </button>
            </div>

            <div className="space-y-2">
              {sortedFilterFields.map((f, idx) => (
                <div
                  key={f.id}
                  className={`px-3.5 py-2.5 rounded-lg border flex items-center justify-between transition-colors ${
                    f.enabled
                      ? 'border-gray-200 bg-white hover:border-gray-300'
                      : 'border-gray-100 bg-gray-50/70 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
                    <GripVertical className="w-3.5 h-3.5 text-gray-300 flex-shrink-0 cursor-grab" />
                    <span className="font-semibold text-[12px] text-gray-800">{f.label}</span>
                    <span className="px-2 py-0.5 rounded bg-[#f3e8ff] text-[#7c3aed] text-[10px] font-medium">
                      {f.label}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#e0f2fe] text-[#0284c7] text-[10px] font-medium">
                      {f.type === 'range' ? '滑动范围' : f.type === 'radio' ? '单选' : '复选'}
                    </span>
                    {f.type === 'range' && (
                      <span className="text-[10px] text-gray-400 font-mono">0-500</span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveFilter(idx, -1)}
                      title="上移"
                      className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-25"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedFilterFields.length - 1}
                      onClick={() => moveFilter(idx, 1)}
                      title="下移"
                      className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-25"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditFilter(f)}
                      title="编辑筛选字段"
                      className="p-1 text-[#3b82f6] hover:text-blue-700"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          deepConfig: {
                            ...p.deepConfig,
                            filterFields: p.deepConfig.filterFields.map((x) =>
                              x.id === f.id ? { ...x, enabled: !x.enabled } : x
                            ),
                          },
                        }))
                      }
                      title={f.enabled ? '停用该筛选字段' : '恢复启用该筛选字段'}
                      className="p-1 text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sub-block: 筛选展示规则 */}
          <div className="space-y-2.5 pt-2 border-t border-gray-100">
            <div className="font-bold text-[13px] text-gray-900">筛选展示规则</div>
            <div className="space-y-1.5">
              {renderRuleRow('开启联动筛选', draft.deepConfig.filterCascade.enabled, () =>
                setDraft((p) => ({
                  ...p,
                  deepConfig: {
                    ...p.deepConfig,
                    filterCascade: {
                      ...p.deepConfig.filterCascade,
                      enabled: !p.deepConfig.filterCascade.enabled,
                    },
                  },
                }))
              )}
              {draft.deepConfig.filterCascade.enabled && (
                <FilterCascadeConfigPanel
                  draft={draft}
                  setDraft={setDraft}
                  showToast={showToast}
                  highlightAnchorId={highlightAnchorId}
                />
              )}
              {renderRuleRow('筛选置灰', draft.deepConfig.filterCascade.greyOutEmpty, () =>
                setDraft((p) => ({
                  ...p,
                  deepConfig: {
                    ...p.deepConfig,
                    filterCascade: {
                      ...p.deepConfig.filterCascade,
                      greyOutEmpty: !p.deepConfig.filterCascade.greyOutEmpty,
                    },
                  },
                }))
              )}
              {renderRuleRow('开启回显当前筛选条件', draft.deepConfig.filterCascade.echoSelected, () =>
                setDraft((p) => ({
                  ...p,
                  deepConfig: {
                    ...p.deepConfig,
                    filterCascade: {
                      ...p.deepConfig.filterCascade,
                      echoSelected: !p.deepConfig.filterCascade.echoSelected,
                    },
                  },
                }))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: 列表结果字段配置 */}
      <div className="space-y-3">
        <h3 className="font-bold text-[14px] text-gray-900 flex items-center gap-1.5">
          <List className="w-4 h-4 text-gray-700" />
          <span>列表结果字段配置</span>
        </h3>

        <div className="p-5 rounded-xl border border-gray-200 bg-white space-y-5">
          {/* View Mode Selector */}
          <div className="space-y-2">
            <div>
              <div className="font-bold text-[12px] text-gray-900">按展示视图配置字段</div>
              <div className="text-[11px] text-gray-400 mt-0.5">
                选择展示视图配置该视图下的字段顺序
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {([
                ['grid', '网格视图'],
                ['list', '列表视图'],
                ['card', '卡片视图'],
                ['table-standard', '表格标准视图'],
              ] as [ViewMode, string][]).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDeepView(id)}
                  className={`h-8 px-3.5 rounded-md text-[12px] font-medium transition-colors ${
                    deepView === id
                      ? 'bg-[#2563eb] text-white'
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-blue-300 hover:text-blue-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Sub-block: 字段列表 */}
          <div className="space-y-3 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-[13px] text-gray-900">字段列表</div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  拖拽调整字段顺序，点击编辑按钮修改字段配置
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => showToast('已根据当前视图同步所有视图字段与标题别名', 'success')}
                  className="h-8 px-3 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-[12px] font-medium flex items-center gap-1"
                >
                  <span>同步配置内容</span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>
                <button
                  type="button"
                  onClick={() => showToast('当前视图已包含全部可用字段', 'info')}
                  className="h-8 px-3 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-[12px] font-medium flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> 添加字段
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {currentListFields.map((lf) => (
                <div
                  key={lf.id}
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white hover:border-gray-300 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">
                    <GripVertical className="w-3.5 h-3.5 text-gray-300 flex-shrink-0 cursor-grab" />
                    <span className="font-semibold text-[12px] text-gray-800">{lf.label}</span>
                    <span className="px-2 py-0.5 rounded bg-[#f3e8ff] text-[#7c3aed] text-[10px] font-medium">
                      {FIELD_SOURCE_TAGS[lf.key] ?? lf.label}
                    </span>
                    {FIELD_POSITIONS[lf.key] && (
                      <span className="px-2 py-0.5 rounded bg-[#dcfce7] text-[#15803d] text-[10px] font-medium">
                        {FIELD_POSITIONS[lf.key]}
                      </span>
                    )}
                    {lf.fixed && (
                      <span className="px-2 py-0.5 rounded bg-[#e0f2fe] text-[#0284c7] text-[10px] font-medium">
                        固定
                      </span>
                    )}
                    {lf.highlighted && (
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 text-[10px] font-medium">
                        突显
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      disabled={lf.fixed}
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          deepConfig: {
                            ...p.deepConfig,
                            listFieldsByView: {
                              ...p.deepConfig.listFieldsByView,
                              [deepView]: p.deepConfig.listFieldsByView[deepView].map((x) =>
                                x.id === lf.id ? { ...x, visible: !x.visible } : x
                              ),
                            },
                          },
                        }))
                      }
                      title={lf.fixed ? '固定字段始终可见' : lf.visible ? '点击隐藏' : '点击显示'}
                      className={`p-1 disabled:opacity-50 ${
                        lf.visible ? 'text-[#10b981]' : 'text-gray-400'
                      }`}
                    >
                      {lf.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditListField(lf)}
                      title="字段配置设置"
                      className="p-1 text-[#3b82f6] hover:text-blue-700"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {!lf.fixed && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            deepConfig: {
                              ...p.deepConfig,
                              listFieldsByView: {
                                ...p.deepConfig.listFieldsByView,
                                [deepView]: p.deepConfig.listFieldsByView[deepView].map((x) =>
                                  x.id === lf.id ? { ...x, visible: false } : x
                                ),
                              },
                            },
                          }))
                        }
                        title="隐藏该字段"
                        className="p-1 text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sub-block: 字段展示规则 */}
          <div className="space-y-2.5 pt-2 border-t border-gray-100">
            <div className="font-bold text-[13px] text-gray-900">字段展示规则</div>
            <div className="space-y-1.5">
              {renderRuleRow('自动隐藏空字段', listRules.hideEmpty, () =>
                setListRules((r) => ({ ...r, hideEmpty: !r.hideEmpty }))
              )}
              {renderRuleRow('突出显示关键参数', listRules.highlightKey, () =>
                setListRules((r) => ({ ...r, highlightKey: !r.highlightKey }))
              )}
            </div>
          </div>

          {/* Sub-block: 产品排序规则 */}
          <div className="p-4 rounded-xl border border-gray-200 bg-white space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[12px] text-gray-800">产品排序规则</span>
              <button
                type="button"
                onClick={() => setListRules((r) => ({ ...r, enableSort: !r.enableSort }))}
              >
                {listRules.enableSort ? (
                  <CheckCircle2 className="w-4 h-4 text-[#10b981]" />
                ) : (
                  <Circle className="w-4 h-4 text-gray-300" />
                )}
              </button>
            </div>
            <div>
              <button
                type="button"
                onClick={addSortField}
                className="h-7 px-2.5 rounded border border-gray-200 bg-white hover:bg-gray-50 text-[11px] text-gray-600 inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> 排序字段
              </button>
            </div>
            <div className="space-y-1.5">
              {sortFields.map((sf) => (
                <div
                  key={sf}
                  className="px-3 py-2 rounded-lg border border-gray-200 bg-white flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-3.5 h-3.5 text-gray-300" />
                    <span className="px-2 py-0.5 rounded bg-[#f3e8ff] text-[#7c3aed] text-[10px] font-medium">
                      {sf}
                    </span>
                  </div>
                  {sf !== '默认排序' && (
                    <button
                      type="button"
                      onClick={() => setSortFields((prev) => prev.filter((x) => x !== sf))}
                      className="text-red-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: 分类配置 (Full-Width Card matching Reference Screenshot) */}
      <div
        data-guide-anchor="deep-category-config"
        className={`p-5 rounded-xl border bg-white space-y-5 transition-all ${
          highlightAnchorId === 'deep-category-config'
            ? 'border-[#2563eb] ring-2 ring-[#2563eb]/45 ring-offset-2 shadow-md'
            : 'border-gray-200'
        }`}
      >
        <div className="font-bold text-[14px] text-gray-900">分类配置</div>

        {/* 分类列表 */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[12px] text-gray-800">分类列表</span>
            <div className="relative">
              <button
                type="button"
                onClick={() => setCatMenuOpen((v) => !v)}
                className="h-7 px-3 rounded-md border border-blue-200 bg-[#eff6ff] hover:bg-blue-100/80 text-[11px] text-[#2563eb] font-medium inline-flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3 h-3" /> 新增分类 <ChevronDown className="w-3 h-3" />
              </button>

              {catMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-32 bg-white rounded-lg border border-gray-200 shadow-lg py-1 z-30">
                  <button
                    type="button"
                    onClick={selectAllCategories}
                    className={`w-full px-3 py-2 text-left text-[12px] hover:bg-blue-50 hover:text-[#2563eb] flex items-center justify-between ${
                      currentCatDisplay.mode === 'all' ? 'text-[#2563eb] font-semibold bg-blue-50/50' : 'text-gray-700'
                    }`}
                  >
                    <span>全部分类</span>
                    {currentCatDisplay.mode === 'all' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={openCategoryTreeModal}
                    className={`w-full px-3 py-2 text-left text-[12px] hover:bg-blue-50 hover:text-[#2563eb] flex items-center justify-between ${
                      currentCatDisplay.mode === 'custom' ? 'text-[#2563eb] font-semibold bg-blue-50/50' : 'text-gray-700'
                    }`}
                  >
                    <span>选择分类</span>
                    {currentCatDisplay.mode === 'custom' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>
          </div>

          {currentCatDisplay.mode === 'all' ? (
            <div className="px-3.5 py-2.5 rounded-lg bg-[#f8fafc] border border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[12px] text-gray-700">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#10b981] flex-shrink-0" />
                <span className="font-semibold text-gray-800">全部分类</span>
                <span className="px-2 py-0.5 rounded bg-blue-50 text-[#2563eb] text-[10px] font-medium">
                  按「{SERIES_STYLE_LABELS[draft.layout.seriesDisplayMode] ?? '标签页模式'}」展示全部 {resolvedCurrentCats.length} 个分类
                </span>
              </div>
              <button
                type="button"
                onClick={openCategoryTreeModal}
                className="text-[11px] text-[#2563eb] hover:underline"
              >
                切换为指定分类
              </button>
            </div>
          ) : (
            <div className="p-3 rounded-lg bg-[#f8fafc] border border-gray-100 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FolderTree className="w-3.5 h-3.5 text-[#2563eb]" />
                  <span className="font-semibold text-gray-800 text-[12px]">自定义分类展示</span>
                  <span className="px-2 py-0.5 rounded bg-[#eff6ff] border border-blue-200 text-[#2563eb] text-[10px] font-medium">
                    展示范围：{SCOPE_LABELS[currentCatDisplay.scope]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={openCategoryTreeModal}
                  className="text-[11px] text-[#2563eb] hover:underline font-medium"
                >
                  修改分类与范围
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {resolvedCurrentCats.map((c) => (
                  <span
                    key={c.id}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] ${
                      c.level === 0
                        ? 'bg-blue-50 border-blue-200 text-[#1d4ed8] font-semibold'
                        : 'bg-white border-gray-200 text-gray-700'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3 text-[#10b981]" />
                    <span>{c.name}</span>
                    {c.level === 0 && <span className="text-[9px] text-blue-500">父级</span>}
                    {c.level === 1 && c.parentName && currentCatDisplay.scope === 'parent-and-children' && (
                      <span className="text-[9px] text-gray-400">({c.parentName})</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 字段列表 */}
        <div className="space-y-3 pt-2 border-t border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-[13px] text-gray-900">字段列表</div>
              <div className="text-[11px] text-gray-400 mt-0.5">
                拖拽调整字段顺序，点击编辑按钮修改字段配置
              </div>
            </div>
            <button
              type="button"
              onClick={() => showToast('分类字段均已就绪', 'info')}
              className="h-8 px-3 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-[12px] font-medium flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> 添加字段
            </button>
          </div>

          <div className="space-y-2">
            {categoryFields.map((cf) => (
              <div
                key={cf.id}
                className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <GripVertical className="w-3.5 h-3.5 text-gray-300" />
                  <span className="font-semibold text-[12px] text-gray-800">{cf.label}</span>
                  <span className="px-2 py-0.5 rounded bg-[#f3e8ff] text-[#7c3aed] text-[10px] font-medium">
                    {cf.sourceTag}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#dcfce7] text-[#15803d] text-[10px] font-medium">
                    {cf.positionTag}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCategoryFields((prev) =>
                        prev.map((x) => (x.id === cf.id ? { ...x, visible: !x.visible } : x))
                      )
                    }
                    className={`p-1 ${cf.visible ? 'text-[#10b981]' : 'text-gray-400'}`}
                  >
                    {cf.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditCategoryField(cf)}
                    title="字段配置设置"
                    className="p-1 text-[#3b82f6] hover:text-blue-700"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 字段展示规则 */}
        <div className="space-y-2 pt-2 border-t border-gray-100">
          <div className="font-bold text-[13px] text-gray-900">字段展示规则</div>
          {renderRuleRow('自动隐藏空字段', catHideEmpty, () => setCatHideEmpty((v) => !v))}
        </div>
      </div>

      {/* SECTION 4: 详情结果字段配置 (Full-Width Card matching Reference Screenshot) */}
      <div className="space-y-3">
        <h3 className="font-bold text-[14px] text-gray-900 flex items-center gap-1.5">
          <FileText className="w-4 h-4 text-gray-700" />
          <span>详情结果字段配置</span>
        </h3>

        <div className="p-5 rounded-xl border border-gray-200 bg-white space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-[13px] text-gray-900">字段列表</div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  拖拽调整字段顺序，点击编辑按钮修改字段配置
                </div>
              </div>
              <button
                type="button"
                onClick={() => showToast('当前详情页字段已全部加载', 'info')}
                className="h-8 px-3 rounded-md border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-[12px] font-medium flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> 添加字段
              </button>
            </div>

            <div className="space-y-2">
              {detailFields.map((df) => (
                <div
                  key={df.id}
                  className="px-3.5 py-2.5 rounded-lg border border-gray-200 bg-white flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <GripVertical className="w-3.5 h-3.5 text-gray-300" />
                    <span className="px-2 py-0.5 rounded bg-[#f3e8ff] text-[#7c3aed] text-[10px] font-medium">
                      {df.label}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#dcfce7] text-[#15803d] text-[10px] font-medium">
                      {df.positionTag}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDetailFields((prev) =>
                          prev.map((x) => (x.id === df.id ? { ...x, visible: !x.visible } : x))
                        )
                      }
                      className={`p-1 ${df.visible ? 'text-[#10b981]' : 'text-gray-400'}`}
                    >
                      {df.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditDetailField(df)}
                      title="字段配置设置"
                      className="p-1 text-[#3b82f6] hover:text-blue-700"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 字段展示规则 */}
          <div className="space-y-2.5 pt-2 border-t border-gray-100">
            <div className="font-bold text-[13px] text-gray-900">字段展示规则</div>
            <div className="space-y-1.5">
              {renderRuleRow('自动隐藏空字段', detailRules.hideEmpty, () =>
                setDetailRules((r) => ({ ...r, hideEmpty: !r.hideEmpty }))
              )}
              {renderRuleRow('参数两列平铺显示', detailRules.twoColSpecs, () =>
                setDetailRules((r) => ({ ...r, twoColSpecs: !r.twoColSpecs }))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal 1: 编辑筛选字段 (Exact match to live portal) */}
      {editingFilter && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-gray-900">编辑筛选字段</h3>
                <p className="text-[11px] text-gray-500">修改字段类型、别名和介绍文字</p>
              </div>
              <button onClick={() => setEditingFilter(null)} className="p-1 rounded hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <div>
                <label className="block text-gray-600 mb-1">字段名称</label>
                <input
                  disabled
                  value={editingFilter.key}
                  className="w-full h-8 px-3 border border-gray-200 rounded bg-gray-100 text-gray-500"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-gray-600">字段别名（在筛选面板中显示的名称）</label>
                  <button
                    onClick={() => setFilterAlias(editingFilter.label)}
                    className="text-blue-600 hover:underline text-[11px]"
                  >
                    粘贴字段名称
                  </button>
                </div>
                <input
                  value={filterAlias}
                  onChange={(e) => setFilterAlias(e.target.value)}
                  className="w-full h-8 px-3 border border-gray-300 rounded"
                />
              </div>
              {editingFilter.type !== 'range' && (
                <div>
                  <label className="block text-gray-600 mb-1">字段类型</label>
                  <select
                    value={editingFilter.type}
                    onChange={(e) =>
                      setEditingFilter({
                        ...editingFilter,
                        type: e.target.value as 'checkbox' | 'radio',
                      })
                    }
                    className="w-full h-8 px-3 border border-gray-300 rounded bg-white"
                  >
                    <option value="checkbox">复选</option>
                    <option value="radio">单选</option>
                  </select>
                </div>
              )}
              <div>
                <label className="block text-gray-600 mb-1">引导文案</label>
                <textarea
                  rows={2}
                  value={filterGuide}
                  onChange={(e) => setFilterGuide(e.target.value)}
                  placeholder="鼠标悬停问号图标时显示的说明"
                  className="w-full p-2.5 border border-gray-300 rounded"
                />
              </div>
            </div>
            <div className="px-5 py-3 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setEditingFilter(null)}
                className="h-8 px-4 rounded border border-gray-300 text-gray-700"
              >
                取 消
              </button>
              <button
                onClick={saveEditFilter}
                className="h-8 px-4 rounded bg-[#2563eb] text-white font-semibold"
              >
                确 定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: 统一字段配置设置 (用于列表结果 / 分类配置 / 详情结果字段，视觉精简优化) */}
      {editingField && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200/80 w-full max-w-[460px] overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-[15px] text-gray-900">字段配置设置</h3>
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#2563eb] text-[10px] font-semibold">
                    {editingField.section === 'list'
                      ? '列表结果字段'
                      : editingField.section === 'category'
                      ? '分类字段'
                      : '详情结果字段'}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400">修改字段显示设置和属性</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingField(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-5 space-y-4">
              {/* 字段名称 */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-medium text-gray-700">字段名称</label>
                  {editingField.positionTag && (
                    <span className="px-2 py-0.5 rounded bg-[#dcfce7] text-[#15803d] text-[10px] font-medium">
                      {editingField.positionTag}
                    </span>
                  )}
                </div>
                <input
                  disabled
                  value={editingField.fieldName}
                  className="w-full h-9 px-3 border border-gray-200 rounded-lg bg-gray-50 text-[12px] text-gray-500 cursor-not-allowed"
                />
              </div>

              {/* 字段别名 + 粘贴字段名称组合框 */}
              <div className="space-y-1.5">
                <label className="block text-[12px] font-medium text-gray-700">字段别名</label>
                <div className="flex rounded-lg border border-gray-300 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-blue-100 overflow-hidden transition-all">
                  <input
                    value={editingField.alias}
                    onChange={(e) => setEditingField({ ...editingField, alias: e.target.value })}
                    placeholder="请输入前台展示名称"
                    className="flex-1 min-w-0 h-9 px-3 text-[12px] text-gray-800 outline-none bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditingField({ ...editingField, alias: editingField.fieldName })
                    }
                    className="px-3 h-9 bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-[#2563eb] border-l border-gray-200 text-[11px] font-medium whitespace-nowrap transition-colors"
                  >
                    粘贴字段名称
                  </button>
                </div>
                <p className="text-[11px] text-gray-400">
                  在前端页面对应位置显示的字段名称
                </p>
              </div>

              {/* 显示属性开关组 */}
              <div className="space-y-2 pt-1">
                <div className="text-[12px] font-medium text-gray-700">显示属性</div>

                {/* 固定字段 */}
                <div className="p-3 rounded-xl bg-gray-50/90 border border-gray-200/80 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[12px] font-semibold text-gray-700 flex items-center gap-1.5">
                      <span>固定字段</span>
                      {editingField.fixed && (
                        <span className="px-1.5 py-0.2 rounded bg-blue-100 text-[#2563eb] text-[10px] font-medium">
                          已锁定
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      固定的字段将始终显示在列表开头
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled
                    className={`w-9 h-5 rounded-full p-0.5 flex-shrink-0 opacity-60 cursor-not-allowed ${
                      editingField.fixed ? 'bg-[#2563eb]' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                        editingField.fixed ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 隐藏字段 */}
                <div
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                    editingField.fixed
                      ? 'bg-gray-50/60 border-gray-200/60 opacity-65'
                      : 'bg-white border-gray-200 hover:border-blue-200'
                  }`}
                >
                  <div>
                    <div className="text-[12px] font-semibold text-gray-800">隐藏字段</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      控制该字段是否在列表中隐藏
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={editingField.fixed}
                    onClick={() =>
                      setEditingField({ ...editingField, visible: !editingField.visible })
                    }
                    className={`w-9 h-5 rounded-full p-0.5 flex-shrink-0 transition-colors disabled:cursor-not-allowed ${
                      !editingField.visible ? 'bg-[#2563eb]' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                        !editingField.visible ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 列表字段专属：突显显示 & 可点击跳转 */}
                {editingField.section === 'list' && (
                  <>
                    <div className="p-3 rounded-xl bg-white border border-gray-200 hover:border-blue-200 flex items-center justify-between gap-3 transition-colors">
                      <div>
                        <div className="text-[12px] font-semibold text-gray-800">突显显示</div>
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          以高亮样式突出展示该字段内容
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingField({
                            ...editingField,
                            highlighted: !editingField.highlighted,
                          })
                        }
                        className={`w-9 h-5 rounded-full p-0.5 flex-shrink-0 transition-colors ${
                          editingField.highlighted ? 'bg-[#2563eb]' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                            editingField.highlighted ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-gray-200 hover:border-blue-200 flex items-center justify-between gap-3 transition-colors">
                      <div>
                        <div className="text-[12px] font-semibold text-gray-800">可点击跳转</div>
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          以链接形式显示，点击跳转至产品详情
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingField({
                            ...editingField,
                            clickable: !editingField.clickable,
                          })
                        }
                        className={`w-9 h-5 rounded-full p-0.5 flex-shrink-0 transition-colors ${
                          editingField.clickable ? 'bg-[#2563eb]' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                            editingField.clickable ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-gray-100 bg-gray-50/70 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingField(null)}
                className="h-9 px-4 rounded-lg border border-gray-300 bg-white text-gray-700 text-[12px] font-medium hover:bg-gray-50"
              >
                取 消
              </button>
              <button
                type="button"
                onClick={saveEditField}
                className="h-9 px-5 rounded-lg bg-[#2563eb] hover:bg-blue-700 text-white text-[12px] font-semibold"
              >
                确 定
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal 3: 管理产品系列 (选择分类 + 前端展示范围 1:1 Match to Reference Screenshot) */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between">
              <div>
                <h3 className="font-bold text-[15px] text-gray-900">管理产品系列</h3>
                <p className="text-[12px] text-gray-400 mt-0.5">
                  从树型分类列表中选择产品系列，并设置前台展示的分类层级范围
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Frontend Display Scope Selector */}
              <div className="space-y-2">
                <div className="text-[12px] font-bold text-gray-800">前台展示内容范围</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {([
                    {
                      id: 'selected-only' as CategoryDisplayScope,
                      title: '当前选中的分类',
                      desc: '仅展示勾选的节点本身',
                    },
                    {
                      id: 'children-only' as CategoryDisplayScope,
                      title: '当前分类的子集分类',
                      desc: '展开并仅展示下属子分类',
                    },
                    {
                      id: 'parent-and-children' as CategoryDisplayScope,
                      title: '父级和子集分类',
                      desc: '同时展示选中父级与子集',
                    },
                  ]).map((opt) => {
                    const active = catDraftScope === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setCatDraftScope(opt.id)}
                        className={`p-2.5 rounded-lg border text-left transition-all ${
                          active
                            ? 'border-[#2563eb] bg-[#eff6ff] ring-1 ring-blue-200'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center flex-shrink-0 ${
                              active ? 'border-[#2563eb]' : 'border-gray-300'
                            }`}
                          >
                            {active && <span className="w-2 h-2 rounded-full bg-[#2563eb]" />}
                          </span>
                          <span
                            className={`font-semibold text-[11px] ${
                              active ? 'text-[#2563eb]' : 'text-gray-800'
                            }`}
                          >
                            {opt.title}
                          </span>
                        </div>
                        <div className="text-[10px] text-gray-500 mt-1 pl-5 leading-snug">
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tree Category List (Exact rounded-card style matching Screenshot 2) */}
              <div className="space-y-2">
                {RELAY_CATEGORY_TREE.map((parent) => {
                  const childIds = (parent.children ?? []).map((c) => c.id);
                  const isExpanded = expandedParents[parent.id] ?? true;
                  const parentChecked = catDraftSelectedIds.includes(parent.id);
                  return (
                    <div key={parent.id} className="space-y-1.5">
                      <div
                        className={`px-3.5 py-3 rounded-xl border flex items-center gap-2.5 transition-colors ${
                          parentChecked
                            ? 'border-blue-200 bg-[#f8fbff]'
                            : 'border-gray-200 bg-white hover:bg-gray-50/70'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedParents((prev) => ({ ...prev, [parent.id]: !isExpanded }))
                          }
                          className="p-0.5 text-gray-400 hover:text-gray-700"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <input
                          type="checkbox"
                          checked={parentChecked}
                          onChange={() => toggleTreeParent(parent.id, childIds)}
                          className="w-4 h-4 rounded accent-[#2563eb] cursor-pointer"
                        />
                        <span className="text-[13px] font-medium text-gray-800 flex-1">
                          {parent.icon} {parent.name}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {childIds.length} 个子分类
                        </span>
                      </div>

                      {isExpanded && parent.children && (
                        <div className="pl-7 space-y-1.5">
                          {parent.children.map((child) => {
                            const childChecked = catDraftSelectedIds.includes(child.id);
                            return (
                              <label
                                key={child.id}
                                className={`px-3.5 py-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-colors ${
                                  childChecked
                                    ? 'border-blue-200 bg-blue-50/40'
                                    : 'border-gray-200 bg-white hover:bg-gray-50/70'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={childChecked}
                                  onChange={() => toggleTreeChild(parent.id, child.id, childIds)}
                                  className="w-4 h-4 rounded accent-[#2563eb] cursor-pointer"
                                />
                                <span className="text-[12px] text-gray-700 font-medium">
                                  {child.icon} {child.name}
                                </span>
                                <span className="text-[10px] text-gray-400 ml-auto truncate max-w-[200px]">
                                  {child.description}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Live Resolved Frontend Output Preview */}
              <div className="p-3 rounded-lg bg-[#f8fafc] border border-gray-200 space-y-1.5">
                <div className="text-[11px] font-semibold text-gray-600">
                  前台实际将展示（{resolvedModalPreview.length} 项）：
                </div>
                {resolvedModalPreview.length === 0 ? (
                  <div className="text-[11px] text-amber-600">请至少勾选一个分类节点</div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {resolvedModalPreview.map((item) => (
                      <span
                        key={item.id}
                        className={`px-2 py-0.5 rounded text-[11px] ${
                          item.level === 0
                            ? 'bg-[#2563eb] text-white font-semibold'
                            : 'bg-white border border-gray-200 text-gray-700'
                        }`}
                      >
                        {item.level === 1 && catDraftScope === 'parent-and-children' ? '└ ' : ''}
                        {item.name}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50/70 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="h-9 px-4 rounded-md border border-gray-300 bg-white text-gray-700 text-[12px] hover:bg-gray-50"
              >
                取消
              </button>
              <button
                type="button"
                onClick={saveCategoryTreeModal}
                className="h-9 px-5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-[12px] font-semibold"
              >
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
