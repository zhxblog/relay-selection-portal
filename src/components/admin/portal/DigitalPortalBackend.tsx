import React, { useState, useEffect, useCallback } from 'react';
import { Compass, X, ChevronLeft, ChevronRight, Crosshair, CheckCircle2 } from 'lucide-react';
import { ChangelogGuideTarget, PortalSettingTab } from '../../../types';
import { DigitalPortalLayout, PortalSubPage } from './DigitalPortalLayout';
import { CategoryListView } from './CategoryListView';
import { CategorySettingView } from './CategorySettingView';
import { FormSubmissionsView } from './FormSubmissionsView';

interface Props {
  initialPage: PortalSubPage;
  onBackToFrontend: () => void;
}

export const DigitalPortalBackend: React.FC<Props> = ({ initialPage, onBackToFrontend }) => {
  const [subPage, setSubPage] = useState<PortalSubPage>(initialPage);
  const [activeGuide, setActiveGuide] = useState<ChangelogGuideTarget | null>(null);
  const [guideStepIdx, setGuideStepIdx] = useState(0);
  const [requestedTab, setRequestedTab] = useState<PortalSettingTab | undefined>(undefined);
  const [requestedTabNonce, setRequestedTabNonce] = useState(0);

  useEffect(() => {
    setSubPage(initialPage);
  }, [initialPage]);

  const scrollToAnchor = useCallback((anchorId: string) => {
    setTimeout(() => {
      const el = document.querySelector(`[data-guide-anchor="${anchorId}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 120);
  }, []);

  const handleSelectGuide = useCallback(
    (guide: ChangelogGuideTarget) => {
      setSubPage('filter-setting');
      setRequestedTab(guide.tab);
      setRequestedTabNonce((n) => n + 1);
      setActiveGuide(guide);
      setGuideStepIdx(0);
      scrollToAnchor(guide.anchorId);
    },
    [scrollToAnchor]
  );

  const cancelGuide = () => {
    setActiveGuide(null);
    setGuideStepIdx(0);
  };

  const breadcrumbLeaf =
    subPage === 'filter-list' || subPage === 'filter-setting'
      ? '筛选配置'
      : subPage === 'sample-form'
      ? '样品申请表单'
      : '提交询价表单';

  const showVideoGuide = subPage === 'filter-list' || subPage === 'filter-setting';

  const currentStep = activeGuide ? activeGuide.steps[guideStepIdx] : null;
  const isLastStep = activeGuide ? guideStepIdx >= activeGuide.steps.length - 1 : false;

  return (
    <>
      <DigitalPortalLayout
        activeSubPage={subPage}
        onSelectSubPage={setSubPage}
        onBackToFrontend={onBackToFrontend}
        onSelectGuide={handleSelectGuide}
        breadcrumbLeaf={breadcrumbLeaf}
        showVideoGuide={showVideoGuide}
      >
        {subPage === 'filter-list' && (
          <CategoryListView
            onConfigureCategory={() => setSubPage('filter-setting')}
            onPreviewFrontend={onBackToFrontend}
          />
        )}
        {subPage === 'filter-setting' && (
          <CategorySettingView
            onBackToList={() => setSubPage('filter-list')}
            onSaveAndPreview={onBackToFrontend}
            requestedTab={requestedTab}
            requestedTabNonce={requestedTabNonce}
            highlightAnchorId={activeGuide?.anchorId ?? null}
          />
        )}
        {subPage === 'sample-form' && <FormSubmissionsView kind="sample" />}
        {subPage === 'inquiry-form' && <FormSubmissionsView kind="inquiry" />}
      </DigitalPortalLayout>

      {/* Floating Cancelable Step-by-Step Configuration Guide */}
      {activeGuide && currentStep && (
        <div className="fixed bottom-6 right-6 z-[80] w-[360px] max-w-[92vw] bg-white rounded-xl border border-blue-200 shadow-2xl overflow-hidden">
          <div className="px-4 py-2.5 bg-gradient-to-r from-[#2563eb] to-[#2b8fd6] text-white flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Compass className="w-4 h-4" />
              <span>配置引导 · 步骤 {guideStepIdx + 1} / {activeGuide.steps.length}</span>
            </div>
            <button
              type="button"
              onClick={cancelGuide}
              title="取消引导"
              className="p-0.5 rounded hover:bg-white/20 text-white/90"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] px-2 py-0.5 rounded bg-blue-50 text-[#2563eb] font-semibold">
                {activeGuide.tab} · {activeGuide.title}
              </span>
              <button
                type="button"
                onClick={() => scrollToAnchor(activeGuide.anchorId)}
                className="text-[11px] text-gray-500 hover:text-[#2563eb] inline-flex items-center gap-1"
              >
                <Crosshair className="w-3 h-3" /> 重新定位
              </button>
            </div>

            <div className="space-y-1">
              <div className="font-bold text-[13px] text-gray-900">
                {guideStepIdx + 1}. {currentStep.title}
              </div>
              <p className="text-[12px] text-gray-600 leading-relaxed">{currentStep.desc}</p>
            </div>

            {/* Step Dots */}
            <div className="flex items-center gap-1.5 pt-0.5">
              {activeGuide.steps.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setGuideStepIdx(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === guideStepIdx ? 'w-6 bg-[#2563eb]' : 'w-2 bg-gray-200 hover:bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="px-4 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <button
              type="button"
              onClick={cancelGuide}
              className="text-xs text-gray-500 hover:text-gray-800 font-medium"
            >
              取消引导
            </button>
            <div className="flex items-center gap-2">
              {guideStepIdx > 0 && (
                <button
                  type="button"
                  onClick={() => setGuideStepIdx((i) => Math.max(0, i - 1))}
                  className="h-7 px-2.5 rounded-md border border-gray-200 bg-white text-gray-700 text-xs hover:bg-gray-100 inline-flex items-center gap-0.5"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> 上一步
                </button>
              )}
              {isLastStep ? (
                <button
                  type="button"
                  onClick={cancelGuide}
                  className="h-7 px-3 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> 完成引导
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setGuideStepIdx((i) => i + 1)}
                  className="h-7 px-3 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-0.5"
                >
                  下一步 <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
