import React, { useState, useMemo } from 'react';
import {
  X,
  Copy,
  Download,
  ChevronUp,
  ChevronDown,
  ArrowRight,
  ChevronsUpDown,
  ChevronsDownUp,
} from 'lucide-react';
import { CHANGELOG_ENTRIES, formatChangelogMarkdown } from '../../../data/changelog';
import { ChangelogGuideTarget, ChangelogItem } from '../../../types';
import { useSystemConfig } from '../../../context/SystemConfigContext';

interface Props {
  open: boolean;
  onClose: () => void;
  onSelectGuide?: (guide: ChangelogGuideTarget) => void;
}

export const ChangelogDrawer: React.FC<Props> = ({ open, onClose, onSelectGuide }) => {
  const { showToast } = useSystemConfig();
  // Default: all sections collapsed; store only expanded keys
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const allSectionKeys = useMemo(() => {
    const keys: string[] = [];
    CHANGELOG_ENTRIES.forEach((entry) => {
      if (entry.items.some((i) => i.group !== 'fix')) keys.push(`${entry.version}-improvement`);
      if (entry.items.some((i) => i.group === 'fix')) keys.push(`${entry.version}-fix`);
    });
    return keys;
  }, []);

  if (!open) return null;

  const isAllExpanded =
    allSectionKeys.length > 0 && allSectionKeys.every((k) => Boolean(expandedSections[k]));

  const toggleAllSections = () => {
    if (isAllExpanded) {
      setExpandedSections({});
    } else {
      const next: Record<string, boolean> = {};
      allSectionKeys.forEach((k) => {
        next[k] = true;
      });
      setExpandedSections(next);
    }
  };

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCopyMarkdown = () => {
    const md = formatChangelogMarkdown(CHANGELOG_ENTRIES);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(md).catch(() => {});
    }
    showToast('已复制更新记录', 'success');
  };

  const handleExportMd = () => {
    const md = formatChangelogMarkdown(CHANGELOG_ENTRIES);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CHANGELOG-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出更新记录 .md 文件', 'success');
  };

  const renderGroupCard = (
    version: string,
    sectionKey: 'improvement' | 'fix',
    label: string,
    items: ChangelogItem[]
  ) => {
    if (items.length === 0) return null;
    const key = `${version}-${sectionKey}`;
    const isExpanded = Boolean(expandedSections[key]);

    return (
      <div className="bg-white rounded-xl border border-gray-200/75 overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection(key)}
          className="w-full px-4 py-2.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors"
        >
          <div className="flex items-center gap-1.5">
            <span className="font-semibold text-[13px] text-gray-900">{label}</span>
            <span className="text-[12px] text-gray-400 font-normal">({items.length})</span>
          </div>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          )}
        </button>

        {isExpanded && (
          <ul className="px-3 pb-2.5 pt-0.5 space-y-0.5">
            {items.map((item, idx) => (
              <li key={`${key}-${idx}`}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.guide && onSelectGuide) {
                      onClose();
                      onSelectGuide(item.guide);
                    }
                  }}
                  className="w-full text-left px-2 py-1 rounded-md hover:bg-blue-50/60 transition-colors group flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2 text-[12.5px] text-gray-700 group-hover:text-gray-900 leading-[1.45]">
                    <span className="w-1 h-1 rounded-full bg-gray-600 group-hover:bg-[#1a73e8] mt-[8px] flex-shrink-0" />
                    <span>{item.summary}</span>
                  </div>
                  {item.guide && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#1a73e8] opacity-0 group-hover:opacity-100 whitespace-nowrap mt-[1px] flex-shrink-0 transition-opacity">
                      去配置 <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[75] bg-black/40 backdrop-blur-[1px] flex justify-end">
      <div className="flex-1" onClick={onClose} />
      <div className="w-[820px] max-w-[95vw] bg-white h-full shadow-2xl flex flex-col">
        {/* Clean Google-style Header */}
        <div className="px-7 py-4 border-b border-gray-200/80 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-[16px] text-gray-900 tracking-tight">更新日志</h3>
            <p className="text-[12px] text-gray-500 mt-0.5">
              点击任意更新条目可直接锚点定位至对应配置并开启引导
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={toggleAllSections}
              className="h-8 px-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              {isAllExpanded ? (
                <>
                  <ChevronsDownUp className="w-3.5 h-3.5" /> 全部收起
                </>
              ) : (
                <>
                  <ChevronsUpDown className="w-3.5 h-3.5" /> 全部展开
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="h-8 px-3 rounded-lg bg-[#e8f0fe] text-[#1a73e8] hover:bg-[#d2e3fc] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Copy className="w-3.5 h-3.5" /> 复制
            </button>
            <button
              type="button"
              onClick={handleExportMd}
              className="h-8 px-3 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Download className="w-3.5 h-3.5" /> 导出
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Google Release Notes Two-Column Timeline */}
        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-6">
          {CHANGELOG_ENTRIES.map((entry, entryIdx) => {
            const improvements = entry.items.filter((i) => i.group !== 'fix');
            const fixes = entry.items.filter((i) => i.group === 'fix');

            return (
              <div
                key={entry.version}
                className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6"
              >
                {/* Left Version + Date Meta Column */}
                <div className="sm:w-[132px] flex-shrink-0 sm:pt-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[14px] text-gray-900">
                      {entry.version}
                    </span>
                    {entryIdx === 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-[#e8f0fe] text-[#1a73e8] text-[10px] font-semibold">
                        最新
                      </span>
                    )}
                  </div>
                  <div className="text-[12px] text-gray-500 mt-1">{entry.date}</div>
                </div>

                {/* Right Soft-Gray Release Card */}
                <div className="flex-1 min-w-0 w-full bg-[#f8f9fa] rounded-2xl p-5 space-y-3 border border-gray-100">
                  <div className="space-y-1.5">
                    <h4 className="font-bold text-[15px] text-gray-900 leading-snug">
                      {entry.title}
                    </h4>
                    {entry.overview && (
                      <p className="text-[12.5px] text-gray-600 leading-relaxed">
                        {entry.overview}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pt-0.5">
                    {renderGroupCard(entry.version, 'improvement', '改进', improvements)}
                    {renderGroupCard(entry.version, 'fix', '修改', fixes)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
