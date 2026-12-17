import React, { useState, useEffect } from 'react';
import {
  Plus,
  Eye,
  Lock,
  ChevronUp,
  ChevronDown,
  Trash2,
  GripVertical,
  Upload,
  X,
  Copy,
  FileSpreadsheet,
  FileText,
  FileOutput,
} from 'lucide-react';
import { StepResultExportConfig, SystemConfig } from '../../../types';

type FieldType =
  | '卡片单选'
  | '数字'
  | '数值范围'
  | '下拉单选'
  | '下拉多选'
  | '单选'
  | '多选';

const FIELD_TYPES: FieldType[] = [
  '卡片单选',
  '数字',
  '数值范围',
  '下拉单选',
  '下拉多选',
  '单选',
  '多选',
];

const DATA_ATTR_OPTIONS = [
  '额定电流 (ratedCurrent)',
  '价格 (price)',
  '库存 (stock)',
  '线圈功耗 (coilPower)',
  '最低起订量 (moq)',
  '线圈电压 (coilVoltage)',
  '触点配置 (contactConfig)',
  '安装类型 (mountType)',
  '品牌 (brand)',
];

interface StepFieldOption {
  id: string;
  name: string;
  desc: string;
}

interface StepFieldItem {
  id: string;
  type: FieldType;
  name: string;
  required: boolean;
  collapsed: boolean;
  moreOpen: boolean;
  dataSource: 'manual' | 'category' | 'attr';
  unit: string;
  placeholder: string;
  attrField: string;
  categoryAgg: 'selected' | 'children' | 'parent-children';
  options: StepFieldOption[];
}

interface StepNode {
  id: string;
  name: string;
  desc: string;
  columns: number;
  enabled: boolean;
  allowSkip: boolean;
  isResult?: boolean;
  fields: StepFieldItem[];
  showHelperImage: boolean;
  helperText: string;
}

interface Props {
  draft: SystemConfig;
  setDraft: React.Dispatch<React.SetStateAction<SystemConfig>>;
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  onPreview: () => void;
  highlightAnchorId?: string | null;
}

