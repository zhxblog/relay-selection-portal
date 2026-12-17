import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { SystemConfig, ToastMessage } from '../types';
import { DEFAULT_SYSTEM_CONFIG } from '../config/defaultSystemConfig';

const STORAGE_KEY = 'relay_selection_system_config_v1';

interface SystemConfigContextValue {
  config: SystemConfig;
  setConfig: React.Dispatch<React.SetStateAction<SystemConfig>>;
  saveConfig: (nextConfig?: SystemConfig) => void;
  resetConfig: () => void;
  exportConfigJson: () => void;
  importConfigJson: (jsonText: string) => boolean;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
}

const SystemConfigContext = createContext<SystemConfigContextValue | null>(null);

function loadStoredConfig(): SystemConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SYSTEM_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SystemConfig>;
    return {
      ...DEFAULT_SYSTEM_CONFIG,
      ...parsed,
      copy: { ...DEFAULT_SYSTEM_CONFIG.copy, ...(parsed.copy || {}) },
      layout: {
        ...DEFAULT_SYSTEM_CONFIG.layout,
        ...(parsed.layout || {}),
        detailModal: {
          ...DEFAULT_SYSTEM_CONFIG.layout.detailModal,
          ...(parsed.layout?.detailModal || {}),
        },
      },
      style: { ...DEFAULT_SYSTEM_CONFIG.style, ...(parsed.style || {}) },
      dataConfig: { ...DEFAULT_SYSTEM_CONFIG.dataConfig, ...(parsed.dataConfig || {}) },
      language: { ...DEFAULT_SYSTEM_CONFIG.language, ...(parsed.language || {}) },
      stepWizard: (() => {
        const rawSteps = parsed.stepWizard?.steps;
        const normalizedSteps =
          Array.isArray(rawSteps) && rawSteps.length > 0
            ? (() => {
                const mapped = rawSteps.map((st, idx) => {
                  const defMatch = DEFAULT_SYSTEM_CONFIG.stepWizard.steps.find(
                    (d) => d.id === st.id
                  );
                  return {
                    ...defMatch,
                    ...st,
                    columns: st.columns ?? defMatch?.columns ?? (idx === 0 ? 3 : 2),
                    allowSkip: st.allowSkip ?? defMatch?.allowSkip ?? false,
                    isResult: st.isResult ?? defMatch?.isResult ?? false,
                  };
                });
                const hasResult = mapped.some((s) => s.isResult);
                if (!hasResult) {
                  const defRes = DEFAULT_SYSTEM_CONFIG.stepWizard.steps.find((d) => d.isResult);
                  if (defRes) {
                    mapped.push({
                      ...defRes,
                      columns: defRes.columns ?? 1,
                      allowSkip: defRes.allowSkip ?? false,
                      isResult: true,
                    });
                  }
                }
                return mapped;
              })()
            : DEFAULT_SYSTEM_CONFIG.stepWizard.steps;

        const rawLayout = parsed.stepWizard?.layout;
        const shouldAdoptV2417Style =
          parsed.version !== DEFAULT_SYSTEM_CONFIG.version &&
          rawLayout?.stepStyle === '标准模式' &&
          rawLayout?.indicatorStyle === '数字' &&
          !rawLayout?.realtimePanel &&
          rawLayout?.responsive === undefined;

        return {
          ...DEFAULT_SYSTEM_CONFIG.stepWizard,
          ...(parsed.stepWizard || {}),
          steps: normalizedSteps,
          mode:
            parsed.stepWizard?.mode ??
            (parsed.stepWizard?.enabled === false ? 'smart' : DEFAULT_SYSTEM_CONFIG.stepWizard.mode),
          exportReport: {
            ...DEFAULT_SYSTEM_CONFIG.stepWizard.exportReport,
            ...(parsed.stepWizard?.exportReport || {}),
          },
          layout: {
            ...DEFAULT_SYSTEM_CONFIG.stepWizard.layout,
            ...(rawLayout || {}),
            ...(shouldAdoptV2417Style
              ? {
                  stepStyle: DEFAULT_SYSTEM_CONFIG.stepWizard.layout.stepStyle,
                  indicatorStyle: DEFAULT_SYSTEM_CONFIG.stepWizard.layout.indicatorStyle,
                }
              : {}),
            responsive: {
              ...DEFAULT_SYSTEM_CONFIG.stepWizard.layout.responsive,
              ...(rawLayout?.responsive || {}),
            },
          },
        };
      })(),
      deepConfig: {
        ...DEFAULT_SYSTEM_CONFIG.deepConfig,
        ...(parsed.deepConfig || {}),
        categoryDisplay: {
          ...DEFAULT_SYSTEM_CONFIG.deepConfig.categoryDisplay,
          ...(parsed.deepConfig?.categoryDisplay || {}),
        },
        filterCascade: {
          ...DEFAULT_SYSTEM_CONFIG.deepConfig.filterCascade,
          ...(parsed.deepConfig?.filterCascade || {}),
        },
      },
      businessParams: {
        ...DEFAULT_SYSTEM_CONFIG.businessParams,
        ...(parsed.businessParams || {}),
      },
      featureFlags: { ...DEFAULT_SYSTEM_CONFIG.featureFlags, ...(parsed.featureFlags || {}) },
      touchpointConfigs: {
        compare: {
          ...DEFAULT_SYSTEM_CONFIG.touchpointConfigs.compare,
          ...(parsed.touchpointConfigs?.compare || {}),
        },
        smartSearch: {
          ...DEFAULT_SYSTEM_CONFIG.touchpointConfigs.smartSearch,
          ...(parsed.touchpointConfigs?.smartSearch || {}),
          displayFields: {
            ...DEFAULT_SYSTEM_CONFIG.touchpointConfigs.smartSearch.displayFields,
            ...(parsed.touchpointConfigs?.smartSearch?.displayFields || {}),
          },
        },
      },
      customerService: {
        ...DEFAULT_SYSTEM_CONFIG.customerService,
        ...(parsed.customerService || {}),
      },
    };
  } catch {
    return DEFAULT_SYSTEM_CONFIG;
  }
}

