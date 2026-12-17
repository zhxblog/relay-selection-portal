import React from 'react';
import { Sparkles, Headphones, MessageCircle } from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';

export const ExpertBanner: React.FC = () => {
  const { config } = useSystemConfig();
  const { setActiveMainView, setCsOpen } = useCommerce();

  return (
    <section className="rounded-[14px] border border-blue-100/90 bg-gradient-to-r from-blue-50/60 via-indigo-50/30 to-white p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-100/80 text-blue-600 flex items-center justify-center flex-shrink-0">
          <MessageCircle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-medium leading-5 text-gray-900 mb-0.5">
            {config.copy.expertBannerTitle}
          </h3>
          <p className="text-xs leading-4 text-gray-500">{config.copy.expertBannerSubtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {config.stepWizard.mode === 'both' &&
          config.featureFlags.enableSmartSelection &&
          config.stepWizard.enabled && (
          <button
            onClick={() => setActiveMainView('smart-wizard')}
            className="h-8 px-2.5 rounded-lg text-white font-medium text-sm flex items-center gap-1.5 hover:opacity-95 transition-opacity shadow-xs"
            style={{ backgroundColor: config.style.primaryColor }}
          >
            <Sparkles className="w-4 h-4" />
            <span>智能选型</span>
          </button>
        )}
        {config.featureFlags.enableCustomerService && (
          <button
            onClick={() => setCsOpen(true)}
            className="h-8 px-2.5 rounded-lg bg-white border border-blue-200 text-blue-600 font-medium text-sm flex items-center gap-1.5 hover:bg-blue-50 transition-colors"
          >
            <Headphones className="w-4 h-4" />
            <span>人工咨询</span>
          </button>
        )}
      </div>
    </section>
  );
};
