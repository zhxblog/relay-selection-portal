import React, { useState, useEffect } from 'react';
import { SystemConfigProvider, useSystemConfig } from './context/SystemConfigContext';
import { CommerceProvider, useCommerce } from './context/CommerceContext';
import { ToastContainer } from './components/common/ToastContainer';
import { TopDemoNav } from './components/frontend/TopDemoNav';
import { PlatformHeader } from './components/frontend/PlatformHeader';
import { IndustrySelector } from './components/frontend/IndustrySelector';
import { SeriesTabs } from './components/frontend/SeriesTabs';
import { ExpertBanner } from './components/frontend/ExpertBanner';
import { FilterPanel } from './components/frontend/FilterPanel';
import { ProductList } from './components/frontend/ProductList';
import { SmartSelectionWizard } from './components/frontend/SmartSelectionWizard';
import { ProductCompareView } from './components/frontend/ProductCompareView';
import { ProductDetailModal } from './components/frontend/ProductDetailModal';
import { CommerceModals } from './components/frontend/CommerceModals';
import { Footer } from './components/frontend/Footer';
import { FloatingDocks } from './components/frontend/FloatingDocks';
import { SmartCustomerService } from './components/frontend/SmartCustomerService';
import { PasscodeModal } from './components/admin/PasscodeModal';
import { DigitalPortalBackend } from './components/admin/portal/DigitalPortalBackend';
import { PortalSubPage } from './components/admin/portal/DigitalPortalLayout';
import { TouchpointDrawer } from './components/touchpoints/TouchpointDrawer';
import { TouchpointPortalPage } from './components/touchpoints/TouchpointPortalPage';

function getTypeParam(): string | null {
  return new URLSearchParams(window.location.search).get('type');
}

const PortalAppInner: React.FC = () => {
  const { config } = useSystemConfig();
  const { activeMainView, filterLayout } = useCommerce();

  const parsedTopOffset = parseInt(config.style.headerTopOffset || '0', 10);
  const safeTopOffset = Number.isFinite(parsedTopOffset)
    ? Math.min(Math.max(parsedTopOffset, 0), 120)
    : 0;
  const hasBgImage =
    config.style.pageBgMode === 'image' && Boolean(config.style.pageBgImageUrl?.trim());
  const bgOpacity = Math.min(Math.max((config.style.heroBgOpacity ?? 30) / 100, 0.05), 1);

  const [routeType, setRouteType] = useState<string | null>(getTypeParam);
  const [passcodeMode, setPasscodeMode] = useState<'system' | 'quick' | null>(null);
  const [portalBackendPage, setPortalBackendPage] = useState<PortalSubPage | null>(null);
  const [touchpointDrawerOpen, setTouchpointDrawerOpen] = useState(false);

  useEffect(() => {
    const onPop = () => setRouteType(getTypeParam());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigateType = (typeVal: string | null) => {
    const url = new URL(window.location.href);
    if (typeVal) {
      url.searchParams.set('type', typeVal);
    } else {
      url.searchParams.delete('type');
    }
    window.history.pushState({}, '', url.toString());
    setRouteType(typeVal);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Authentic Digital Portal Backend (unlocked via 12345678 / relay123 or ?type=template-management)
  if (portalBackendPage || routeType === 'template-management') {
    return (
      <>
        <DigitalPortalBackend
          initialPage={portalBackendPage ?? 'filter-list'}
          onBackToFrontend={() => {
            setPortalBackendPage(null);
            if (routeType === 'template-management') navigateType(null);
          }}
        />
        <ToastContainer />
      </>
    );
  }

  // Standalone Value Touchpoint Portals (?type=<touchpointId>)
  if (routeType) {
    return (
      <>
        <TouchpointPortalPage touchpointId={routeType} onBackHome={() => navigateType(null)} />
        <ToastContainer />
      </>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col relative"
      style={{ backgroundColor: config.style.pageBgColor || '#f9fafb' }}
    >
      {hasBgImage && (
        <div
          className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url(${config.style.pageBgImageUrl})`,
            opacity: bgOpacity,
          }}
        />
      )}
      <div className="relative z-10 min-h-screen flex flex-col">
        <TopDemoNav />
        <PlatformHeader />

        <main
          className="flex-1 max-w-[1280px] w-full mx-auto px-4 pb-6 space-y-6"
          style={{ paddingTop: `${24 + safeTopOffset}px` }}
        >
        {(() => {
          const wizardMode = config.stepWizard.mode ?? (config.stepWizard.enabled ? 'both' : 'smart');
          const showWizardOnly =
            wizardMode === 'step-only'
              ? activeMainView !== 'compare'
              : activeMainView === 'smart-wizard' && wizardMode !== 'smart';

          if (showWizardOnly) {
            return <SmartSelectionWizard />;
          }

          return (
            <>
              <IndustrySelector />
              <SeriesTabs />
              <ExpertBanner />

              {activeMainView === 'compare' ? (
                <ProductCompareView />
              ) : filterLayout === 'top' ? (
                <div className="space-y-6">
                  <FilterPanel />
                  <ProductList />
                </div>
              ) : (
                <div className="flex flex-col lg:flex-row gap-6 items-start">
                  <FilterPanel />
                  <ProductList />
                </div>
              )}
            </>
          );
        })()}
      </main>

      <Footer />

      {/* Floating Docks & Smart Customer Service */}
      <FloatingDocks
        onOpenTouchpointDrawer={() => setTouchpointDrawerOpen(true)}
        onOpenQuickPasscode={() => setPasscodeMode('quick')}
        onOpenSystemPasscode={() => setPasscodeMode('system')}
      />
      <SmartCustomerService />

      {/* Frontend Modals */}
      <ProductDetailModal onOpenTouchpointPortal={(id) => navigateType(id)} />
      <CommerceModals />

      {/* Touchpoint Management Drawer */}
      <TouchpointDrawer
        open={touchpointDrawerOpen}
        onClose={() => setTouchpointDrawerOpen(false)}
        onNavigateType={(t) => navigateType(t)}
      />

      {/* Passcode Gate -> Authentic Digital Portal Backend */}
      <PasscodeModal
        mode={passcodeMode}
        onClose={() => setPasscodeMode(null)}
        onSuccess={(mode) => {
          setPasscodeMode(null);
          if (mode === 'system') {
            setPortalBackendPage('filter-list');
          } else {
            setPortalBackendPage('filter-setting');
          }
        }}
      />

        <ToastContainer />
      </div>
    </div>
  );
};

export function App() {
  return (
    <SystemConfigProvider>
      <CommerceProvider>
        <PortalAppInner />
      </CommerceProvider>
    </SystemConfigProvider>
  );
}

export default App;