export const StepOrchestratorTab: React.FC<Props> = ({
  draft,
  setDraft,
  showToast,
  onPreview,
  highlightAnchorId,
}) => {
  const stepType = draft.stepWizard.mode ?? (draft.stepWizard.enabled ? 'both' : 'smart');
  const setStepType = (nextMode: 'smart' | 'both' | 'step-only') => {
    const enableWizard = nextMode !== 'smart';
    setDraft((prev) => ({
      ...prev,
      stepWizard: { ...prev.stepWizard, mode: nextMode, enabled: enableWizard },
      featureFlags: { ...prev.featureFlags, enableSmartSelection: enableWizard },
    }));
  };
  const [steps, setStepsState] = useState<StepNode[]>(() =>
    (draft.stepWizard.steps || []).map((st, idx) => ({
      id: st.id,
      name: st.title,
      desc: st.description,
      columns: st.columns ?? (idx === 0 ? 3 : 2),
      enabled: st.enabled,
      allowSkip: st.allowSkip ?? false,
      isResult: st.isResult ?? st.id === 'step-result',
      fields: [],
      showHelperImage: false,
      helperText: '',
    }))
  );

  const setSteps = (updater: StepNode[] | ((prev: StepNode[]) => StepNode[])) => {
    setStepsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      setDraft((d) => ({
        ...d,
        stepWizard: {
          ...d.stepWizard,
          steps: next.map((n) => ({
            id: n.id,
            title: n.name,
            description: n.desc,
            enabled: n.enabled,
            columns: (Math.min(3, Math.max(1, n.columns || 1)) as 1 | 2 | 3),
            allowSkip: n.allowSkip,
            isResult: n.isResult,
          })),
        },
      }));
      return next;
    });
  };

  const [selectedStepId, setSelectedStepId] = useState<string>(
    () => draft.stepWizard.steps?.[0]?.id ?? 'step-industry'
  );
  const [subTab, setSubTab] = useState<'basic' | 'fields' | 'helper'>('basic');
  const [addFieldMenuOpen, setAddFieldMenuOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (highlightAnchorId === 'step-result-export') {
      if (stepType === 'smart') setStepType('both');
      setSelectedStepId('step-result');
      setSubTab('basic');
    }
  }, [highlightAnchorId, stepType]);

  const exportCfg = draft.stepWizard.exportReport;
  const updateExportCfg = (patch: Partial<StepResultExportConfig>) => {
    setDraft((prev) => ({
      ...prev,
      stepWizard: {
        ...prev.stepWizard,
        exportReport: {
          ...prev.stepWizard.exportReport,
          ...patch,
        },
      },
    }));
  };

  const selectedStep = steps.find((s) => s.id === selectedStepId) ?? steps[0];
  const selectedIdx = steps.findIndex((s) => s.id === selectedStep.id);
  const regularSteps = steps.filter((s) => !s.isResult);
  const enabledCount = steps.filter((s) => s.enabled).length;
  const skippableCount = steps.filter((s) => !s.isResult && s.allowSkip).length;

  const updateStep = (id: string, patch: Partial<StepNode>) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const handleAddStep = () => {
    const newStep: StepNode = {
      id: `step-${Date.now()}`,
      name: `第${regularSteps.length + 1}步`,
      desc: '',
      columns: 1,
      enabled: true,
      allowSkip: false,
      fields: [],
      showHelperImage: false,
      helperText: '',
    };
    setSteps((prev) => {
      const resultNode = prev.find((s) => s.isResult);
      const regulars = prev.filter((s) => !s.isResult);
      return resultNode ? [...regulars, newStep, resultNode] : [...regulars, newStep];
    });
    setSelectedStepId(newStep.id);
    setSubTab('basic');
  };

  const moveStep = (dir: -1 | 1) => {
    if (selectedStep.isResult) return;
    const targetIdx = selectedIdx + dir;
    if (targetIdx < 0 || targetIdx >= regularSteps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      [next[selectedIdx], next[targetIdx]] = [next[targetIdx], next[selectedIdx]];
      return next;
    });
  };

  const confirmDeleteStep = () => {
    if (!deleteConfirmId) return;
    setSteps((prev) => {
      const remaining = prev.filter((s) => s.id !== deleteConfirmId);
      setSelectedStepId(remaining[0]?.id ?? 'step-result');
      return remaining;
    });
    setDeleteConfirmId(null);
    showToast('已删除该步骤', 'info');
  };

  const addFieldToStep = (type: FieldType) => {
    const newField: StepFieldItem = {
      id: `sf-${Date.now()}`,
      type,
      name: '未命名字段',
      required: false,
      collapsed: false,
      moreOpen: true,
      dataSource: type === '卡片单选' ? 'manual' : 'manual',
      unit: '',
      placeholder: '',
      attrField: DATA_ATTR_OPTIONS[0],
      categoryAgg: 'selected',
      options: [
        { id: `opt-${Date.now()}-1`, name: '选项 1', desc: '选项说明' },
      ],
    };
    updateStep(selectedStep.id, { fields: [...selectedStep.fields, newField] });
    setAddFieldMenuOpen(false);
  };

  const updateField = (fieldId: string, patch: Partial<StepFieldItem>) => {
    updateStep(selectedStep.id, {
      fields: selectedStep.fields.map((f) => (f.id === fieldId ? { ...f, ...patch } : f)),
    });
  };

  const removeField = (fieldId: string) => {
    updateStep(selectedStep.id, {
      fields: selectedStep.fields.filter((f) => f.id !== fieldId),
    });
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Top Radio: 步骤类型 (Exact match to live portal) */}
      <div
        data-guide-anchor="step-type-selector"
        className={`space-y-2.5 pb-4 border-b border-gray-100 rounded-lg transition-all ${
          highlightAnchorId === 'step-type-selector' ? 'ring-2 ring-blue-500 ring-offset-2 p-3 bg-blue-50/30' : ''
        }`}
      >
        <div className="font-bold text-gray-900">步骤类型</div>
        <div className="flex flex-wrap items-center gap-6">
          {([
            ['smart', '产品智能选型'],
            ['both', '分步筛选+产品智能选型'],
            ['step-only', '分步筛选'],
          ] as const).map(([id, label]) => (
            <label key={id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="stepType"
                checked={stepType === id}
                onChange={() => setStepType(id)}
                className="accent-[#2563eb]"
              />
              <span className={stepType === id ? 'text-[#2563eb] font-semibold' : 'text-gray-700'}>
                {label}
              </span>
            </label>
          ))}
        </div>
        <div className="text-[11px] text-gray-500">
          {stepType === 'smart'
            ? '当前生效规则：前台仅展示产品列表筛选，不显示分步筛选入口按钮。'
            : stepType === 'both'
            ? '当前生效规则：前台展示产品列表筛选，并显示分步筛选（智能选型）入口按钮，支持双向切换。'
            : '当前生效规则：前台仅展示分步筛选向导，隐藏产品列表与返回列表按钮。'}
        </div>
      </div>

      {/* Step Orchestration Builder (Shown for 分步筛选+产品智能选型 and 分步筛选) */}
      {stepType !== 'smart' && (
        <div className="space-y-5">
          {/* Header Row: 步骤编排 + Badge + Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="font-bold text-sm text-gray-900">步骤编排</span>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 font-medium text-[11px]">
                {enabledCount} 步启用 · {skippableCount} 步可跳过
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleAddStep}
                className="h-8 px-3 rounded-md border border-gray-300 bg-white hover:border-blue-400 hover:text-blue-600 font-medium flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> 新增步骤
              </button>
              <button
                onClick={onPreview}
                className="h-8 px-3 rounded-md border border-gray-300 bg-white hover:border-blue-400 hover:text-blue-600 font-medium flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> 预览
              </button>
            </div>
          </div>

          {/* Step Node Flow Row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {steps.map((s, idx) => {
              const active = s.id === selectedStep.id;
              return (
                <React.Fragment key={s.id}>
                  <button
                    onClick={() => {
                      setSelectedStepId(s.id);
                      if (s.isResult) setSubTab('basic');
                    }}
                    className={`min-w-[96px] px-4 py-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all flex-shrink-0 ${
                      active
                        ? 'border-[#2563eb] bg-blue-50/40 shadow-xs'
                        : 'border-gray-200 bg-white hover:border-blue-300'
                    } ${!s.enabled ? 'opacity-50' : ''}`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                        s.isResult
                          ? 'bg-gray-100 text-gray-500'
                          : active
                          ? 'bg-[#2563eb] text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {s.isResult ? <Lock className="w-3 h-3" /> : idx + 1}
                    </div>
                    <span className="font-semibold text-gray-800">{s.name}</span>
                  </button>
                  {idx < steps.length - 1 && <span className="text-gray-300 font-bold">&gt;</span>}
                </React.Fragment>
              );
            })}
          </div>

          {/* Selected Step Editor */}
          <div className="border-t border-gray-200 pt-4 space-y-4">
            {/* Step Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-bold text-gray-900">{selectedStep.name}</h3>
              <div className="flex items-center gap-2">
                {!selectedStep.isResult && (
                  <>
                    <button
                      disabled={selectedIdx <= 0}
                      onClick={() => moveStep(-1)}
                      title="上移步骤"
                      className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-blue-400 disabled:opacity-35"
                    >
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={selectedIdx >= regularSteps.length - 1}
                      onClick={() => moveStep(1)}
                      title="下移步骤"
                      className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:border-blue-400 disabled:opacity-35"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                <button
                  disabled={selectedStep.isResult || regularSteps.length <= 1}
                  onClick={() => setDeleteConfirmId(selectedStep.id)}
                  className="px-2.5 py-1 rounded text-gray-500 hover:text-red-600 disabled:opacity-35"
                >
                  删除步骤
                </button>
                <span className="text-gray-300">|</span>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-gray-600">启用</span>
                  <input
                    type="checkbox"
                    checked={selectedStep.enabled}
                    onChange={(e) => updateStep(selectedStep.id, { enabled: e.target.checked })}
                    className="w-4 h-4 accent-[#2563eb]"
                  />
                </label>
              </div>
            </div>

            {/* Sub-tabs: 基本设置 / 字段配置 (N) / 辅助元素 (Result node only shows 基本设置) */}
            <div className="flex gap-6 border-b border-gray-200">
              <button
                onClick={() => setSubTab('basic')}
                className={`pb-2.5 font-semibold border-b-2 ${
                  subTab === 'basic'
                    ? 'border-[#2563eb] text-[#2563eb]'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                基本设置
              </button>
              {!selectedStep.isResult && (
                <>
                  <button
                    onClick={() => setSubTab('fields')}
                    className={`pb-2.5 font-semibold border-b-2 ${
                      subTab === 'fields'
                        ? 'border-[#2563eb] text-[#2563eb]'
                        : 'border-transparent text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    字段配置（{selectedStep.fields.length}）
                  </button>
                  <button
                    onClick={() => setSubTab('helper')}
                    className={`pb-2.5 font-semibold border-b-2 ${
                      subTab === 'helper'
                        ? 'border-[#2563eb] text-[#2563eb]'
                        : 'border-transparent text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    辅助元素
                  </button>
                </>
              )}
            </div>

            {/* SUB-TAB 1: 基本设置 */}
            {subTab === 'basic' && (
              <div className="space-y-5 max-w-xl">
                <div className="space-y-3.5">
                  <div className="font-bold text-gray-900">基本信息</div>
                  <div>
                    <label className="block text-gray-600 mb-1.5">步骤名称</label>
                    <input
                      value={selectedStep.name}
                      onChange={(e) => updateStep(selectedStep.id, { name: e.target.value })}
                      className="w-full h-9 px-3 border border-gray-300 rounded-md outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 mb-1.5">
                      步骤描述（显示在步骤顶部引导用户）
                    </label>
                    <textarea
                      rows={3}
                      value={selectedStep.desc}
                      onChange={(e) => updateStep(selectedStep.id, { desc: e.target.value })}
                      placeholder="请输入步骤描述"
                      className="w-full p-3 border border-gray-300 rounded-md outline-none focus:border-blue-500"
                    />
                  </div>
                  {!selectedStep.isResult && (
                    <div>
                      <label className="block text-gray-600 mb-1.5">每行显示字段列数</label>
                      <div className="inline-flex items-center border border-gray-300 rounded-md overflow-hidden">
                        <button
                          onClick={() =>
                            updateStep(selectedStep.id, {
                              columns: Math.max(1, selectedStep.columns - 1),
                            })
                          }
                          className="w-8 h-8 bg-gray-50 hover:bg-gray-100 text-gray-600"
                        >
                          -
                        </button>
                        <span className="w-12 text-center font-semibold">{selectedStep.columns}</span>
                        <button
                          onClick={() =>
                            updateStep(selectedStep.id, {
                              columns: Math.min(4, selectedStep.columns + 1),
                            })
                          }
                          className="w-8 h-8 bg-gray-50 hover:bg-gray-100 text-gray-600"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 结果页专属：导出报告业务配置 */}
                {selectedStep.isResult && (
                  <div
                    data-guide-anchor="step-result-export"
                    className={`pt-5 border-t border-gray-100 space-y-4 rounded-xl transition-all ${
                      highlightAnchorId === 'step-result-export'
                        ? 'p-4 border border-[#2563eb] ring-2 ring-[#2563eb]/40 ring-offset-2 bg-blue-50/20'
                        : ''
                    }`}
                  >
                    {/* Header + Master Toggle */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <FileOutput className="w-4 h-4 text-[#2563eb]" />
                        <div>
                          <div className="font-bold text-[13px] text-gray-900">导出报告配置</div>
                          <div className="text-[11px] text-gray-400 mt-0.5">
                            控制分步筛选结果页是否支持用户导出选型推荐报告及可用格式
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateExportCfg({ enabled: !exportCfg.enabled })}
                        className={`w-10 h-5 rounded-full p-0.5 transition-colors flex-shrink-0 ${
                          exportCfg.enabled ? 'bg-[#2563eb]' : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                            exportCfg.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {exportCfg.enabled && (
                      <div className="space-y-4">
                        {/* 3 Export Format Cards */}
                        <div className="space-y-2">
                          <div className="text-[12px] font-semibold text-gray-700">
                            允许导出的报告格式
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {([
                              {
                                key: 'enableCopyText' as const,
                                label: '复制文本',
                                desc: '生成结构化纯文本，一键复制到剪贴板',
                                Icon: Copy,
                              },
                              {
                                key: 'enableExcel' as const,
                                label: '下载Excel格式',
                                desc: '导出含完整参数明细的 Excel 表格',
                                Icon: FileSpreadsheet,
                              },
                              {
                                key: 'enablePdf' as const,
                                label: '下载PDF格式',
                                desc: '生成正式排版的可打印/另存 PDF 报告',
                                Icon: FileText,
                              },
                            ]).map(({ key, label, desc, Icon }) => {
                              const active = exportCfg[key];
                              return (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => updateExportCfg({ [key]: !active })}
                                  className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between gap-2 ${
                                    active
                                      ? 'border-[#2563eb] bg-[#eff6ff]/70 ring-1 ring-blue-100'
                                      : 'border-gray-200 bg-white hover:border-gray-300'
                                  }`}
                                >
                                  <div className="flex items-center justify-between w-full">
                                    <div className="flex items-center gap-1.5">
                                      <Icon
                                        className={`w-3.5 h-3.5 ${
                                          active ? 'text-[#2563eb]' : 'text-gray-400'
                                        }`}
                                      />
                                      <span
                                        className={`font-semibold text-[12px] ${
                                          active ? 'text-[#1d4ed8]' : 'text-gray-700'
                                        }`}
                                      >
                                        {label}
                                      </span>
                                    </div>
                                    <span
                                      className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-bold ${
                                        active
                                          ? 'bg-[#2563eb] text-white'
                                          : 'border border-gray-300 bg-white'
                                      }`}
                                    >
                                      {active ? '✓' : ''}
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-gray-500 leading-snug">{desc}</div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Report Content Settings */}
                        <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-200 space-y-3">
                          <div>
                            <label className="block text-[12px] font-medium text-gray-700 mb-1">
                              报告标题
                            </label>
                            <input
                              value={exportCfg.reportTitle}
                              onChange={(e) => updateExportCfg({ reportTitle: e.target.value })}
                              placeholder="请输入导出的报告标题"
                              className="w-full h-8 px-3 border border-gray-300 rounded-md bg-white text-[12px] outline-none focus:border-[#2563eb]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <div className="text-[11px] font-medium text-gray-600">
                              报告包含内容
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              {([
                                ['includeSelectedCriteria', '包含用户已选筛选条件'],
                                ['includeSpecs', '包含核心技术参数'],
                                ['includePriceStock', '包含参考价与库存'],
                                ['includeCompanyFooter', '包含企业联系信息页脚'],
                              ] as const).map(([key, label]) => (
                                <label
                                  key={key}
                                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 cursor-pointer text-[11px] text-gray-700 hover:border-blue-200"
                                >
                                  <input
                                    type="checkbox"
                                    checked={exportCfg[key]}
                                    onChange={(e) =>
                                      updateExportCfg({ [key]: e.target.checked })
                                    }
                                    className="accent-[#2563eb]"
                                  />
                                  <span>{label}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Live Button Bar Preview (Exact Match to Reference Image 2) */}
                        <div className="p-3.5 rounded-xl bg-white border border-gray-200 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-medium text-gray-500">
                              前台结果页按钮实时预览
                            </span>
                            <span className="text-[10px] text-gray-400">
                              已开启{' '}
                              {[
                                exportCfg.enableCopyText,
                                exportCfg.enableExcel,
                                exportCfg.enablePdf,
                              ].filter(Boolean).length}{' '}
                              / 3 项
                            </span>
                          </div>
                          {!exportCfg.enableCopyText &&
                          !exportCfg.enableExcel &&
                          !exportCfg.enablePdf ? (
                            <div className="text-[11px] text-amber-600 py-1">
                              请至少勾选一种导出格式，否则前台将不显示导出按钮
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                              {exportCfg.enableCopyText && (
                                <span className="px-4 py-1.5 rounded-lg border border-gray-200 bg-white text-[13px] text-slate-600 font-normal shadow-2xs">
                                  复制文本
                                </span>
                              )}
                              {exportCfg.enableExcel && (
                                <span className="px-4 py-1.5 rounded-lg border border-gray-200 bg-white text-[13px] text-slate-600 font-normal shadow-2xs">
                                  下载Excel格式
                                </span>
                              )}
                              {exportCfg.enablePdf && (
                                <span className="px-4 py-1.5 rounded-lg border border-gray-200 bg-white text-[13px] text-slate-600 font-normal shadow-2xs">
                                  下载PDF格式
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 交互行为 (present on Step 2+ only, matching live portal) */}
                {!selectedStep.isResult && selectedIdx > 0 && (
                  <div className="pt-4 border-t border-gray-100 space-y-2.5">
                    <div className="font-bold text-gray-900">交互行为</div>
                    <label className="flex items-center justify-between p-3.5 rounded-lg bg-gray-50 border border-gray-200 cursor-pointer">
                      <div>
                        <div className="font-semibold text-gray-800">允许用户跳过此步骤</div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          跳过后使用默认参数，仍参与结果匹配计算
                        </div>
                      </div>
                      <input
                        type="checkbox"
                        checked={selectedStep.allowSkip}
                        onChange={(e) =>
                          updateStep(selectedStep.id, { allowSkip: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#2563eb]"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}

            {/* SUB-TAB 2: 字段配置 (7 Field Types + 更多设置) */}
            {subTab === 'fields' && !selectedStep.isResult && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-gray-900">筛选字段</div>
                    <div className="text-[11px] text-gray-500">字段顺序即前端页面展示顺序</div>
                  </div>
                  <div className="relative">
                    <button
                      onClick={() => setAddFieldMenuOpen((v) => !v)}
                      className="h-8 px-3.5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> 添加字段
                    </button>
                    {addFieldMenuOpen && (
                      <div className="absolute right-0 mt-1 w-36 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-20">
                        {FIELD_TYPES.map((ft) => (
                          <button
                            key={ft}
                            onClick={() => addFieldToStep(ft)}
                            className="w-full text-left px-3.5 py-2 hover:bg-blue-50 hover:text-blue-700 text-gray-700"
                          >
                            {ft}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {selectedStep.fields.length === 0 ? (
                  <div className="p-10 rounded-xl border border-dashed border-gray-300 text-center text-gray-400">
                    暂无字段，点击&quot;添加字段&quot;添加
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedStep.fields.map((field) => (
                      <div
                        key={field.id}
                        className="rounded-xl border border-gray-200 bg-white overflow-hidden"
                      >
                        <div className="px-4 py-2.5 bg-gray-50 border-b border-gray-200 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <GripVertical className="w-4 h-4 text-gray-400" />
                            <span className="font-bold text-gray-900">{field.name}</span>
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px]">
                              {field.type}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <label className="flex items-center gap-1.5 cursor-pointer text-gray-600">
                              <input
                                type="checkbox"
                                checked={field.required}
                                onChange={(e) =>
                                  updateField(field.id, { required: e.target.checked })
                                }
                              />
                              <span>必填</span>
                            </label>
                            <button
                              onClick={() =>
                                updateField(field.id, { collapsed: !field.collapsed })
                              }
                              className="p-1 text-gray-500 hover:text-gray-800"
                            >
                              {field.collapsed ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronUp className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={() => removeField(field.id)}
                              className="p-1 text-red-400 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {!field.collapsed && (
                          <div className="p-4 space-y-3">
                            <div>
                              <label className="block text-gray-600 mb-1">字段名称</label>
                              <input
                                value={field.name}
                                onChange={(e) => updateField(field.id, { name: e.target.value })}
                                className="w-full max-w-md h-8 px-3 border border-gray-300 rounded-md"
                              />
                            </div>

                            {/* Collapsible 更多设置 */}
                            <div className="border border-gray-200 rounded-lg overflow-hidden">
                              <button
                                onClick={() =>
                                  updateField(field.id, { moreOpen: !field.moreOpen })
                                }
                                className="w-full px-3.5 py-2 bg-gray-50 text-left font-semibold text-gray-700 flex items-center justify-between"
                              >
                                <span>更多设置</span>
                                {field.moreOpen ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>
                              {field.moreOpen && (
                                <div className="p-3.5 space-y-3 bg-white">
                                  <div className="flex flex-wrap items-center gap-4">
                                    <span className="text-gray-600">数据来源：</span>
                                    <div className="inline-flex rounded-md border border-gray-200 overflow-hidden">
                                      <button
                                        onClick={() =>
                                          updateField(field.id, { dataSource: 'manual' })
                                        }
                                        className={`px-3 py-1 font-medium ${
                                          field.dataSource === 'manual'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white text-gray-600'
                                        }`}
                                      >
                                        手动配置
                                      </button>
                                      <button
                                        onClick={() =>
                                          updateField(field.id, {
                                            dataSource:
                                              field.type === '卡片单选' ? 'category' : 'attr',
                                          })
                                        }
                                        className={`px-3 py-1 font-medium ${
                                          field.dataSource !== 'manual'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-white text-gray-600'
                                        }`}
                                      >
                                        {field.type === '卡片单选' ? '分类数据' : '数据属性'}
                                      </button>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-gray-600">单位：</span>
                                      <input
                                        value={field.unit}
                                        onChange={(e) =>
                                          updateField(field.id, { unit: e.target.value })
                                        }
                                        placeholder="如 A、V、mm"
                                        className="w-28 h-7 px-2 border border-gray-300 rounded"
                                      />
                                    </div>
                                  </div>

                                  {field.dataSource === 'manual' &&
                                    field.type !== '数字' &&
                                    field.type !== '数值范围' && (
                                      <div className="space-y-2">
                                        <div className="font-semibold text-gray-700">选项配置</div>
                                        {field.options.map((opt) => (
                                          <div
                                            key={opt.id}
                                            className="flex flex-wrap items-center gap-2 p-2 rounded-lg bg-gray-50 border border-gray-200"
                                          >
                                            <input
                                              value={opt.name}
                                              onChange={(e) =>
                                                updateField(field.id, {
                                                  options: field.options.map((o) =>
                                                    o.id === opt.id
                                                      ? { ...o, name: e.target.value }
                                                      : o
                                                  ),
                                                })
                                              }
                                              placeholder="选项名称"
                                              className="h-7 px-2 border border-gray-300 rounded bg-white w-32"
                                            />
                                            <input
                                              value={opt.desc}
                                              onChange={(e) =>
                                                updateField(field.id, {
                                                  options: field.options.map((o) =>
                                                    o.id === opt.id
                                                      ? { ...o, desc: e.target.value }
                                                      : o
                                                  ),
                                                })
                                              }
                                              placeholder="选项描述"
                                              className="h-7 px-2 border border-gray-300 rounded bg-white flex-1 min-w-[140px]"
                                            />
                                            <button
                                              onClick={() =>
                                                updateField(field.id, {
                                                  options: field.options.filter(
                                                    (o) => o.id !== opt.id
                                                  ),
                                                })
                                              }
                                              className="p-1 text-red-400 hover:text-red-600"
                                            >
                                              <X className="w-3.5 h-3.5" />
                                            </button>
                                          </div>
                                        ))}
                                        <button
                                          onClick={() =>
                                            updateField(field.id, {
                                              options: [
                                                ...field.options,
                                                {
                                                  id: `opt-${Date.now()}`,
                                                  name: `选项 ${field.options.length + 1}`,
                                                  desc: '',
                                                },
                                              ],
                                            })
                                          }
                                          className="text-blue-600 hover:underline font-medium flex items-center gap-1"
                                        >
                                          <Plus className="w-3.5 h-3.5" /> 添加选项
                                        </button>
                                      </div>
                                    )}

                                  {field.dataSource === 'category' && (
                                    <div className="space-y-2 p-3 rounded-lg bg-blue-50/40 border border-blue-100">
                                      <div className="font-semibold text-gray-800">分类聚合方式</div>
                                      <div className="flex flex-wrap gap-4">
                                        {([
                                          ['selected', '只要选中的'],
                                          ['children', '要选中的子集'],
                                          ['parent-children', '要选中的父级+子集数据'],
                                        ] as const).map(([agg, label]) => (
                                          <label key={agg} className="flex items-center gap-1.5">
                                            <input
                                              type="radio"
                                              checked={field.categoryAgg === agg}
                                              onChange={() =>
                                                updateField(field.id, { categoryAgg: agg })
                                              }
                                            />
                                            <span>{label}</span>
                                          </label>
                                        ))}
                                      </div>
                                      <div className="text-[11px] text-gray-500 pt-1">
                                        卡片字段映射：标题=分类名称 · 描述=概要 · 图片=图片
                                      </div>
                                    </div>
                                  )}

                                  {field.dataSource === 'attr' && (
                                    <div className="flex items-center gap-2">
                                      <span className="text-gray-600">绑定数据字段：</span>
                                      <select
                                        value={field.attrField}
                                        onChange={(e) =>
                                          updateField(field.id, { attrField: e.target.value })
                                        }
                                        className="h-8 px-2.5 border border-gray-300 rounded-md bg-white"
                                      >
                                        {DATA_ATTR_OPTIONS.map((a) => (
                                          <option key={a} value={a}>
                                            {a}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SUB-TAB 3: 辅助元素 (Conditional 显示辅助图片 upload zone + 辅助说明文字) */}
            {subTab === 'helper' && !selectedStep.isResult && (
              <div className="space-y-4 max-w-xl">
                <label className="flex items-center justify-between p-3.5 rounded-lg bg-gray-50 border border-gray-200 cursor-pointer">
                  <span className="font-semibold text-gray-800">显示辅助图片</span>
                  <input
                    type="checkbox"
                    checked={selectedStep.showHelperImage}
                    onChange={(e) =>
                      updateStep(selectedStep.id, { showHelperImage: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#2563eb]"
                  />
                </label>

                {selectedStep.showHelperImage && (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center text-gray-400">
                    <Upload className="w-6 h-6 mx-auto mb-1.5" />
                    <div>可将本地辅助示意图拖到此处上传</div>
                  </div>
                )}

                <div>
                  <label className="block text-gray-600 mb-1.5">
                    辅助说明文字（显示在步骤底部）
                  </label>
                  <textarea
                    rows={3}
                    value={selectedStep.helperText}
                    onChange={(e) => updateStep(selectedStep.id, { helperText: e.target.value })}
                    placeholder="请输入底部辅助说明文字"
                    className="w-full p-3 border border-gray-300 rounded-md outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Step Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5 space-y-4">
            <div className="font-bold text-sm text-gray-900">提示</div>
            <p className="text-xs text-gray-600">确定删除该步骤吗？</p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="h-8 px-4 rounded border border-gray-300 text-xs text-gray-700"
              >
                取消
              </button>
              <button
                onClick={confirmDeleteStep}
                className="h-8 px-4 rounded bg-[#2563eb] text-white text-xs font-semibold"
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
