import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sparkles,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Check,
  ShieldCheck,
  Lightbulb,
  Search,
  Inbox,
  RotateCcw,
  Download,
  Copy,
  FileSpreadsheet,
  FileText,
  SlidersHorizontal,
  X,
  LayoutGrid,
  List,
  Table2,
  Rows3,
} from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';
import { ALL_CERTIFICATIONS } from '../../data/products';
import { StepResultCardStyle } from '../../types';
import { ProductThumbnail } from './ProductThumbnail';

const SHADOW_CLASSES = ['shadow-xs', 'shadow-none', 'shadow-sm', 'shadow-lg'];

const INDUSTRY_EMOJI: Record<string, string> = {
  'industrial-automation': '🏭',
  'power-system': '⚡',
  automotive: '🚗',
  'smart-building': '🏢',
  medical: '🏥',
  'home-appliance': '🏠',
  'new-energy': '🔋',
  'rail-transit': '🚄',
  telecom: '📡',
  security: '🔒',
};

function useViewportBreakpoint(): 'desktop' | 'tablet' | 'mobile' {
  const getBp = () => {
    if (typeof window === 'undefined') return 'desktop';
    const w = window.innerWidth;
    if (w < 768) return 'mobile';
    if (w < 1024) return 'tablet';
    return 'desktop';
  };
  const [bp, setBp] = useState<'desktop' | 'tablet' | 'mobile'>(getBp);
  useEffect(() => {
    const onResize = () => setBp(getBp());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return bp;
}

export const SmartSelectionWizard: React.FC = () => {
  const { config, showToast } = useSystemConfig();
  const { products, setFilters, setActiveMainView, setDetailProductId } = useCommerce();
  const viewport = useViewportBreakpoint();
  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';

  // Derive steps dynamically from backend StepOrchestrator config
  const wizardSteps = useMemo(() => {
    const enabled = (config.stepWizard.steps || []).filter((s) => s.enabled);
    if (enabled.length === 0) {
      return [
        {
          id: 'step-industry',
          title: '选择行业场景',
          description: '请根据您的实际使用环境，选择最接近的应用场景，系统将自动优化推荐策略。',
          columns: 3 as const,
          allowSkip: false,
          isResult: false,
        },
        {
          id: 'step-params',
          title: '配置工况参数',
          description: '填写继电器实际工况参数，系统将据此计算推荐规格与安全余量。',
          columns: 2 as const,
          allowSkip: false,
          isResult: false,
        },
        {
          id: 'step-requirements',
          title: '性能与认证要求',
          description: '选择所需的国际安全认证标准与品牌偏好。',
          columns: 2 as const,
          allowSkip: false,
          isResult: false,
        },
        {
          id: 'step-result',
          title: '结果',
          description: '为您汇总已选条件并展示匹配产品清单。',
          columns: 1 as const,
          allowSkip: false,
          isResult: true,
        },
      ];
    }
    return enabled.map((s, idx) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      columns: (s.columns ?? (idx === 0 ? 3 : 2)) as 1 | 2 | 3,
      allowSkip: Boolean(s.allowSkip),
      isResult: Boolean(s.isResult || s.id === 'step-result'),
    }));
  }, [config.stepWizard.steps]);

  const regularSteps = useMemo(() => wizardSteps.filter((s) => !s.isResult), [wizardSteps]);

  const [stepIdx, setStepIdx] = useState(0); // 0-based index into wizardSteps
  const [industryId, setIndustryId] = useState<string>('all');
  const [controlVoltageInput, setControlVoltageInput] = useState<string>('');
  const [loadCurrentInput, setLoadCurrentInput] = useState<string>('');
  const [loadType, setLoadType] = useState<'resistive' | 'inductive' | 'capacitive'>('resistive');
  const [ambientTempInput, setAmbientTempInput] = useState<string>('');
  const [switchFreqInput, setSwitchFreqInput] = useState<string>('');
  const [selectedCerts, setSelectedCerts] = useState<string[]>([]);
  const [brandPref, setBrandPref] = useState<'all' | 'international' | 'domestic'>('all');
  const [customNotes, setCustomNotes] = useState<Record<string, string>>({});

  // Result list local interactive controls
  const [resultSort, setResultSort] = useState<'default' | 'price-asc' | 'price-desc' | 'current-desc'>('default');
  const [resultPageSize, setResultPageSize] = useState<number>(9);
  const [localResultCardStyle, setLocalResultCardStyle] = useState<StepResultCardStyle | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileTopPanelOpen, setMobileTopPanelOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  // Sync local override when backend resultCardStyle changes
  useEffect(() => {
    setLocalResultCardStyle(null);
  }, [config.stepWizard.layout.resultCardStyle]);

  // Close export popover when clicking outside
  useEffect(() => {
    if (!exportMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target as Node)) {
        setExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [exportMenuOpen]);

  const safeStepIdx = Math.min(Math.max(stepIdx, 0), wizardSteps.length - 1);
  const currentStepObj = wizardSteps[safeStepIdx] ?? wizardSteps[0];
  const isResultStep = Boolean(currentStepObj?.isResult);

  const stepLayout = config.stepWizard.layout;
  const responsive = stepLayout.responsive;
  const activeResultCardStyle = localResultCardStyle ?? stepLayout.resultCardStyle;
  const primary = config.style.primaryColor || '#2563eb';
  const shadowCls = SHADOW_CLASSES[config.style.visualShadow] ?? 'shadow-xs';
  const parsedRadius = parseInt(config.style.visualRadius || '12', 10);
  const safeRadius = Number.isFinite(parsedRadius) ? Math.min(Math.max(parsedRadius, 0), 24) : 12;
  const cardRadius = Math.max(6, safeRadius - 2);
  const parsedGap = parseInt(config.style.visualGap || '14', 10);
  const safeGap = Number.isFinite(parsedGap) ? Math.min(Math.max(parsedGap, 8), 28) : 14;
  const isStepOnlyMode = config.stepWizard.mode === 'step-only';

  const loadCurrent = Math.max(0, parseFloat(loadCurrentInput) || 0);
  const normalizedVoltage = useMemo(() => {
    const raw = controlVoltageInput.trim().toUpperCase();
    if (!raw) return '';
    if (raw === '5' || raw === '5V' || raw === '5VDC') return '5VDC';
    if (raw === '12' || raw === '12V' || raw === '12VDC') return '12VDC';
    if (raw === '24' || raw === '24V' || raw === '24VDC') return '24VDC';
    if (raw === '220' || raw === '220V' || raw === '220VAC') return '220VAC';
    return raw;
  }, [controlVoltageInput]);

  const margin = config.stepWizard.safetyMargins[loadType];
  const requiredCurrent = loadCurrent > 0 ? Number((loadCurrent * margin).toFixed(1)) : 0;

  const matchedProducts = useMemo(() => {
    const filtered = products.filter((p) => {
      if (industryId !== 'all' && !p.industries.includes(industryId)) return false;
      if (
        normalizedVoltage &&
        p.coilVoltage !== normalizedVoltage &&
        p.coilVoltage !== '3-32VDC'
      ) {
        return false;
      }
      if (requiredCurrent > 0 && p.ratedCurrent < requiredCurrent) return false;
      if (selectedCerts.length > 0 && !selectedCerts.every((c) => p.certifications.includes(c))) {
        return false;
      }
      if (brandPref !== 'all' && p.brandOrigin !== brandPref) return false;
      return true;
    });

    if (resultSort === 'price-asc') return [...filtered].sort((a, b) => a.price - b.price);
    if (resultSort === 'price-desc') return [...filtered].sort((a, b) => b.price - a.price);
    if (resultSort === 'current-desc')
      return [...filtered].sort((a, b) => b.ratedCurrent - a.ratedCurrent);
    return filtered;
  }, [
    products,
    industryId,
    normalizedVoltage,
    requiredCurrent,
    selectedCerts,
    brandPref,
    resultSort,
  ]);

  const exportCfg = config.stepWizard.exportReport;
  const visibleResultProducts = matchedProducts.slice(0, resultPageSize);
  const selectedIndustryObj = config.industries.find((i) => i.id === industryId);
  const industryLabel = industryId === 'all' ? '不限行业' : selectedIndustryObj?.name ?? industryId;
  const loadTypeLabel =
    loadType === 'inductive' ? '感性负载' : loadType === 'capacitive' ? '容性负载' : '阻性负载';
  const brandPrefLabel =
    brandPref === 'international' ? '国际品牌' : brandPref === 'domestic' ? '国产品牌' : '不限品牌';

  const selectedCriteriaItems: { label: string; value: string }[] = [
    ...(industryId !== 'all' ? [{ label: '应用场景', value: industryLabel }] : []),
    ...(normalizedVoltage ? [{ label: '控制电压', value: normalizedVoltage }] : []),
    ...(loadCurrent > 0
      ? [{ label: '负载电流', value: `${loadCurrent}A（${loadTypeLabel}）` }]
      : []),
    ...(ambientTempInput.trim() ? [{ label: '环境温度', value: `${ambientTempInput.trim()}°C` }] : []),
    ...(switchFreqInput.trim() ? [{ label: '开关频率', value: `${switchFreqInput.trim()}次/h` }] : []),
    ...(selectedCerts.length > 0 ? [{ label: '安全认证', value: selectedCerts.join(' / ') }] : []),
    ...(brandPref !== 'all' ? [{ label: '品牌偏好', value: brandPrefLabel }] : []),
  ];

  const handleResetAll = (silent = false) => {
    setIndustryId('all');
    setControlVoltageInput('');
    setLoadCurrentInput('');
    setLoadType('resistive');
    setAmbientTempInput('');
    setSwitchFreqInput('');
    setSelectedCerts([]);
    setBrandPref('all');
    setCustomNotes({});
    setStepIdx(0);
    setExportMenuOpen(false);
    if (!silent) {
      showToast('已重置全部选型条件，可重新开始选型', 'info');
    }
  };

  // --- Export Actions ---

  const handleCopyReportText = () => {
    const title = exportCfg.reportTitle.trim() || '继电器智能选型推荐报告';
    const now = new Date().toLocaleString('zh-CN', { hour12: false });
    const lines: string[] = [`【${title}】`, `生成时间：${now}`, ''];

    if (exportCfg.includeSelectedCriteria) {
      lines.push('一、选型条件摘要');
      lines.push(`- 适用行业：${industryLabel}`);
      lines.push(
        `- 工况参数：控制电压 ${normalizedVoltage || '不限'} / 负载电流 ${loadCurrent || '不限'}A（${loadTypeLabel}${requiredCurrent > 0 ? `，建议 ≥ ${requiredCurrent}A` : ''}） / 环境温度 ${ambientTempInput || '默认'}°C / 开关频率 ${switchFreqInput || '默认'}次/h`
      );
      lines.push(
        `- 认证与品牌：${selectedCerts.length ? selectedCerts.join('、') : '不限'} / ${brandPrefLabel}`
      );
      lines.push('');
    }

    const exportList = matchedProducts.slice(0, config.stepWizard.recommendedCount);
    lines.push(
      `二、推荐型号清单（共匹配 ${matchedProducts.length} 款，展示前 ${exportList.length} 款）`
    );
    if (exportList.length === 0) {
      lines.push('暂无完全匹配的型号，建议放宽筛选条件。');
    } else {
      exportList.forEach((p, idx) => {
        const parts: string[] = [`${idx + 1}. ${p.model}（${p.brand} · ${p.seriesName}）`];
        if (exportCfg.includeSpecs) {
          parts.push(
            `线圈:${p.coilVoltage} | 触点:${p.contactConfig} | 额定电流:${p.ratedCurrent}A | 安装:${p.mountType}`
          );
        }
        if (exportCfg.includePriceStock) {
          parts.push(`参考价:¥${p.price} | 库存:${p.stock > 0 ? `有货(${p.stock})` : '需订货'}`);
        }
        lines.push(parts.join('  '));
      });
    }

    if (exportCfg.includeCompanyFooter) {
      lines.push('', `—— ${config.copy.brandName} · ${config.copy.systemTitle}`);
    }

    const text = lines.join('\n');
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setExportMenuOpen(false);
    showToast('已复制选型报告文本到剪贴板', 'success');
  };

  const handleDownloadExcel = () => {
    const title = exportCfg.reportTitle.trim() || '继电器智能选型推荐报告';
    const exportList = matchedProducts.slice(0, config.stepWizard.recommendedCount);
    const headers: string[] = ['序号', '型号', '品牌', '产品系列'];
    if (exportCfg.includeSpecs) {
      headers.push('线圈电压', '触点配置', '额定电流(A)', '安装方式', '安全认证');
    }
    if (exportCfg.includePriceStock) {
      headers.push('参考单价(¥)', '库存数量');
    }

    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows: string[] = [];
    if (exportCfg.includeSelectedCriteria) {
      rows.push(
        [
          escapeCsv('报告标题'),
          escapeCsv(title),
          escapeCsv('选型条件'),
          escapeCsv(
            `${industryLabel} | ${normalizedVoltage || '不限'} | ${loadCurrent || '不限'}A(${loadTypeLabel}) | ${selectedCerts.join('/') || '不限'}`
          ),
        ].join(',')
      );
      rows.push('');
    }
    rows.push(headers.map(escapeCsv).join(','));

    exportList.forEach((p, idx) => {
      const cols: (string | number)[] = [idx + 1, p.model, p.brand, p.seriesName];
      if (exportCfg.includeSpecs) {
        cols.push(
          p.coilVoltage,
          p.contactConfig,
          p.ratedCurrent,
          p.mountType,
          p.certifications.join('/')
        );
      }
      if (exportCfg.includePriceStock) {
        cols.push(p.price, p.stock);
      }
      rows.push(cols.map(escapeCsv).join(','));
    });

    const csvContent = '\uFEFF' + rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExportMenuOpen(false);
    showToast('已导出 Excel 兼容选型报告（.csv）', 'success');
  };

  const handleDownloadPdf = () => {
    const title = exportCfg.reportTitle.trim() || '继电器智能选型推荐报告';
    const exportList = matchedProducts.slice(0, config.stepWizard.recommendedCount);
    const now = new Date().toLocaleString('zh-CN', { hour12: false });
    const rowsHtml = exportList
      .map(
        (p, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${p.model}</strong></td>
            <td>${p.brand}</td>
            <td>${p.seriesName}</td>
            ${
              exportCfg.includeSpecs
                ? `<td>${p.coilVoltage}</td><td>${p.contactConfig}</td><td>${p.ratedCurrent}A</td><td>${p.mountType}</td>`
                : ''
            }
            ${exportCfg.includePriceStock ? `<td>¥${p.price}</td><td>${p.stock}</td>` : ''}
          </tr>`
      )
      .join('');

    const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; color: #1f2937; padding: 32px; }
    h1 { font-size: 20px; margin: 0 0 6px; color: #111827; }
    .meta { font-size: 12px; color: #6b7280; margin-bottom: 18px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 16px; margin-bottom: 18px; font-size: 12px; line-height: 1.8; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #e5e7eb; padding: 8px 10px; text-align: left; }
    th { background: #eff6ff; color: #1e40af; font-weight: 600; }
    .footer { margin-top: 24px; padding-top: 12px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #6b7280; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <h1>${title}</h1>
  <div class="meta">生成时间：${now} · 共匹配 ${matchedProducts.length} 款，展示前 ${exportList.length} 款</div>
  ${
    exportCfg.includeSelectedCriteria
      ? `<div class="box">
          <strong>已选筛选条件：</strong>适用行业：${industryLabel} ｜ 控制电压：${normalizedVoltage || '不限'} ｜ 负载电流：${loadCurrent || '不限'}A（${loadTypeLabel}）｜ 认证：${selectedCerts.join('、') || '不限'} ｜ 品牌：${brandPrefLabel}
        </div>`
      : ''
  }
  <table>
    <thead>
      <tr>
        <th>#</th><th>型号</th><th>品牌</th><th>系列</th>
        ${exportCfg.includeSpecs ? '<th>线圈电压</th><th>触点配置</th><th>额定电流</th><th>安装方式</th>' : ''}
        ${exportCfg.includePriceStock ? '<th>参考价</th><th>库存</th>' : ''}
      </tr>
    </thead>
    <tbody>${rowsHtml || '<tr><td colspan="10">暂无匹配产品</td></tr>'}</tbody>
  </table>
  ${
    exportCfg.includeCompanyFooter
      ? `<div class="footer"><span>${config.copy.brandName} · ${config.copy.systemTitle}</span><span>此报告由智能选型系统自动生成</span></div>`
      : ''
  }
</body>
</html>`;

    const win = window.open('', '_blank', 'width=960,height=720');
    if (!win) {
      showToast('浏览器拦截了打印窗口，请允许弹出窗口后重试', 'warning');
      return;
    }
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 250);
    setExportMenuOpen(false);
    showToast('已打开 PDF 选型报告打印预览，可选择「另存为 PDF」', 'success');
  };

  const enabledExportActions = [
    ...(exportCfg.enableCopyText
      ? [{ id: 'copy', label: '复制文本', icon: Copy, onClick: handleCopyReportText }]
      : []),
    ...(exportCfg.enableExcel
      ? [{ id: 'excel', label: '下载Excel格式', icon: FileSpreadsheet, onClick: handleDownloadExcel }]
      : []),
    ...(exportCfg.enablePdf
      ? [{ id: 'pdf', label: '下载PDF格式', icon: FileText, onClick: handleDownloadPdf }]
      : []),
  ];
  const showExportButton = exportCfg.enabled && enabledExportActions.length > 0;

  const handleExportPrimaryClick = () => {
    if (enabledExportActions.length === 1) {
      enabledExportActions[0].onClick();
    } else {
      setExportMenuOpen((v) => !v);
    }
  };

  const handleApplyToCatalog = () => {
    setFilters((prev) => ({
      ...prev,
      industryId,
      coilVoltages: normalizedVoltage ? [normalizedVoltage] : [],
      certifications: selectedCerts,
      currentRange: [Math.floor(requiredCurrent), config.businessParams.currentRangeMax],
    }));
    setActiveMainView('catalog');
    showToast(`已将分步条件同步至产品列表，共 ${matchedProducts.length} 款匹配型号`, 'success');
  };

  // --- Responsive Grid Columns Helper ---

  const getResponsiveCols = (stepCols: 1 | 2 | 3, isCardGrid = false): number => {
    if (isMobile) return isCardGrid ? responsive.mobileCardColumns : 1;
    if (isTablet) return Math.min(stepCols, responsive.tabletMaxColumns);
    return stepCols;
  };

  // --- Layout Mode Booleans ---

  const isFullscreen = stepLayout.stepStyle === '全屏向导';
  const isEmbedded = stepLayout.stepStyle === '内嵌模式';
  const isMinimal = stepLayout.stepStyle === '极简模式';
  const showIndicator = !stepLayout.singlePage && config.stepWizard.showProgressBar;
  const isVerticalIndicator = !isMobile && showIndicator && stepLayout.indicatorStyle === '纵向步骤';
  const isTabIndicator = !isMobile && showIndicator && stepLayout.indicatorStyle === '页签';

  const hasPanelContent = selectedCriteriaItems.length > 0 || matchedProducts.length > 0;
  const showDesktopFloatingPanel =
    !isMobile &&
    !isTablet &&
    stepLayout.realtimePanel &&
    (hasPanelContent || stepLayout.showEmptyPanel);
  const showMobileResponsivePanel =
    (isMobile || isTablet) &&
    stepLayout.realtimePanel &&
    responsive.mobilePanelMode !== 'hidden' &&
    (hasPanelContent || stepLayout.showEmptyPanel);

  // --- Render Helpers ---

  const renderHeaderRightIndicator = () => {
    if (!showIndicator || isMobile || isVerticalIndicator || isTabIndicator) return null;

    // 进度条 (1:1 Screenshots 1~3)
    if (stepLayout.indicatorStyle === '进度条') {
      const pct = Math.round(((safeStepIdx + 1) / wizardSteps.length) * 100);
      return (
        <div className="w-full sm:w-[220px] shrink-0">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-gray-700 truncate">{currentStepObj.title}</span>
            <span className="text-gray-400 shrink-0 ml-2">
              步骤{safeStepIdx + 1}/{wizardSteps.length}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${pct}%`, backgroundColor: primary }}
            />
          </div>
        </div>
      );
    }

    // 数字 (1:1 Screenshots 4~7 with outer active halo)
    return (
      <div className="flex items-start shrink-0 overflow-x-auto max-w-full">
        {wizardSteps.map((s, idx) => {
          const isCompleted = safeStepIdx > idx;
          const isActive = safeStepIdx === idx;
          return (
            <React.Fragment key={s.id}>
              <button
                type="button"
                onClick={() => setStepIdx(idx)}
                className="flex flex-col items-center gap-1.5 group min-w-[60px] shrink-0"
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                  style={
                    isCompleted
                      ? { backgroundColor: '#10b981', color: '#ffffff' }
                      : isActive
                      ? {
                          backgroundColor: primary,
                          color: '#ffffff',
                          boxShadow: `0 0 0 4px ${primary}26`,
                        }
                      : { backgroundColor: '#f3f4f6', color: '#9ca3af' }
                  }
                >
                  {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : idx + 1}
                </div>
                <span
                  className="text-[11px] font-medium whitespace-nowrap"
                  style={
                    isCompleted
                      ? { color: '#10b981' }
                      : isActive
                      ? { color: primary }
                      : { color: '#9ca3af' }
                  }
                >
                  {s.title}
                </span>
              </button>
              {idx < wizardSteps.length - 1 && (
                <div
                  className="w-8 sm:w-12 h-[1.5px] mt-3.5 mx-0.5 rounded-full shrink-0 transition-colors"
                  style={{
                    backgroundColor: safeStepIdx > idx ? '#10b981' : '#e5e7eb',
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const renderMobileResponsiveIndicator = () => {
    if (!showIndicator || !isMobile) return null;

    if (responsive.mobileIndicatorMode === 'dropdown') {
      return (
        <div className="px-4 py-2.5 bg-gray-50/70 border-b border-gray-100">
          <select
            value={safeStepIdx}
            onChange={(e) => setStepIdx(Number(e.target.value))}
            className="w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-xs font-semibold text-gray-800"
          >
            {wizardSteps.map((s, idx) => (
              <option key={s.id} value={idx}>
                步骤 {idx + 1}/{wizardSteps.length}：{s.title}
              </option>
            ))}
          </select>
        </div>
      );
    }

    if (responsive.mobileIndicatorMode === 'scroll-tabs') {
      return (
        <div className="px-4 bg-white border-b border-gray-100 flex items-center gap-5 overflow-x-auto no-scrollbar">
          {wizardSteps.map((s, idx) => {
            const active = safeStepIdx === idx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIdx(idx)}
                className="py-3 text-xs font-semibold border-b-2 whitespace-nowrap shrink-0 transition-colors"
                style={{
                  borderBottomColor: active ? primary : 'transparent',
                  color: active ? primary : '#6b7280',
                }}
              >
                {idx + 1} {s.title}
              </button>
            );
          })}
        </div>
      );
    }

    // Default: 'progress-bar'
    const pct = Math.round(((safeStepIdx + 1) / wizardSteps.length) * 100);
    return (
      <div className="px-4 py-3 bg-gray-50/60 border-b border-gray-100 space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-gray-800">{currentStepObj.title}</span>
          <span className="text-gray-400">
            步骤{safeStepIdx + 1}/{wizardSteps.length}
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-gray-200/80 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: primary }}
          />
        </div>
      </div>
    );
  };

  // --- Result Matched Product List Renderer ---

  const renderMatchedProductItems = (inSidePanel: boolean) => {
    const items = inSidePanel
      ? matchedProducts.slice(0, config.stepWizard.recommendedCount)
      : visibleResultProducts;

    if (items.length === 0) {
      return (
        <div
          className={`bg-white border border-gray-200/80 text-center flex flex-col items-center justify-center ${
            inSidePanel ? 'py-7 px-3' : 'py-14 px-6'
          }`}
          style={{ borderRadius: `${safeRadius}px` }}
        >
          <div className="w-12 h-12 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center mb-3">
            <Search className="w-5 h-5" style={{ color: primary }} />
          </div>
          <div className="text-sm font-semibold text-gray-800">未找到匹配的产品</div>
          <p className="text-xs text-gray-400 mt-1">当前筛选条件过于严格，请修改筛选条件</p>
          <button
            type="button"
            onClick={() => handleResetAll()}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium border border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
          >
            <RotateCcw className="w-3.5 h-3.5" /> 重置筛选条件
          </button>
        </div>
      );
    }

    const style = inSidePanel ? stepLayout.resultCardStyle : activeResultCardStyle;

    // 紧凑列表
    if (style === '紧凑列表') {
      return (
        <div
          className="bg-white border border-gray-200 divide-y divide-gray-100 overflow-hidden"
          style={{ borderRadius: `${cardRadius}px` }}
        >
          {items.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setDetailProductId(p.id)}
              className="w-full px-3.5 py-2.5 hover:bg-gray-50 flex items-center justify-between gap-3 text-left transition-colors"
            >
              <div className="min-w-0">
                <div className="font-semibold text-xs text-gray-900 truncate">{p.model}</div>
                <div className="text-[11px] text-gray-400 truncate mt-0.5">
                  {p.brand} · {p.coilVoltage} · {p.ratedCurrent}A · {p.contactConfig}
                </div>
              </div>
              <span className="text-xs font-bold shrink-0" style={{ color: primary }}>
                ¥{p.price}
              </span>
            </button>
          ))}
        </div>
      );
    }

    // 产品卡片
    if (style === '产品卡片') {
      const cardCols = inSidePanel ? 1 : isMobile ? responsive.mobileCardColumns : isTablet ? 2 : 3;
      return (
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${cardCols}, minmax(0, 1fr))`,
            gap: `${Math.max(10, safeGap - 2)}px`,
          }}
        >
          {items.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setDetailProductId(p.id)}
              className={`group bg-white border border-gray-200 hover:border-blue-400 overflow-hidden text-left transition-all flex flex-col ${shadowCls}`}
              style={{ borderRadius: `${cardRadius}px` }}
            >
              <div className="h-28 w-full bg-[#f5f6f8] border-b border-gray-100 overflow-hidden">
                <ProductThumbnail product={p} compact />
              </div>
              <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-xs text-gray-900 truncate">{p.model}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 shrink-0">
                      {p.brand}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-500 mt-1 truncate">
                    {p.coilVoltage} · {p.ratedCurrent}A · {p.mountType}
                  </div>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-gray-100">
                  <span className="text-xs font-bold" style={{ color: primary }}>
                    ¥{p.price}
                  </span>
                  <span className="text-[10px] text-emerald-600">
                    {p.stock > 0 ? `库存 ${p.stock}` : '可订货'}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      );
    }

    // 对比视图
    if (style === '对比视图') {
      const compareSlice = items.slice(0, inSidePanel ? 2 : isMobile ? 2 : 4);
      const specRows: { label: string; render: (p: (typeof compareSlice)[0]) => string }[] = [
        { label: '品牌', render: (p) => p.brand },
        { label: '线圈电压', render: (p) => p.coilVoltage },
        { label: '额定电流', render: (p) => `${p.ratedCurrent}A` },
        { label: '触点配置', render: (p) => p.contactConfig },
        { label: '安装方式', render: (p) => p.mountType },
        { label: '参考价', render: (p) => `¥${p.price}` },
      ];
      return (
        <div
          className="bg-white border border-gray-200 overflow-x-auto"
          style={{ borderRadius: `${cardRadius}px` }}
        >
          <table className="w-full text-xs border-collapse min-w-[300px]">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="py-2 px-3 text-left text-[11px] text-gray-500 font-medium w-20">
                  参数项
                </th>
                {compareSlice.map((p) => (
                  <th key={p.id} className="py-2 px-3 text-left">
                    <button
                      type="button"
                      onClick={() => setDetailProductId(p.id)}
                      className="font-bold hover:underline"
                      style={{ color: primary }}
                    >
                      {p.model}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {specRows.map((row) => (
                <tr key={row.label}>
                  <td className="py-2 px-3 text-[11px] text-gray-500 bg-gray-50/40">{row.label}</td>
                  {compareSlice.map((p) => (
                    <td
                      key={p.id}
                      className={`py-2 px-3 text-[11px] ${
                        row.label === '参考价' ? 'font-bold text-gray-900' : 'text-gray-700'
                      }`}
                    >
                      {row.render(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    // 详情横版 (default)
    return (
      <div className="flex flex-col" style={{ gap: `${Math.max(8, safeGap - 4)}px` }}>
        {items.map((p) => (
          <div
            key={p.id}
            onClick={() => setDetailProductId(p.id)}
            className={`group cursor-pointer bg-white border border-gray-200 hover:border-blue-400 p-3 flex items-center gap-3.5 transition-all ${shadowCls}`}
            style={{ borderRadius: `${cardRadius}px` }}
          >
            <div className="w-14 h-14 rounded-lg bg-[#f5f6f8] border border-gray-100 overflow-hidden shrink-0">
              <ProductThumbnail product={p} compact />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm text-gray-900">{p.model}</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                  {p.brand}
                </span>
                <span className="text-[11px] text-gray-400 hidden sm:inline">{p.seriesName}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {[`线圈 ${p.coilVoltage}`, `额定 ${p.ratedCurrent}A`, p.contactConfig, p.mountType].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="text-[11px] px-2 py-0.5 rounded bg-gray-100 text-gray-600"
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm font-bold" style={{ color: primary }}>
                ¥{p.price}
              </div>
              <div className="text-[11px] text-gray-400 mt-0.5">
                {p.stock > 0 ? `有货(${p.stock})` : '需订货'}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // --- Form Step Renderers ---

  const renderIndustryStep = (stepDef: (typeof wizardSteps)[number]) => {
    const cols = getResponsiveCols(stepDef.columns, true);
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-medium text-gray-700">
            应用场景 <span className="text-red-500">*</span>
          </label>
          {industryId !== 'all' && (
            <button
              type="button"
              onClick={() => setIndustryId('all')}
              className="text-[11px] text-gray-400 hover:text-gray-700 underline"
            >
              清除选择（不限行业）
            </button>
          )}
        </div>

        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: `${safeGap}px`,
          }}
        >
          {config.industries
            .filter((i) => i.enabled)
            .map((ind) => {
              const active = industryId === ind.id;
              const emoji = INDUSTRY_EMOJI[ind.id] ?? '⚙️';
              return (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => setIndustryId(active ? 'all' : ind.id)}
                  className="relative p-3.5 sm:p-4 border text-left transition-all flex flex-col justify-between min-h-[88px]"
                  style={{
                    borderRadius: `${cardRadius}px`,
                    borderWidth: active ? '1.5px' : '1px',
                    borderColor: active ? primary : '#e5e7eb',
                    backgroundColor: active ? `${primary}0d` : '#ffffff',
                  }}
                >
                  {active && (
                    <span
                      className="absolute top-3 right-3 w-5 h-5 rounded-full flex items-center justify-center text-white shadow-2xs"
                      style={{ backgroundColor: primary }}
                    >
                      <Check className="w-3 h-3 stroke-[2.8]" />
                    </span>
                  )}
                  <div className="text-lg leading-none mb-2">{emoji}</div>
                  <div>
                    <div
                      className="font-semibold text-[13px] leading-snug"
                      style={{ color: active ? primary : '#111827' }}
                    >
                      {ind.name}
                    </div>
                    <div className="text-[11px] text-gray-400 mt-1 line-clamp-1">{ind.subtitle}</div>
                  </div>
                </button>
              );
            })}
        </div>

        <div
          className="px-4 py-3 bg-[#fffbeb] border border-[#fde68a] flex items-center gap-2 text-xs text-[#92400e]"
          style={{ borderRadius: `${cardRadius}px` }}
        >
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            行业场景决定继电器的推荐封装、防护等级与认证类型。例如汽车电子需 AEC-Q200 认证，医疗设备需
            IEC 60601 合规，轨道交通需 EN 50155 标准。
          </span>
        </div>
      </div>
    );
  };

  const renderParamsStep = (stepDef: (typeof wizardSteps)[number]) => {
    const cols = getResponsiveCols(stepDef.columns, false);
    return (
      <div className="space-y-5">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gap: `${safeGap}px`,
          }}
        >
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              控制电压 <span className="text-gray-400">(V)</span>{' '}
              <span className="text-red-500">*</span>
            </label>
            <select
              value={controlVoltageInput}
              onChange={(e) => setControlVoltageInput(e.target.value)}
              className="w-full h-11 px-3.5 text-sm text-gray-800 bg-white border border-gray-200 focus:border-blue-400 rounded-lg outline-none transition-colors"
            >
              <option value="">请选择控制电压（不限）</option>
              <option value="5VDC">5VDC</option>
              <option value="12VDC">12VDC</option>
              <option value="24VDC">24VDC</option>
              <option value="220VAC">220VAC</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              负载电流 <span className="text-gray-400">(A)</span>{' '}
              <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="number"
                min={0}
                max={60}
                step={0.5}
                value={loadCurrentInput}
                onChange={(e) => setLoadCurrentInput(e.target.value)}
                placeholder="例如：8"
                className="w-full h-11 pl-3.5 pr-10 text-sm text-gray-800 placeholder-gray-400 bg-white border border-gray-200 focus:border-blue-400 rounded-lg outline-none transition-colors"
              />
              <span className="absolute right-3.5 text-xs text-gray-400 pointer-events-none">A</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              负载性质 <span className="text-red-500">*</span>
            </label>
            <select
              value={loadType}
              onChange={(e) =>
                setLoadType(e.target.value as 'resistive' | 'inductive' | 'capacitive')
              }
              className="w-full h-11 px-3.5 text-sm text-gray-800 bg-white border border-gray-200 focus:border-blue-400 rounded-lg outline-none transition-colors"
            >
              <option value="resistive">阻性负载（电阻、加热管、灯泡）</option>
              <option value="inductive">感性负载（电机、变压器、电磁阀）</option>
              <option value="capacitive">容性负载（开关电源、LED驱动）</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              环境温度 <span className="text-gray-400">(°C)</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="number"
                value={ambientTempInput}
                onChange={(e) => setAmbientTempInput(e.target.value)}
                placeholder="例如：85（可选）"
                className="w-full h-11 pl-3.5 pr-10 text-sm text-gray-800 placeholder-gray-400 bg-white border border-gray-200 focus:border-blue-400 rounded-lg outline-none transition-colors"
              />
              <span className="absolute right-3.5 text-xs text-gray-400 pointer-events-none">°C</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              开关频率 <span className="text-gray-400">(次/h)</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="number"
                value={switchFreqInput}
                onChange={(e) => setSwitchFreqInput(e.target.value)}
                placeholder="例如：3600（可选）"
                className="w-full h-11 pl-3.5 pr-12 text-sm text-gray-800 placeholder-gray-400 bg-white border border-gray-200 focus:border-blue-400 rounded-lg outline-none transition-colors"
              />
              <span className="absolute right-3.5 text-xs text-gray-400 pointer-events-none">
                次/h
              </span>
            </div>
          </div>
        </div>

        <div
          className="px-4 py-3 bg-[#fffbeb] border border-[#fde68a] flex items-center gap-2 text-xs text-[#92400e]"
          style={{ borderRadius: `${cardRadius}px` }}
        >
          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            感性负载（电机、变压器）涌流可达额定值 6-10 倍，系统按 ×
            {config.stepWizard.safetyMargins.inductive} 安全余量推算；阻性负载按 ×
            {config.stepWizard.safetyMargins.resistive} 计算
            {requiredCurrent > 0 ? `（当前建议额定电流 ≥ ${requiredCurrent}A）` : ''}。
          </span>
        </div>
      </div>
    );
  };

  const renderRequirementsStep = (stepDef: (typeof wizardSteps)[number]) => {
    const brandCols = getResponsiveCols(Math.min(3, Math.max(stepDef.columns, 2)) as 1 | 2 | 3, true);
    return (
      <div className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">
            所需安全认证（多选）
          </label>
          <div className="flex flex-wrap gap-2">
            {ALL_CERTIFICATIONS.map((c) => {
              const active = selectedCerts.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() =>
                    setSelectedCerts((prev) =>
                      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
                    )
                  }
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-all min-h-[38px]"
                  style={
                    active
                      ? { backgroundColor: primary, color: '#ffffff', borderColor: primary }
                      : { backgroundColor: '#ffffff', color: '#374151', borderColor: '#e5e7eb' }
                  }
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> {c}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">品牌偏好</label>
          <div
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${brandCols}, minmax(0, 1fr))`,
              gap: `${safeGap}px`,
            }}
          >
            {[
              { id: 'all', label: '不限品牌', sub: '全部国际与国产品牌' },
              { id: 'international', label: '国际品牌', sub: 'Omron / Panasonic / TE' },
              { id: 'domestic', label: '国产品牌', sub: 'Hongfa / Songle 高性价比' },
            ].map((b) => {
              const active = brandPref === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBrandPref(b.id as 'all' | 'international' | 'domestic')}
                  className="relative p-3.5 border text-left transition-all"
                  style={{
                    borderRadius: `${cardRadius}px`,
                    borderWidth: active ? '1.5px' : '1px',
                    borderColor: active ? primary : '#e5e7eb',
                    backgroundColor: active ? `${primary}0d` : '#ffffff',
                  }}
                >
                  {active && (
                    <span
                      className="absolute top-3 right-3 w-4 h-4 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: primary }}
                    >
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  <div
                    className="text-xs font-semibold"
                    style={{ color: active ? primary : '#111827' }}
                  >
                    {b.label}
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">{b.sub}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderCustomStep = (stepDef: (typeof wizardSteps)[number]) => (
    <div className="space-y-3">
      <label className="block text-xs font-medium text-gray-700">
        {stepDef.title} — 补充选型说明
      </label>
      <input
        type="text"
        value={customNotes[stepDef.id] ?? ''}
        onChange={(e) => setCustomNotes((prev) => ({ ...prev, [stepDef.id]: e.target.value }))}
        placeholder="请输入您的补充工况要求（可选）"
        className="w-full h-11 px-3.5 text-sm border border-gray-200 rounded-lg outline-none focus:border-blue-400"
      />
    </div>
  );

  const renderStepContentByDef = (stepDef: (typeof wizardSteps)[number], regIdx: number) => {
    if (stepDef.id === 'step-industry' || regIdx === 0) return renderIndustryStep(stepDef);
    if (stepDef.id === 'step-params' || regIdx === 1) return renderParamsStep(stepDef);
    if (stepDef.id === 'step-requirements' || regIdx === 2) return renderRequirementsStep(stepDef);
    return renderCustomStep(stepDef);
  };

  // --- Dedicated Result Step Summary Card (1:1 Screenshots 3, 7, 9) ---

  const renderResultSummaryGroups = () => {
    const firstStep = regularSteps[0];
    const otherSteps = regularSteps.slice(1);

    const getStepSummaryRows = (stepDef: (typeof wizardSteps)[number], regIdx: number) => {
      if (stepDef.id === 'step-industry' || regIdx === 0) {
        return [
          { label: '适用行业', value: industryLabel },
          {
            label: '应用特点',
            value: selectedIndustryObj?.subtitle ?? '匹配全系列在售继电器型号',
          },
        ];
      }
      if (stepDef.id === 'step-params' || regIdx === 1) {
        return [
          { label: '控制电压', value: normalizedVoltage || '不限' },
          {
            label: '负载电流',
            value:
              loadCurrent > 0
                ? `${loadCurrent}A（建议额定电流 ≥ ${requiredCurrent}A）`
                : '不限',
          },
          { label: '负载性质', value: loadTypeLabel },
          ...(ambientTempInput.trim()
            ? [{ label: '环境温度', value: `${ambientTempInput.trim()}°C` }]
            : []),
          ...(switchFreqInput.trim()
            ? [{ label: '开关频率', value: `${switchFreqInput.trim()} 次/h` }]
            : []),
        ];
      }
      if (stepDef.id === 'step-requirements' || regIdx === 2) {
        return [
          {
            label: '安全认证',
            value: selectedCerts.length > 0 ? selectedCerts.join(' / ') : '不限',
          },
          { label: '品牌偏好', value: brandPrefLabel },
        ];
      }
      return [{ label: '补充说明', value: customNotes[stepDef.id]?.trim() || '未填写' }];
    };

    return (
      <div className="space-y-4">
        {/* Group 1: Highlighted Primary Border + Solid Primary Header (1:1 Screenshots 3, 7, 9) */}
        {firstStep && (
          <div
            className="overflow-hidden bg-white"
            style={{
              borderRadius: `${cardRadius}px`,
              border: `1.5px solid ${primary}`,
            }}
          >
            <div
              className="px-4 py-2.5 text-xs font-semibold text-white"
              style={{ backgroundColor: primary }}
            >
              {firstStep.title}
            </div>
            <div className="p-4 space-y-3">
              {industryId !== 'all' && selectedIndustryObj && (
                <div className="flex items-center gap-3 pb-2.5 border-b border-gray-100">
                  <div className="w-11 h-11 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-2xl shrink-0">
                    {INDUSTRY_EMOJI[selectedIndustryObj.id] ?? '⚙️'}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-gray-900">
                      {selectedIndustryObj.name}
                    </div>
                    <div className="text-xs text-gray-400 mt-0.5 truncate">
                      {selectedIndustryObj.subtitle}
                    </div>
                  </div>
                </div>
              )}
              <div className="space-y-2">
                {getStepSummaryRows(firstStep, 0).map((row) => (
                  <div
                    key={row.label}
                    className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs"
                  >
                    <span className="text-gray-500">{row.label}</span>
                    <span className="font-medium text-gray-900 text-right">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Subsequent Groups: Soft Gray Header + White Key-Value Rows */}
        {otherSteps.map((st, idx) => (
          <div
            key={st.id}
            className="overflow-hidden border border-gray-200/80 bg-white"
            style={{ borderRadius: `${cardRadius}px` }}
          >
            <div className="px-4 py-2.5 bg-gray-50/90 border-b border-gray-100 text-xs font-medium text-gray-600">
              {st.title}
            </div>
            <div className="p-4 space-y-2.5">
              {getStepSummaryRows(st, idx + 1).map((row) => (
                <div
                  key={row.label}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-xs"
                >
                  <span className="text-gray-500">{row.label}</span>
                  <span className="font-medium text-gray-900 text-right">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  };

  // --- Floating / Drawer Criteria Panel Content ---

  const renderCriteriaPanelInner = (inDrawer = false) => (
    <>
      <div className="p-4 space-y-3 border-b border-gray-100">
        {selectedCriteriaItems.length === 0 ? (
          <div className="py-6 text-center text-xs text-gray-400 space-y-1.5">
            <Inbox className="w-6 h-6 mx-auto text-gray-300" />
            <div>暂无条件</div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {selectedCriteriaItems.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="text-[11px] text-gray-500">{item.label}</div>
                <div>
                  <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-[#fffbeb] border border-[#fde68a] text-[#b45309]">
                    {item.value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {(!inDrawer || matchedProducts.length > 0) && (
        <div className="p-4 space-y-3 bg-gray-50/40">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-700">
              实时匹配（{matchedProducts.length} 款）
            </span>
          </div>
          {renderMatchedProductItems(true)}
        </div>
      )}
    </>
  );

  // --- Main Container Classes ---

  const mainCardClasses = (() => {
    if (isMinimal) return 'bg-white border border-gray-100 shadow-none';
    if (isEmbedded) return `bg-slate-50/30 border border-gray-200 ${shadowCls}`;
    if (isFullscreen) return `bg-white border border-gray-200/80 ${shadowCls}`;
    return `bg-white border border-gray-200/90 ${shadowCls}`;
  })();

  const compactBanner = isMobile && responsive.mobileCompactBanner;

  return (
    <div className="space-y-4">
      {/* Top Clean Back Link (hidden in step-only mode and fullscreen banner mode) */}
      {!isStepOnlyMode && !isFullscreen && (
        <div>
          <button
            type="button"
            onClick={() => setActiveMainView('catalog')}
            className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回产品列表</span>
          </button>
        </div>
      )}

      {/* Mobile / Tablet Top-Collapse Criteria Panel */}
      {showMobileResponsivePanel && responsive.mobilePanelMode === 'top-collapse' && (
        <div
          className="bg-white border border-gray-200 overflow-hidden shadow-xs"
          style={{ borderRadius: `${safeRadius}px` }}
        >
          <button
            type="button"
            onClick={() => setMobileTopPanelOpen((v) => !v)}
            className="w-full px-4 py-3 text-white flex items-center justify-between text-xs font-semibold"
            style={{ backgroundColor: primary }}
          >
            <span>
              选型条件（已选 {selectedCriteriaItems.length} 项 · 匹配 {matchedProducts.length} 款）
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${mobileTopPanelOpen ? 'rotate-180' : ''}`}
            />
          </button>
          {mobileTopPanelOpen && renderCriteriaPanelInner(true)}
        </div>
      )}

      {/* Main Split Row: Left Primary Card + Optional Detached Right Floating Card (Desktop) */}
      <div className="flex flex-col lg:flex-row items-start gap-5">
        <div className="flex-1 min-w-0 w-full space-y-5">
          {/* Main Wizard Card */}
          <div
            className={`w-full overflow-hidden transition-all ${mainCardClasses}`}
            style={{ borderRadius: `${safeRadius}px` }}
          >
            {/* Fullscreen Mode Brand Banner (1:1 Screenshots 8 & 9) */}
            {isFullscreen && (
              <div
                className={`text-white flex items-center justify-between gap-3 ${
                  compactBanner ? 'px-4 py-4' : 'px-6 sm:px-8 py-6 sm:py-7'
                }`}
                style={{ backgroundColor: primary }}
              >
                <div className="min-w-0">
                  <h1
                    className={`font-bold tracking-tight truncate ${
                      compactBanner ? 'text-lg' : 'text-2xl sm:text-[26px]'
                    }`}
                  >
                    {config.copy.systemTitle}
                  </h1>
                  <p
                    className={`text-white/85 mt-1 truncate ${
                      compactBanner ? 'text-xs' : 'text-sm'
                    }`}
                  >
                    {config.copy.systemSubtitle}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {!isStepOnlyMode && !compactBanner && (
                    <button
                      type="button"
                      onClick={() => setActiveMainView('catalog')}
                      className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-white/40 hover:bg-white/15 text-xs text-white/95 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> 返回列表
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleResetAll()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md border border-white/65 hover:bg-white/15 text-xs font-medium text-white transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>重新选型</span>
                  </button>
                </div>
              </div>
            )}

            {/* Step Title Header Row */}
            <div
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b ${
                isEmbedded
                  ? 'bg-slate-50/90 border-gray-200 px-5 sm:px-6 py-4'
                  : 'bg-white border-gray-100 px-5 sm:px-7 py-5'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                {!isFullscreen && (
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-white shrink-0 mt-0.5"
                    style={{ backgroundColor: primary }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                )}
                <div className="min-w-0">
                  <h2 className="text-[15px] sm:text-base font-bold text-gray-900 leading-snug">
                    {stepLayout.singlePage
                      ? '继电器智能选型（单页全部条件）'
                      : `步骤${safeStepIdx + 1}：${currentStepObj.title}`}
                  </h2>
                  {(!isResultStep || stepLayout.singlePage) && (
                    <p className="text-xs text-gray-400 mt-1">
                      {stepLayout.singlePage
                        ? '同页填写所有选型条件，下方实时汇总并匹配推荐继电器型号'
                        : currentStepObj.description || `第 ${safeStepIdx + 1} 步，共 ${wizardSteps.length} 步`}
                    </p>
                  )}
                </div>
              </div>

              {renderHeaderRightIndicator()}
            </div>

            {/* Mobile Responsive Step Indicator */}
            {renderMobileResponsiveIndicator()}

            {/* Desktop / Tablet Horizontal Tab Indicator Strip (1:1 Screenshots 8 & 9) */}
            {isTabIndicator && (
              <div className="px-5 sm:px-7 bg-white border-b border-gray-100 flex items-center gap-6 overflow-x-auto">
                {wizardSteps.map((s, idx) => {
                  const active = safeStepIdx === idx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStepIdx(idx)}
                      className="py-3.5 text-xs sm:text-[13px] font-medium border-b-2 transition-colors whitespace-nowrap shrink-0"
                      style={{
                        borderBottomColor: active ? primary : 'transparent',
                        color: active ? primary : '#4b5563',
                        fontWeight: active ? 600 : 500,
                      }}
                    >
                      {idx + 1} {s.title}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Main Wizard Body (with optional left Vertical Step Rail) */}
            <div className={isVerticalIndicator ? 'flex flex-col md:flex-row' : 'block'}>
              {isVerticalIndicator && (
                <aside className="w-full md:w-52 shrink-0 border-b md:border-b-0 md:border-r border-gray-100 bg-gray-50/50 p-4 space-y-2">
                  {wizardSteps.map((s, idx) => {
                    const isCompleted = safeStepIdx > idx;
                    const isActive = safeStepIdx === idx;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setStepIdx(idx)}
                        className={`w-full flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all ${
                          isActive ? 'bg-white shadow-2xs' : 'border-transparent hover:bg-white/70'
                        }`}
                        style={isActive ? { borderColor: primary } : undefined}
                      >
                        <span
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0"
                          style={
                            isCompleted
                              ? { backgroundColor: '#10b981', color: '#ffffff' }
                              : isActive
                              ? { backgroundColor: primary, color: '#ffffff' }
                              : { backgroundColor: '#e5e7eb', color: '#6b7280' }
                          }
                        >
                          {isCompleted ? <Check className="w-3 h-3 stroke-[2.5]" /> : idx + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-gray-900 truncate">
                            {s.title}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </aside>
              )}

              <div className="flex-1 min-w-0 p-5 sm:p-7">
                {stepLayout.singlePage ? (
                  <div className="space-y-8">
                    {regularSteps.map((st, rIdx) => (
                      <div
                        key={st.id}
                        className={rIdx > 0 ? 'border-t border-gray-100 pt-6 space-y-3' : 'space-y-3'}
                      >
                        <div className="text-sm font-bold text-gray-900">
                          {rIdx + 1}. {st.title}
                        </div>
                        {renderStepContentByDef(st, rIdx)}
                      </div>
                    ))}
                    <div className="border-t border-gray-100 pt-6 space-y-3">
                      <div className="text-sm font-bold text-gray-900">选型条件汇总</div>
                      {renderResultSummaryGroups()}
                    </div>
                  </div>
                ) : isResultStep ? (
                  renderResultSummaryGroups()
                ) : (
                  renderStepContentByDef(
                    currentStepObj,
                    regularSteps.findIndex((s) => s.id === currentStepObj.id)
                  )
                )}
              </div>
            </div>

            {/* Bottom Action Footer (Responsive Sticky on Mobile when enabled) */}
            <div
              className={`border-t border-gray-100 px-5 sm:px-7 py-4 flex items-center justify-between gap-3 ${
                isMobile && responsive.mobileStickyFooter
                  ? 'sticky bottom-0 z-20 bg-white/95 backdrop-blur-sm shadow-[0_-4px_16px_rgba(0,0,0,0.06)]'
                  : 'bg-white'
              }`}
            >
              {isResultStep || stepLayout.singlePage ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (stepLayout.singlePage) {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      } else {
                        setStepIdx(Math.max(0, safeStepIdx - 1));
                      }
                    }}
                    className="min-h-[40px] px-5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    修改参数
                  </button>

                  <div className="flex items-center gap-2.5">
                    {!isStepOnlyMode && (
                      <button
                        type="button"
                        onClick={handleApplyToCatalog}
                        className="hidden sm:inline-flex items-center gap-1 min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium border border-gray-200 text-gray-600 hover:bg-gray-50"
                      >
                        前往产品列表筛选
                      </button>
                    )}

                    {showExportButton && (
                      <div className="relative" ref={exportMenuRef}>
                        <button
                          type="button"
                          onClick={handleExportPrimaryClick}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white shadow-xs hover:opacity-95 transition-opacity"
                          style={{ backgroundColor: primary }}
                        >
                          <Download className="w-4 h-4" />
                          <span>导出报告</span>
                          {enabledExportActions.length > 1 && (
                            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                          )}
                        </button>

                        {exportMenuOpen && enabledExportActions.length > 1 && (
                          <div className="absolute right-0 bottom-full mb-2 w-44 rounded-xl bg-white border border-gray-200 shadow-lg py-1.5 z-30">
                            {enabledExportActions.map((act) => {
                              const Icon = act.icon;
                              return (
                                <button
                                  key={act.id}
                                  type="button"
                                  onClick={act.onClick}
                                  className="w-full px-3.5 py-2 text-left text-xs text-gray-700 hover:bg-gray-50 flex items-center gap-2 transition-colors"
                                >
                                  <Icon className="w-3.5 h-3.5 text-gray-400" />
                                  <span>{act.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    disabled={safeStepIdx === 0 && isStepOnlyMode}
                    onClick={() => {
                      if (safeStepIdx > 0) {
                        setStepIdx(safeStepIdx - 1);
                      } else if (!isStepOnlyMode) {
                        setActiveMainView('catalog');
                      }
                    }}
                    className="min-h-[40px] inline-flex items-center gap-1 px-5 py-2 rounded-lg text-xs sm:text-sm font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>上一步</span>
                  </button>

                  <div className="flex items-center gap-2.5">
                    {(config.stepWizard.allowSkip || currentStepObj.allowSkip) &&
                      safeStepIdx < wizardSteps.length - 1 && (
                        <button
                          type="button"
                          onClick={() => setStepIdx(wizardSteps.length - 1)}
                          className="px-3 py-2 text-xs text-gray-400 hover:text-gray-700"
                        >
                          跳过
                        </button>
                      )}
                    <button
                      type="button"
                      onClick={() => setStepIdx(Math.min(wizardSteps.length - 1, safeStepIdx + 1))}
                      className="min-h-[40px] inline-flex items-center gap-1 px-6 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white shadow-xs hover:opacity-95 transition-opacity"
                      style={{ backgroundColor: primary }}
                    >
                      <span>
                        {safeStepIdx === wizardSteps.length - 2 ? '完成选型' : '下一步'}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Below-Card Matched Products Section on Result Step (1:1 Screenshot 3) */}
          {(isResultStep || stepLayout.singlePage) && stepLayout.showResultProductList && (
            <div className="space-y-3.5">
              {/* Product List Toolbar (Count + Sort + PageSize + 4 View Switchers) */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-gray-700">
                  找到{' '}
                  <strong className="font-bold" style={{ color: primary }}>
                    {matchedProducts.length}
                  </strong>{' '}
                  个符合条件的产品
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={resultSort}
                    onChange={(e) =>
                      setResultSort(
                        e.target.value as 'default' | 'price-asc' | 'price-desc' | 'current-desc'
                      )
                    }
                    className="h-8 px-2.5 rounded-lg border border-gray-200 bg-white text-xs text-gray-700 outline-none"
                  >
                    <option value="default">默认排序</option>
                    <option value="price-asc">价格从低到高</option>
                    <option value="price-desc">价格从高到低</option>
                    <option value="current-desc">额定电流从高到低</option>
                  </select>

                  <select
                    value={resultPageSize}
                    onChange={(e) => setResultPageSize(Number(e.target.value))}
                    className="h-8 px-2.5 rounded-lg border border-gray-200 bg-white text-xs text-gray-700 outline-none"
                  >
                    <option value={6}>每页6个</option>
                    <option value={9}>每页9个</option>
                    <option value={12}>每页12个</option>
                  </select>

                  <div className="hidden sm:flex items-center gap-1 p-0.5 rounded-lg bg-gray-100 border border-gray-200">
                    {([
                      ['产品卡片', LayoutGrid],
                      ['详情横版', Rows3],
                      ['紧凑列表', List],
                      ['对比视图', Table2],
                    ] as [StepResultCardStyle, React.FC<{ className?: string }>][]).map(
                      ([mode, Icon]) => {
                        const active = activeResultCardStyle === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            title={mode}
                            onClick={() => setLocalResultCardStyle(mode)}
                            className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                              active ? 'bg-white shadow-2xs' : 'text-gray-400 hover:text-gray-700'
                            }`}
                            style={active ? { color: primary } : undefined}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>
              </div>

              {renderMatchedProductItems(false)}
            </div>
          )}
        </div>

        {/* Desktop Detached Floating Right Card (1:1 Screenshots 1~3) */}
        {showDesktopFloatingPanel && (
          <aside
            className={`w-[280px] xl:w-[300px] shrink-0 bg-white border border-gray-200/90 overflow-hidden sticky top-6 ${shadowCls}`}
            style={{ borderRadius: `${safeRadius}px` }}
          >
            <div
              className="px-4 py-3 text-white flex items-center justify-between"
              style={{ backgroundColor: primary }}
            >
              <span className="text-sm font-bold">选型条件</span>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/20 text-white font-medium">
                {matchedProducts.length} 款
              </span>
            </div>
            {renderCriteriaPanelInner(false)}
          </aside>
        )}
      </div>

      {/* Mobile / Tablet Bottom-Drawer Trigger Bar + Slide-up Sheet */}
      {showMobileResponsivePanel && responsive.mobilePanelMode === 'bottom-drawer' && (
        <>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="w-full px-4 py-3 rounded-xl text-white flex items-center justify-between text-xs font-semibold shadow-md"
            style={{ backgroundColor: primary }}
          >
            <span className="inline-flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>
                选型条件（已选 {selectedCriteriaItems.length} 项 · 匹配 {matchedProducts.length} 款）
              </span>
            </span>
            <span className="underline">展开查看</span>
          </button>

          {mobileDrawerOpen && (
            <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40 backdrop-blur-[1px]">
              <div
                className="flex-1"
                onClick={() => setMobileDrawerOpen(false)}
              />
              <div className="bg-white rounded-t-2xl max-h-[78vh] flex flex-col overflow-hidden shadow-2xl">
                <div
                  className="px-4 py-3.5 text-white flex items-center justify-between shrink-0"
                  style={{ backgroundColor: primary }}
                >
                  <span className="text-sm font-bold">
                    选型条件（匹配 {matchedProducts.length} 款）
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="p-1 rounded-full hover:bg-white/20"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="overflow-y-auto flex-1">{renderCriteriaPanelInner(true)}</div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
