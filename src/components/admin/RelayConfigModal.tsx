import React, { useState, useEffect, useRef } from 'react';
import { X, ArrowLeft, RotateCcw, Save, Download, Upload } from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { SystemConfig } from '../../types';
import {
  OverviewTab,
  ReportTab,
  DataConfigTab,
  TouchpointsTab,
} from './AdminTabsPart1';
import {
  LayoutConfigTab,
  StyleConfigTab,
  LanguageCopyTab,
  StepWizardConfigTab,
  DeepConfigTab,
} from './AdminTabsPart2';

const ADMIN_TABS = [
  '综合介绍',
  '使用报告',
  '数据配置',
  '价值触点',
  '布局配置',
  '风格配置',
  '语言与文字',
  '分步选型配置',
  '深度配置',
] as const;

interface Props {
  open: boolean;
  onClose: () => void;
  onBackToCategories: () => void;
  onOpenTouchpointPortal: (touchpointId: string) => void;
}

export const RelayConfigModal: React.FC<Props> = ({
  open,
  onClose,
  onBackToCategories,
  onOpenTouchpointPortal,
}) => {
  const { config, saveConfig, resetConfig, exportConfigJson, importConfigJson, showToast } =
    useSystemConfig();
  const [activeTab, setActiveTab] = useState<(typeof ADMIN_TABS)[number]>('综合介绍');
  const [draft, setDraft] = useState<SystemConfig>(config);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDraft(config);
    }
  }, [open, config]);

  if (!open) return null;

  const handleSave = () => {
    saveConfig(draft);
    onClose();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importConfigJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-[68] bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-slate-50 rounded-2xl shadow-2xl w-full max-w-6xl h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-gray-200 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              继电器 - 智能选型转化闭环 - 系统配置
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              配置 继电器 品类的智能选型转化闭环：显示模式、价值触点、页面文案与个性化风格
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 9 Tabs */}
        <div className="px-6 bg-white border-b border-gray-200 flex gap-5 overflow-x-auto text-xs font-semibold">
          {ADMIN_TABS.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`py-3 border-b-2 transition-colors whitespace-nowrap ${
                activeTab === t
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === '综合介绍' && (
            <OverviewTab draft={draft} setDraft={setDraft} showToast={showToast} />
          )}
          {activeTab === '使用报告' && (
            <ReportTab draft={draft} setDraft={setDraft} showToast={showToast} />
          )}
          {activeTab === '数据配置' && (
            <DataConfigTab draft={draft} setDraft={setDraft} showToast={showToast} />
          )}
          {activeTab === '价值触点' && (
            <TouchpointsTab
              draft={draft}
              setDraft={setDraft}
              showToast={showToast}
              onOpenTouchpointPortal={onOpenTouchpointPortal}
            />
          )}
          {activeTab === '布局配置' && (
            <LayoutConfigTab draft={draft} setDraft={setDraft} showToast={showToast} />
          )}
          {activeTab === '风格配置' && (
            <StyleConfigTab draft={draft} setDraft={setDraft} showToast={showToast} />
          )}
          {activeTab === '语言与文字' && (
            <LanguageCopyTab draft={draft} setDraft={setDraft} showToast={showToast} />
          )}
          {activeTab === '分步选型配置' && (
            <StepWizardConfigTab draft={draft} setDraft={setDraft} showToast={showToast} />
          )}
          {activeTab === '深度配置' && (
            <DeepConfigTab draft={draft} setDraft={setDraft} showToast={showToast} />
          )}
        </div>

        {/* Persistent Footer */}
        <div className="px-6 py-3.5 bg-white border-t border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onBackToCategories}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> 返回品类管理
            </button>
            <button
              onClick={() => {
                resetConfig();
                onClose();
              }}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-red-200 text-red-600 hover:bg-red-50"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 重置配置
            </button>
            <button
              onClick={exportConfigJson}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              <Download className="w-3.5 h-3.5" /> 导出JSON
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium border border-gray-200 text-gray-700 hover:bg-gray-50"
            >
              <Upload className="w-3.5 h-3.5" /> 导入JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-semibold text-white shadow-sm"
              style={{ backgroundColor: draft.style.primaryColor }}
            >
              <Save className="w-3.5 h-3.5" /> 保存配置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