export const SystemConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<SystemConfig>(loadStoredConfig);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Apply dynamic CSS custom properties from config.style
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--brand-primary', config.style.primaryColor);
    root.style.setProperty('--hero-grad-start', config.style.heroGradient[0]);
    root.style.setProperty('--hero-grad-mid', config.style.heroGradient[1]);
    root.style.setProperty('--hero-grad-end', config.style.heroGradient[2]);
    root.style.setProperty('--series-grad-start', config.style.seriesGradient[0]);
    root.style.setProperty('--series-grad-mid', config.style.seriesGradient[1]);
    root.style.setProperty('--series-grad-end', config.style.seriesGradient[2]);
    root.style.setProperty('--series-border', config.style.seriesBorderColor);
    root.style.setProperty('--industry-grad-start', config.style.industryGradient[0]);
    root.style.setProperty('--industry-grad-mid', config.style.industryGradient[1]);
    root.style.setProperty('--industry-grad-end', config.style.industryGradient[2]);
    root.style.setProperty('--industry-border', config.style.industryBorderColor);
    root.style.setProperty('--page-bg', config.style.pageBgColor);
    root.style.setProperty('--visual-radius', config.style.visualRadius || '12px');
    root.style.setProperty('--visual-gap', config.style.visualGap || '16px');
    document.title = `${config.copy.systemTitle} - ${config.copy.systemSubtitle}`;
  }, [config.style, config.copy.systemTitle, config.copy.systemSubtitle]);

  const saveConfig = useCallback(
    (nextConfig?: SystemConfig) => {
      const target = nextConfig ?? config;
      const stamped: SystemConfig = {
        ...target,
        lastSavedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      };
      setConfig(stamped);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
        showToast('系统配置已保存并实时生效', 'success');
      } catch {
        showToast('本地存储空间不足，配置已在当前会话生效', 'warning');
      }
    },
    [config, showToast]
  );

  const resetConfig = useCallback(() => {
    setConfig(DEFAULT_SYSTEM_CONFIG);
    localStorage.removeItem(STORAGE_KEY);
    showToast('已重置为默认系统配置', 'info');
  }, [showToast]);

  const exportConfigJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relay-system-config-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已导出系统配置 JSON 文件', 'success');
  }, [config, showToast]);

  const importConfigJson = useCallback(
    (jsonText: string): boolean => {
      try {
        const parsed = JSON.parse(jsonText) as Partial<SystemConfig>;
        const merged: SystemConfig = {
          ...DEFAULT_SYSTEM_CONFIG,
          ...parsed,
        };
        saveConfig(merged);
        showToast('配置 JSON 导入成功', 'success');
        return true;
      } catch {
        showToast('JSON 格式错误，导入失败', 'error');
        return false;
      }
    },
    [saveConfig, showToast]
  );

  return (
    <SystemConfigContext.Provider
      value={{
        config,
        setConfig,
        saveConfig,
        resetConfig,
        exportConfigJson,
        importConfigJson,
        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </SystemConfigContext.Provider>
  );
};

export function useSystemConfig(): SystemConfigContextValue {
  const ctx = useContext(SystemConfigContext);
  if (!ctx) throw new Error('useSystemConfig must be used inside SystemConfigProvider');
  return ctx;
}
