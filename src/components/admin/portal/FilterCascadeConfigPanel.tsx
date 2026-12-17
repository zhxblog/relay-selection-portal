import React, { useState } from 'react';
import {
  GitBranch,
  Plus,
  Trash2,
  ArrowRight,
  Sparkles,
  Lock,
  EyeOff,
  Zap,
  SearchCheck,
  Car,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  RotateCcw,
  GripVertical,
  FolderTree,
  X,
} from 'lucide-react';
import {
  CascadeChildBehavior,
  CascadeQueryTrigger,
  CascadeUnmatchedBehavior,
  FilterCascadeChain,
  FilterCascadeRuleConfig,
  FilterFieldConfig,
  SystemConfig,
} from '../../../types';
import { findCategoryNode, RELAY_CATEGORY_TREE } from '../../../data/categories';

interface Props {
  draft: SystemConfig;
  setDraft: React.Dispatch<React.SetStateAction<SystemConfig>>;
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  highlightAnchorId?: string | null;
}

// Built-in Automotive Parts 4-level cascade demo dataset (品牌 -> 车型 -> 车系 -> 所属分类)
const AUTO_PARTS_DEMO = [
  { brand: '宝马 BMW', model: '3系轿车', series: '2024款 325Li', category: '制动系统配件', sku: 'BMW-BRK-325', name: '前轮陶瓷刹车片套装' },
  { brand: '宝马 BMW', model: '3系轿车', series: '2024款 325Li', category: '滤清保养配件', sku: 'BMW-FLT-325', name: '原厂高效机油滤清器' },
  { brand: '宝马 BMW', model: '3系轿车', series: '2023款 330i', category: '点火电器配件', sku: 'BMW-IGN-330', name: '高压点火线圈总成' },
  { brand: '宝马 BMW', model: 'X5 SUV', series: '2024款 xDrive40Li', category: '底盘悬挂配件', sku: 'BMW-SUS-X5', name: '前空气减震器总成' },
  { brand: '宝马 BMW', model: 'X5 SUV', series: '2024款 xDrive40Li', category: '制动系统配件', sku: 'BMW-BRK-X5', name: '打孔通风刹车盘' },
  { brand: '奥迪 Audi', model: 'A6L轿车', series: '2024款 45 TFSI', category: '滤清保养配件', sku: 'AUD-FLT-A6', name: '活性炭空调滤芯' },
  { brand: '奥迪 Audi', model: 'A6L轿车', series: '2024款 45 TFSI', category: '点火电器配件', sku: 'AUD-IGN-A6', name: '双铱金火花塞（4支装）' },
  { brand: '奥迪 Audi', model: 'Q5L SUV', series: '2023款 40 TFSI', category: '底盘悬挂配件', sku: 'AUD-SUS-Q5', name: '前下摆臂球头组件' },
  { brand: '比亚迪 BYD', model: '汉 EV', series: '2024款 荣耀版', category: '三电热管理配件', sku: 'BYD-THM-HAN', name: '电子水泵循环总成' },
  { brand: '比亚迪 BYD', model: '汉 EV', series: '2024款 荣耀版', category: '制动系统配件', sku: 'BYD-BRK-HAN', name: '新能源低噪刹车片' },
  { brand: '比亚迪 BYD', model: '宋 PLUS DM-i', series: '2024款 110KM', category: '滤清保养配件', sku: 'BYD-FLT-SNG', name: '混动专用空气滤清器' },
];

type AutoPartFieldKey = 'brand' | 'model' | 'series' | 'category';

const AUTO_PART_FIELD_META: Record<AutoPartFieldKey, { label: string; isCategory?: boolean }> = {
  brand: { label: '品牌' },
  model: { label: '车型' },
  series: { label: '车系' },
  category: { label: '所属分类', isCategory: true },
};

const DEFAULT_DEMO_ORDER: AutoPartFieldKey[] = ['brand', 'model', 'series', 'category'];

