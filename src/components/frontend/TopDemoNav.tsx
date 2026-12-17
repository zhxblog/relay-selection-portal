import React from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';

export const TopDemoNav: React.FC = () => {
  const { config, showToast } = useSystemConfig();
  if (!config.style.showSiteHeaderFooter) return null;

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-[1400px] mx-auto px-6 h-[70px] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-red-600 text-white font-bold flex items-center justify-center text-lg shadow-xs">
            M
          </div>
          <span className="font-bold text-red-600 text-lg leading-tight tracking-tight">
            {config.copy.companyDemoName}
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-1 text-gray-700 text-base leading-6">
          {config.copy.demoNavItems.map((item, idx) => (
            <button
              key={idx}
              onClick={() => showToast(`示例官网导航：${item}`, 'info')}
              className="px-4 py-2 rounded-[10px] hover:text-red-600 hover:bg-gray-50 transition-colors font-normal"
            >
              {item}
            </button>
          ))}
        </nav>

        <button
          onClick={() =>
            showToast(
              `当前语言：${config.language.currentLang === 'zh-CN' ? '简体中文' : 'English'}（可在后台「语言与文字」配置）`,
              'info'
            )
          }
          className="h-9 px-3 flex items-center gap-1.5 text-gray-700 hover:text-gray-900 rounded-[10px] hover:bg-gray-100 text-sm font-medium"
        >
          <Globe className="w-4 h-4 text-gray-500" />
          <span>{config.language.currentLang === 'zh-CN' ? '中文' : 'EN'}</span>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </button>
      </div>
    </div>
  );
};