export const FilterCascadeConfigPanel: React.FC<Props> = ({
  draft,
  setDraft,
  showToast,
  highlightAnchorId,
}) => {
  const cascade = draft.deepConfig.filterCascade;
  // Support arbitrary 2..N levels combining all enabled discrete attributes + Category/Series ('series')
  const discreteFields: { key: FilterFieldConfig['key']; label: string; isCategory?: boolean }[] = [
    { key: 'series', label: '所属分类 / 产品系列', isCategory: true },
    ...[...draft.deepConfig.filterFields]
      .filter((f) => f.enabled && f.type !== 'range' && f.key !== 'series')
      .sort((a, b) => a.order - b.order)
      .map((f) => ({ key: f.key, label: f.label })),
  ];

  const [demoOpen, setDemoOpen] = useState(false);
  const [demoOrder, setDemoOrder] = useState<AutoPartFieldKey[]>(DEFAULT_DEMO_ORDER);
  const [demoValues, setDemoValues] = useState<Record<AutoPartFieldKey, string>>({
    brand: '',
    model: '',
    series: '',
    category: '',
  });
  const [dragState, setDragState] = useState<{ chainId: string; fromIdx: number } | null>(null);
  const [dragOverIdx, setDragOverIdx] = useState<{ chainId: string; idx: number } | null>(null);
  const [treeModalChainId, setTreeModalChainId] = useState<string | null>(null);
  const [treeModalDraftIds, setTreeModalDraftIds] = useState<string[]>([]);
  const [treeModalExpanded, setTreeModalExpanded] = useState<Record<string, boolean>>({
    'cat-electromagnetic': true,
    'cat-solid-timing': false,
    'cat-automotive-special': false,
  });

  // Support selecting both parent nodes and child nodes (same interaction as Section 3 管理产品系列)
  const ALL_LEAF_IDS = RELAY_CATEGORY_TREE.flatMap((t) => (t.children ?? []).map((c) => c.id));
  const ALL_TREE_NODE_IDS = [
    ...RELAY_CATEGORY_TREE.map((t) => t.id),
    ...ALL_LEAF_IDS,
  ];

  const openTreeSelectModal = (chain: FilterCascadeChain) => {
    const current =
      chain.categoryTreeIds && chain.categoryTreeIds.length > 0
        ? chain.categoryTreeIds
        : ALL_TREE_NODE_IDS;
    setTreeModalChainId(chain.id);
    setTreeModalDraftIds([...current]);
  };

  const toggleDraftParentTree = (parentId: string, childIds: string[]) => {
    setTreeModalDraftIds((prev) => {
      const hasParent = prev.includes(parentId);
      if (hasParent) {
        return prev.filter((id) => id !== parentId && !childIds.includes(id));
      }
      return Array.from(new Set([...prev, parentId, ...childIds]));
    });
  };

  const toggleDraftChildTree = (parentId: string, childId: string, siblingIds: string[]) => {
    setTreeModalDraftIds((prev) => {
      const exists = prev.includes(childId);
      let next = exists ? prev.filter((id) => id !== childId) : [...prev, childId];
      const allSiblingsChecked = siblingIds.every((sid) => next.includes(sid));
      if (allSiblingsChecked) {
        if (!next.includes(parentId)) next = [...next, parentId];
      } else {
        next = next.filter((id) => id !== parentId);
      }
      return next;
    });
  };

  const getSelectedLeafIds = (ids: string[]) => {
    const leaves = new Set<string>();
    for (const id of ids) {
      const node = findCategoryNode(id);
      if (!node) continue;
      if (node.children?.length) {
        node.children.forEach((c) => leaves.add(c.id));
      } else {
        leaves.add(node.id);
      }
    }
    return Array.from(leaves);
  };

  const saveTreeSelectModal = () => {
    if (!treeModalChainId) return;
    const leafCount = getSelectedLeafIds(treeModalDraftIds).length;
    if (leafCount === 0) {
      showToast('请至少选择 1 个分类', 'warning');
      return;
    }
    updateChain(treeModalChainId, { categoryTreeIds: treeModalDraftIds });
    setTreeModalChainId(null);
    showToast(`已绑定分类范围（覆盖 ${leafCount} 个子分类）`, 'success');
  };

  const handleDropLevel = (chain: FilterCascadeChain, toIdx: number) => {
    if (!dragState || dragState.chainId !== chain.id) return;
    const fromIdx = dragState.fromIdx;
    setDragState(null);
    setDragOverIdx(null);
    if (fromIdx === toIdx) return;
    const nextKeys = [...chain.fieldKeys];
    const [moved] = nextKeys.splice(fromIdx, 1);
    nextKeys.splice(toIdx, 0, moved);
    updateChain(chain.id, { fieldKeys: nextKeys });

    // Sync the automotive parts 4-level simulator order immediately with the drag reorder!
    if (fromIdx < demoOrder.length && toIdx < demoOrder.length) {
      setDemoOrder((prev) => {
        const copy = [...prev];
        const [movedDemo] = copy.splice(fromIdx, 1);
        copy.splice(toIdx, 0, movedDemo);
        return copy;
      });
      setDemoValues({ brand: '', model: '', series: '', category: '' });
    }
    showToast(`已将「${getFieldLabel(moved)}」调整至第 ${toIdx + 1} 级，下方模拟顺序已同步`, 'success');
  };

  const updateCascade = (patch: Partial<FilterCascadeRuleConfig>) => {
    setDraft((p) => ({
      ...p,
      deepConfig: {
        ...p.deepConfig,
        filterCascade: {
          ...p.deepConfig.filterCascade,
          ...patch,
        },
      },
    }));
  };

  const getFieldLabel = (key: FilterFieldConfig['key']) =>
    key === 'series'
      ? '所属分类 / 产品系列'
      : draft.deepConfig.filterFields.find((f) => f.key === key)?.label ?? key;

  const addChain = () => {
    const firstTwo = discreteFields.slice(0, 2).map((f) => f.key);
    if (firstTwo.length < 2) {
      showToast('请至少启用 2 个非范围类型的筛选字段再创建级联关系', 'warning');
      return;
    }
    const nextChain: FilterCascadeChain = {
      id: `chain-${Date.now()}`,
      name: `级联关系 ${cascade.chains.length + 1}`,
      fieldKeys: firstTwo,
      enabled: true,
    };
    updateCascade({ chains: [...cascade.chains, nextChain] });
    showToast('已新增级联关系，可继续追加下级字段', 'success');
  };

  const applyRelayFourLevelPreset = () => {
    const preferred: FilterFieldConfig['key'][] = [
      'brand',
      'coilVoltage',
      'contactConfig',
      'series',
    ];
    const available = preferred.filter((k) => discreteFields.some((f) => f.key === k));
    if (available.length < 2) {
      showToast('当前启用字段不足 2 项，请先在上方启用筛选字段', 'warning');
      return;
    }
    const presetChain: FilterCascadeChain = {
      id: 'chain-relay-4level',
      name: '末级分类反查级联示例',
      fieldKeys: available,
      categoryTreeIds: ALL_TREE_NODE_IDS,
      enabled: true,
    };
    const others = cascade.chains.filter((c) => c.id !== 'chain-relay-4level');
    updateCascade({
      enabled: true,
      chains: [presetChain, ...others],
    });
    showToast('已加载预设：品牌 → 线圈电压 → 触点配置 → 所属分类（支持任意增删至 N 级）', 'success');
  };

  const updateChain = (id: string, patch: Partial<FilterCascadeChain>) => {
    updateCascade({
      chains: cascade.chains.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    });
  };

  const removeChain = (id: string) => {
    updateCascade({ chains: cascade.chains.filter((c) => c.id !== id) });
    showToast('已删除该级联关系', 'info');
  };

  const addLevelToChain = (chain: FilterCascadeChain) => {
    const nextCandidate = discreteFields.find((f) => !chain.fieldKeys.includes(f.key));
    if (!nextCandidate) {
      showToast('所有可用筛选字段均已加入该级联链', 'info');
      return;
    }
    updateChain(chain.id, { fieldKeys: [...chain.fieldKeys, nextCandidate.key] });
  };

  const updateLevelKey = (
    chain: FilterCascadeChain,
    levelIdx: number,
    nextKey: FilterFieldConfig['key']
  ) => {
    const nextKeys = [...chain.fieldKeys];
    nextKeys[levelIdx] = nextKey;
    updateChain(chain.id, { fieldKeys: nextKeys });
  };

  const removeLevelFromChain = (chain: FilterCascadeChain, levelIdx: number) => {
    if (chain.fieldKeys.length <= 2) {
      showToast('一条级联关系至少保留 2 个层级', 'warning');
      return;
    }
    updateChain(chain.id, {
      fieldKeys: chain.fieldKeys.filter((_, idx) => idx !== levelIdx),
    });
  };

  // Dynamic Auto-Parts simulator calculation based on current `demoOrder` (live-synced with drag!)
  const isHideUnmatched = cascade.unmatchedOptionBehavior === 'hide';

  const getDemoOptionsForLevel = (levelIdx: number) => {
    const fieldKey = demoOrder[levelIdx];
    const upstreamKeys = demoOrder.slice(0, levelIdx);
    const parentSelected = upstreamKeys.every((uk) => Boolean(demoValues[uk]));
    const upstreamPool = AUTO_PARTS_DEMO.filter((row) =>
      upstreamKeys.every((uk) => !demoValues[uk] || row[uk] === demoValues[uk])
    );
    const allOpts = Array.from(new Set(AUTO_PARTS_DEMO.map((r) => r[fieldKey])));
    const matchedOpts = parentSelected
      ? Array.from(new Set(upstreamPool.map((r) => r[fieldKey])))
      : [];
    return { fieldKey, parentSelected, allOpts, matchedOpts };
  };

  const handleSelectDemoLevel = (levelIdx: number, val: string) => {
    const fieldKey = demoOrder[levelIdx];
    const downstreamKeys = demoOrder.slice(levelIdx + 1);
    setDemoValues((prev) => {
      const next = { ...prev, [fieldKey]: val };
      for (const dk of downstreamKeys) {
        next[dk] = '';
      }
      return next;
    });
  };

  const demoResults = AUTO_PARTS_DEMO.filter((row) =>
    demoOrder.every((k) => !demoValues[k] || row[k] === demoValues[k])
  );
  const demoComplete = demoOrder.every((k) => Boolean(demoValues[k]));

  return (
    <div
      data-guide-anchor="deep-filter-cascade"
      className={`mt-3 p-4 rounded-xl border bg-[#f8fbff] space-y-4 transition-all ${
        highlightAnchorId === 'deep-filter-cascade'
          ? 'border-[#2563eb] ring-2 ring-[#2563eb]/45 ring-offset-2 shadow-md'
          : 'border-blue-200/80'
      }`}
    >
      {/* Header + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#e8f2ff] text-[#2563eb] flex items-center justify-center flex-shrink-0">
            <GitBranch className="w-4 h-4" />
          </div>
          <div>
            <div className="font-bold text-[12px] text-gray-900">
              字段级联关联关系配置
            </div>
            <div className="text-[11px] text-gray-500">
              支持任意 2～N 级字段关联；「所属分类 / 产品系列」可绑在任意一级（置首级正向筛选，置末级按前几级结果反向聚合匹配分类）
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={applyRelayFourLevelPreset}
            className="h-7 px-2.5 rounded-md border border-blue-200 bg-white hover:bg-blue-50 text-[#2563eb] text-[11px] font-medium inline-flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" /> 末级分类反查示例
          </button>
          <button
            type="button"
            onClick={addChain}
            className="h-7 px-2.5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-[11px] font-semibold inline-flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> 新增级联关系
          </button>
        </div>
      </div>

      {/* Configured Cascade Chains */}
      {cascade.chains.length === 0 ? (
        <div className="p-4 rounded-lg border border-dashed border-blue-200 bg-white/80 text-center space-y-1.5">
          <div className="text-[12px] font-medium text-gray-600">
            暂未配置级联关系（当前所有筛选字段保持独立自由筛选）
          </div>
          <div className="text-[11px] text-gray-400">
            点击右上角「新增级联关系」或「一键填充4级示例」即可定义上下级关联筛选
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {cascade.chains.map((chain) => (
            <div
              key={chain.id}
              className={`p-3.5 rounded-xl border bg-white space-y-3 transition-all ${
                chain.enabled ? 'border-blue-200/90' : 'border-gray-200 opacity-65'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    value={chain.name}
                    onChange={(e) => updateChain(chain.id, { name: e.target.value })}
                    className="h-7 px-2.5 rounded border border-gray-200 focus:border-[#2563eb] text-[12px] font-semibold text-gray-800 w-48 outline-none"
                  />
                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#2563eb] text-[10px] font-semibold">
                    {chain.fieldKeys.length} 级联动
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateChain(chain.id, { enabled: !chain.enabled })}
                    className={`w-8 h-4.5 rounded-full p-0.5 transition-colors ${
                      chain.enabled ? 'bg-[#2563eb]' : 'bg-gray-300'
                    }`}
                    title={chain.enabled ? '点击停用此级联链' : '点击启用此级联链'}
                  >
                    <span
                      className={`block w-3.5 h-3.5 rounded-full bg-white shadow transition-transform ${
                        chain.enabled ? 'translate-x-3.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeChain(chain.id)}
                    className="p-1 text-red-400 hover:text-red-600"
                    title="删除此级联链"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Ordered Level Flow (Draggable between any levels): [1级] -> [2级] -> ... -> [N级] */}
              <div className="flex flex-wrap items-center gap-2">
                {chain.fieldKeys.map((fk, idx) => {
                  const usedByOthers = new Set(chain.fieldKeys.filter((_, i) => i !== idx));
                  const isDragging =
                    dragState?.chainId === chain.id && dragState.fromIdx === idx;
                  const isDragOver =
                    dragOverIdx?.chainId === chain.id &&
                    dragOverIdx.idx === idx &&
                    dragState?.fromIdx !== idx;
                  return (
                    <React.Fragment key={`${chain.id}-${fk}-${idx}`}>
                      <div
                        draggable
                        onDragStart={() => setDragState({ chainId: chain.id, fromIdx: idx })}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragState?.chainId === chain.id) {
                            setDragOverIdx({ chainId: chain.id, idx });
                          }
                        }}
                        onDragLeave={() => {
                          if (dragOverIdx?.chainId === chain.id && dragOverIdx.idx === idx) {
                            setDragOverIdx(null);
                          }
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleDropLevel(chain, idx);
                        }}
                        onDragEnd={() => {
                          setDragState(null);
                          setDragOverIdx(null);
                        }}
                        title="按住拖拽可与其他层级互换顺序"
                        className={`inline-flex items-center gap-1.5 pl-1.5 pr-1.5 py-1 rounded-lg border cursor-grab active:cursor-grabbing transition-all select-none ${
                          fk === 'series'
                            ? 'border-emerald-300 bg-emerald-50/70'
                            : 'border-blue-200 bg-[#eff6ff]/70'
                        } ${isDragging ? 'opacity-45 scale-95' : ''} ${
                          isDragOver ? 'ring-2 ring-[#2563eb] ring-offset-1 scale-[1.03]' : ''
                        }`}
                      >
                        <GripVertical className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                        <span
                          className={`px-1.5 py-0.5 rounded text-white text-[10px] font-bold ${
                            fk === 'series' ? 'bg-emerald-600' : 'bg-[#2563eb]'
                          }`}
                        >
                          {idx + 1}级
                        </span>
                        <select
                          value={fk}
                          onChange={(e) =>
                            updateLevelKey(chain, idx, e.target.value as FilterFieldConfig['key'])
                          }
                          className="h-6 bg-white border border-gray-200 rounded px-1.5 text-[11px] font-medium text-gray-800 outline-none"
                        >
                          {discreteFields.map((df) => (
                            <option
                              key={df.key}
                              value={df.key}
                              disabled={usedByOthers.has(df.key)}
                            >
                              {df.label}
                            </option>
                          ))}
                        </select>
                        {fk === 'series' && (
                          <span className="text-[9px] px-1 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold whitespace-nowrap">
                            {idx === 0 ? '首级分类' : '反查分类'}
                          </span>
                        )}
                        {chain.fieldKeys.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeLevelFromChain(chain, idx)}
                            className="text-gray-400 hover:text-red-500 px-0.5"
                            title="移除该层级"
                          >
                            ×
                          </button>
                        )}
                      </div>
                      {idx < chain.fieldKeys.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                      )}
                    </React.Fragment>
                  );
                })}

                {chain.fieldKeys.length < discreteFields.length && (
                  <button
                    type="button"
                    onClick={() => addLevelToChain(chain)}
                    className="h-7 px-2.5 rounded-lg border border-dashed border-blue-300 text-[#2563eb] hover:bg-blue-50 text-[11px] font-medium inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> 追加下级
                  </button>
                )}
              </div>

              {/* Bind Category Tree / Sub-Categories (Same Picker Pattern as Section 3 选择分类) */}
              {chain.fieldKeys.includes('series') && (
                <div className="px-3 py-2.5 rounded-lg bg-emerald-50/50 border border-emerald-200/80 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <FolderTree className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="text-[11px] font-semibold text-emerald-800 whitespace-nowrap">
                      已绑分类：
                    </span>
                    {(() => {
                      const activeIds =
                        chain.categoryTreeIds && chain.categoryTreeIds.length > 0
                          ? chain.categoryTreeIds
                          : ALL_TREE_NODE_IDS;
                      const leafIds = getSelectedLeafIds(activeIds);
                      return leafIds.map((lid) => {
                        const node = findCategoryNode(lid);
                        if (!node) return null;
                        return (
                          <span
                            key={lid}
                            className="px-2 py-0.5 rounded-md bg-white border border-emerald-200 text-emerald-800 text-[11px] font-medium inline-flex items-center gap-1"
                          >
                            <span>{node.icon}</span>
                            <span>{node.name}</span>
                          </span>
                        );
                      });
                    })()}
                  </div>
                  <button
                    type="button"
                    onClick={() => openTreeSelectModal(chain)}
                    className="h-7 px-3 rounded-md border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-700 text-[11px] font-semibold inline-flex items-center gap-1 flex-shrink-0 transition-colors"
                  >
                    <FolderTree className="w-3 h-3" /> 选择分类
                  </button>
                </div>
              )}

              <div className="text-[10px] text-gray-400">
                支持拖拽任意层级卡片调整顺序 · 关联路径：
                {chain.fieldKeys.map((k, i) => `${i + 1}级 ${getFieldLabel(k)}`).join(' → ')}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Cascade Behavior Rules (3 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 pt-1">
        {/* 下级未选上级时 */}
        <div className="p-3 rounded-xl bg-white border border-gray-200 space-y-2">
          <div className="text-[11px] font-bold text-gray-800">未选上级时下级字段展示</div>
          <div className="grid grid-cols-2 gap-2">
            {([
              {
                id: 'disabled' as CascadeChildBehavior,
                label: '禁用并提示',
                desc: '保留占位，提示先选上级',
                Icon: Lock,
              },
              {
                id: 'hidden' as CascadeChildBehavior,
                label: '逐级隐藏',
                desc: '选完上级再展开下一级',
                Icon: EyeOff,
              },
            ]).map(({ id, label, desc, Icon }) => {
              const active = cascade.childBehavior === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateCascade({ childBehavior: id })}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    active
                      ? 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-semibold text-[11px]">
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 级联不匹配值展示方式 */}
        <div className="p-3 rounded-xl bg-white border border-gray-200 space-y-2">
          <div className="text-[11px] font-bold text-gray-800">级联不匹配选项处理</div>
          <div className="grid grid-cols-2 gap-2">
            {([
              {
                id: 'hide' as CascadeUnmatchedBehavior,
                label: '隐藏不匹配项',
                desc: '仅展示匹配当前上级的选项',
                Icon: EyeOff,
              },
              {
                id: 'grey-out' as CascadeUnmatchedBehavior,
                label: '置灰不可选',
                desc: '保留全部选项，不匹配项置灰',
                Icon: Lock,
              },
            ]).map(({ id, label, desc, Icon }) => {
              const active = cascade.unmatchedOptionBehavior === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateCascade({ unmatchedOptionBehavior: id })}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    active
                      ? 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-semibold text-[11px]">
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 数据结果查询触发时机 */}
        <div className="p-3 rounded-xl bg-white border border-gray-200 space-y-2">
          <div className="text-[11px] font-bold text-gray-800">前台产品数据查询触发时机</div>
          <div className="grid grid-cols-2 gap-2">
            {([
              {
                id: 'realtime' as CascadeQueryTrigger,
                label: '逐级实时查询',
                desc: '每选一级立即刷新产品列表',
                Icon: Zap,
              },
              {
                id: 'on-complete' as CascadeQueryTrigger,
                label: '选完级联后查询',
                desc: '未选完显示引导，选完返回结果',
                Icon: SearchCheck,
              },
            ]).map(({ id, label, desc, Icon }) => {
              const active = cascade.queryTrigger === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateCascade({ queryTrigger: id })}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    active
                      ? 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8]'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-1 font-semibold text-[11px]">
                    <Icon className="w-3 h-3" />
                    <span>{label}</span>
                  </div>
                  <div className="text-[10px] text-gray-400 mt-0.5">{desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Automotive Parts 4-Level Cascade Simulator */}
      <div className="rounded-xl border border-indigo-200/80 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setDemoOpen((v) => !v)}
          className="w-full px-3.5 py-2.5 bg-indigo-50/60 hover:bg-indigo-50 flex items-center justify-between text-left transition-colors"
        >
          <div className="flex items-center gap-2">
            <Car className="w-4 h-4 text-indigo-600" />
            <span className="font-bold text-[12px] text-indigo-950">
              汽车配件四级级联效果模拟（
              {demoOrder.map((k) => AUTO_PART_FIELD_META[k].label).join(' → ')}）
            </span>
          </div>
          {demoOpen ? (
            <ChevronUp className="w-4 h-4 text-indigo-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-indigo-500" />
          )}
        </button>

        {demoOpen && (
          <div className="p-4 space-y-3.5">
            <div className="flex items-center justify-between text-[11px] text-gray-500">
              <span>
                当前规则预览：{cascade.childBehavior === 'hidden' ? '逐级隐藏' : '禁用提示'} ·{' '}
                {isHideUnmatched ? '隐藏不匹配项' : '不匹配项置灰'} ·{' '}
                {cascade.queryTrigger === 'on-complete' ? '选完四级后返回结果' : '逐级实时查询'}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setDemoOrder(DEFAULT_DEMO_ORDER);
                    setDemoValues({ brand: '', model: '', series: '', category: '' });
                  }}
                  className="text-[#2563eb] hover:underline inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> 重置顺序与选项
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {demoOrder.map((fieldKey, levelIdx) => {
                const { parentSelected, allOpts, matchedOpts } = getDemoOptionsForLevel(levelIdx);
                const meta = AUTO_PART_FIELD_META[fieldKey];
                const isFirst = levelIdx === 0;
                const locked = !isFirst && !parentSelected;
                if (locked && cascade.childBehavior === 'hidden') return null;

                const parentLabel =
                  levelIdx > 0 ? AUTO_PART_FIELD_META[demoOrder[levelIdx - 1]].label : '';
                const optionList = isFirst
                  ? allOpts
                  : isHideUnmatched
                  ? matchedOpts
                  : allOpts;

                return (
                  <div
                    key={fieldKey}
                    className={`p-2.5 rounded-lg border space-y-1.5 transition-all ${
                      locked
                        ? 'border-gray-200 bg-gray-50 opacity-70'
                        : meta.isCategory
                        ? 'border-emerald-200 bg-emerald-50/30'
                        : 'border-blue-200 bg-blue-50/30'
                    }`}
                  >
                    <div className="text-[11px] font-bold text-gray-800 flex items-center gap-1">
                      <span
                        className={`px-1.5 py-0.2 rounded text-white text-[9px] ${
                          meta.isCategory ? 'bg-emerald-600' : 'bg-[#2563eb]'
                        }`}
                      >
                        {levelIdx + 1}级
                      </span>
                      <span>{meta.label}</span>
                      {meta.isCategory && (
                        <span className="text-[9px] px-1 rounded bg-emerald-100 text-emerald-700 font-medium">
                          {isFirst ? '首级分类' : '反查分类'}
                        </span>
                      )}
                    </div>
                    <select
                      disabled={locked}
                      value={demoValues[fieldKey]}
                      onChange={(e) => handleSelectDemoLevel(levelIdx, e.target.value)}
                      className="w-full h-8 px-2 rounded border border-gray-300 bg-white text-[11px] disabled:bg-gray-100 disabled:text-gray-400"
                    >
                      <option value="">
                        {locked
                          ? `请先选择 ${levelIdx}级 ${parentLabel}`
                          : `请选择${meta.label}`}
                      </option>
                      {optionList.map((opt) => {
                        const matched = isFirst || matchedOpts.includes(opt);
                        return (
                          <option key={opt} value={opt} disabled={!matched}>
                            {opt}
                            {!matched ? '（不匹配）' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                );
              })}
            </div>

            {/* Simulated Query Results */}
            <div className="p-3 rounded-lg bg-gray-50 border border-gray-200">
              {cascade.queryTrigger === 'on-complete' && !demoComplete ? (
                <div className="text-[11px] text-gray-500 text-center py-2">
                  当前为「选完级联后查询」模式：请依次完成 4 级选择后返回精准汽配数据（当前已匹配 {demoResults.length} 条）
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-gray-700">
                    级联查询结果（共 {demoResults.length} 款适配配件）：
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {demoResults.slice(0, 4).map((r) => (
                      <div
                        key={r.sku}
                        className="px-2.5 py-1.5 rounded bg-white border border-gray-200 flex items-center justify-between text-[11px]"
                      >
                        <span className="font-semibold text-gray-800">{r.name}</span>
                        <span className="text-[10px] text-gray-400">
                          {r.brand} · {r.model} · {r.category}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Category Tree Picker Modal (Unified with Section 3 管理产品系列: parent + child linked checkboxes) */}
      {treeModalChainId && (() => {
        const selectedLeafIds = getSelectedLeafIds(treeModalDraftIds);
        return (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-[15px] text-gray-900">管理产品系列（选择分类）</h3>
                  <p className="text-[12px] text-gray-400 mt-0.5">
                    从树型分类列表中选择要绑定的分类，选择父级将自动选择所有子级，也支持单独勾选子分类
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTreeModalChainId(null)}
                  className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-3 flex-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-gray-500">
                    已选 <strong className="text-[#2563eb]">{selectedLeafIds.length}</strong> /{' '}
                    {ALL_LEAF_IDS.length} 个分类
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setTreeModalDraftIds([...ALL_TREE_NODE_IDS])}
                      className="text-[#2563eb] hover:underline font-medium"
                    >
                      全选
                    </button>
                    <button
                      type="button"
                      onClick={() => setTreeModalDraftIds([])}
                      className="text-gray-500 hover:text-gray-800"
                    >
                      清空
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  {RELAY_CATEGORY_TREE.map((parent) => {
                    const children = parent.children ?? [];
                    const childIds = children.map((c) => c.id);
                    const checked = treeModalDraftIds.includes(parent.id);
                    const expanded = treeModalExpanded[parent.id] ?? true;
                    return (
                      <div key={parent.id} className="space-y-1.5">
                        <div
                          className={`px-3.5 py-3 rounded-xl border flex items-center gap-2.5 transition-colors ${
                            checked
                              ? 'border-blue-300 bg-[#f8fbff]'
                              : 'border-gray-200 bg-white hover:bg-gray-50/70'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setTreeModalExpanded((prev) => ({
                                ...prev,
                                [parent.id]: !expanded,
                              }))
                            }
                            className="p-0.5 text-gray-400 hover:text-gray-700"
                          >
                            {expanded ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleDraftParentTree(parent.id, childIds)}
                            className="w-4 h-4 rounded accent-[#2563eb] cursor-pointer"
                          />
                          <span
                            onClick={() => toggleDraftParentTree(parent.id, childIds)}
                            className="text-[13px] font-semibold text-gray-800 flex-1 cursor-pointer"
                          >
                            {parent.icon} {parent.name}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">
                            {children.length} 个子分类
                          </span>
                        </div>

                        {expanded && children.length > 0 && (
                          <div className="pl-7 space-y-1.5">
                            {children.map((child) => {
                              const childChecked = treeModalDraftIds.includes(child.id);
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
                                    onChange={() =>
                                      toggleDraftChildTree(parent.id, child.id, childIds)
                                    }
                                    className="w-4 h-4 rounded accent-[#2563eb] cursor-pointer"
                                  />
                                  <span className="text-[12px] text-gray-700 font-medium">
                                    {child.icon} {child.name}
                                  </span>
                                  <span className="text-[10px] text-gray-400 ml-auto truncate max-w-[180px]">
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

                {/* Single-leaf gentle warning */}
                {selectedLeafIds.length === 1 && (
                  <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                    提示：当前仅选中 1 个子分类，若上级筛选条件不匹配可能出现空结果，建议多选或勾选父级分类。
                  </div>
                )}

                {/* Coverage Preview */}
                <div className="p-3 rounded-lg bg-[#f8fafc] border border-gray-200 text-[11px] text-gray-600">
                  本次绑定已选{' '}
                  <strong className="text-[#2563eb]">{selectedLeafIds.length}</strong>{' '}
                  个分类，前台将基于所选范围进行正向筛选或末级反查。
                </div>
              </div>

              {/* Footer */}
              <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50/70 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setTreeModalChainId(null)}
                  className="h-9 px-4 rounded-md border border-gray-300 bg-white text-gray-700 text-[12px] hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={saveTreeSelectModal}
                  className="h-9 px-5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-[12px] font-semibold"
                >
                  确定
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
