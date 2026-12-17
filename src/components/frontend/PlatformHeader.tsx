import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Search,
  Share2,
  Download,
  MessageSquare,
  Package,
  Heart,
  ShoppingCart,
  Bookmark,
  GitCompare,
  X,
  FileSpreadsheet,
} from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';
import { RelayProduct } from '../../types';
import { ProductThumbnail } from './ProductThumbnail';

function getProductFieldString(p: RelayProduct, key: string): string {
  switch (key) {
    case 'model':
      return p.model;
    case 'brand':
      return p.brand;
    case 'seriesName':
      return p.seriesName;
    case 'description':
      return p.description;
    case 'coilVoltage':
      return p.coilVoltage;
    case 'contactConfig':
      return p.contactConfig;
    case 'ratedCurrent':
      return `${p.ratedCurrent}A`;
    case 'mountType':
      return p.mountType;
    case 'features':
      return p.features.join(' ');
    default:
      return '';
  }
}

export const PlatformHeader: React.FC = () => {
  const { config, showToast } = useSystemConfig();
  const {
    products,
    filters,
    setFilters,
    inquiryItems,
    sampleItems,
    favoriteIds,
    cartItems,
    savedPlans,
    compareIds,
    selectedProductIds,
    clearSelectedProducts,
    exportSelectedCsv,
    setOpenModal,
    activeMainView,
    setActiveMainView,
    setDetailProductId,
  } = useCommerce();

  const [searchFocused, setSearchFocused] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const ssCfg = config.touchpointConfigs.smartSearch;

  const suggestions = useMemo(() => {
    const kw = filters.search.trim().toLowerCase();
    if (!ssCfg.enabled || !kw) return [];
    return products.filter((p) =>
      ssCfg.searchableFields.some((fieldKey) =>
        getProductFieldString(p, fieldKey).toLowerCase().includes(kw)
      )
    );
  }, [products, filters.search, ssCfg.enabled, ssCfg.searchableFields]);

  const highlightText = (text: string) => {
    const kw = filters.search.trim();
    if (!ssCfg.highlightKeyword || !kw) return text;
    const idx = text.toLowerCase().indexOf(kw.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-amber-200/80 text-gray-900 rounded px-0.5">{text.slice(idx, idx + kw.length)}</mark>
        {text.slice(idx + kw.length)}
      </>
    );
  };

  const isHero = config.layout.headerMode === 'hero';
  const heroBgStyle: React.CSSProperties = isHero
    ? {
        background: `linear-gradient(135deg, ${config.style.heroGradient[0]}, ${config.style.heroGradient[1]}, ${config.style.heroGradient[2]})`,
      }
    : {};

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('当前选型页面链接已复制到剪贴板', 'success');
  };

  const totalCartQty = cartItems.reduce((s, i) => s + i.quantity, 0);
  const showDropdown = ssCfg.enabled && searchFocused && filters.search.trim().length > 0;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        isHero ? 'text-white border-transparent shadow-md' : 'bg-white border-gray-200'
      }`}
      style={heroBgStyle}
    >
      <div className="max-w-[1280px] mx-auto px-4 py-4 h-[80px] flex items-center justify-between gap-4">
        {/* Left: Official Logo (h-12 = 48px) + Title (24px) + Subtitle (14px) */}
        <button
          onClick={() => setActiveMainView('catalog')}
          className="flex items-center gap-3 text-left flex-shrink-0"
        >
          <img
            src={config.style.logoImageUrl || '/assets/logo.png'}
            alt="公司Logo"
            className="h-12 w-auto max-w-[120px] object-contain"
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).style.display = 'none';
            }}
          />
          <div>
            <h1
              className={`text-2xl font-medium leading-6 ${
                isHero ? 'text-white' : 'text-blue-600'
              }`}
              style={!isHero ? { color: config.style.primaryColor } : undefined}
            >
              {config.copy.systemTitle}
            </h1>
            <p className={`text-sm leading-5 mt-1 ${isHero ? 'text-blue-100' : 'text-gray-500'}`}>
              {config.copy.systemSubtitle}
            </p>
          </div>
        </button>

        {/* Center: Search Bar + Dynamic Configurable Smart Autocomplete Dropdown */}
        <div ref={searchBoxRef} className="flex-1 max-w-[330px] min-w-[200px] relative">
          <Search
            className={`w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 ${
              isHero ? 'text-white/75' : 'text-gray-400'
            }`}
          />
          <input
            type="text"
            value={filters.search}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setFilters((prev) => ({ ...prev, search: e.target.value }));
              setSearchFocused(true);
              if (activeMainView !== 'catalog') setActiveMainView('catalog');
            }}
            placeholder={config.copy.searchPlaceholder}
            className={`w-full h-11 pl-11 pr-9 rounded-lg text-sm outline-none transition-all ${
              isHero
                ? 'bg-white/15 border border-white/25 text-white placeholder-white/75 focus:bg-white/25'
                : 'bg-gray-100 border border-transparent text-gray-800 placeholder-gray-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
            }`}
          />
          {filters.search && (
            <button
              onClick={() => setFilters((prev) => ({ ...prev, search: '' }))}
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full ${
                isHero ? 'text-white/80' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Smart Autocomplete Dropdown (100% driven by config.touchpointConfigs.smartSearch) */}
          {showDropdown && (
            <div className="absolute left-0 right-0 top-[48px] w-[420px] max-w-[90vw] bg-white text-gray-800 rounded-xl border border-gray-200 shadow-2xl overflow-hidden z-50">
              <div className="px-3.5 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                <span>智能联想匹配（共 {suggestions.length} 款）</span>
                <span>按回车或点击直达详情</span>
              </div>

              {suggestions.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-400">
                  未找到包含 &quot;{filters.search}&quot; 的继电器型号
                </div>
              ) : (
                <div className="max-h-[360px] overflow-y-auto divide-y divide-gray-100">
                  {(ssCfg.maxSuggestions > 0
                    ? suggestions.slice(0, ssCfg.maxSuggestions)
                    : suggestions
                  ).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setSearchFocused(false);
                        setDetailProductId(p.id);
                      }}
                      className={`w-full text-left flex items-center gap-3 hover:bg-blue-50/50 transition-colors ${
                        ssCfg.layout === 'compact' ? 'px-3.5 py-2' : 'p-3'
                      }`}
                    >
                      {ssCfg.displayFields.showImage && (
                        <div
                          className={`rounded-lg overflow-hidden border border-gray-100 bg-gray-50 flex-shrink-0 ${
                            ssCfg.layout === 'compact' ? 'w-9 h-9' : 'w-14 h-12'
                          }`}
                        >
                          <ProductThumbnail product={p} compact />
                        </div>
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm text-gray-900 truncate">
                          {highlightText(p.model)}
                        </div>
                        {ssCfg.displayFields.showSummary && ssCfg.layout !== 'compact' && (
                          <div className="text-xs text-gray-500 truncate mt-0.5">
                            {highlightText(p.description)}
                          </div>
                        )}
                        {ssCfg.displayFields.specTags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {ssCfg.displayFields.specTags.map((tk) => (
                              <span
                                key={tk}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                  ssCfg.layout === 'spec-card'
                                    ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                    : 'bg-gray-100 text-gray-600'
                                }`}
                              >
                                {highlightText(getProductFieldString(p, tk))}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {ssCfg.displayFields.rightField !== 'none' && (
                        <div className="text-right flex-shrink-0">
                          {ssCfg.displayFields.rightField === 'price' ? (
                            <span className="text-sm font-bold text-blue-600">¥{p.price}</span>
                          ) : (
                            <span className="text-xs font-semibold text-emerald-600">有货</span>
                          )}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Single-Row Action Bar (Unchanged) */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          {selectedProductIds.length > 0 && config.featureFlags.enableBatchExport && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={clearSelectedProducts}
                className="h-9 px-3 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
              >
                取消 ({selectedProductIds.length})
              </button>
              <button
                onClick={exportSelectedCsv}
                className="h-9 px-3 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-4 h-4" />
                导出 ({selectedProductIds.length})
              </button>
            </div>
          )}

          <button
            onClick={handleShare}
            title="分享页面"
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              isHero ? 'text-white hover:bg-white/15' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => showToast('已生成桌面快捷方式引导，可使用浏览器菜单「安装应用」', 'info')}
            title="安装到桌面"
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
              isHero ? 'text-white hover:bg-white/15' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Download className="w-4 h-4" />
          </button>

          {config.featureFlags.enableInquiry && (
            <button
              onClick={() => setOpenModal('inquiry')}
              className={`h-9 px-3 rounded-lg text-sm font-medium border flex items-center gap-2 transition-colors ${
                isHero
                  ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <MessageSquare className="w-4 h-4 text-gray-500" />
              <span>询价篮</span>
              {inquiryItems.length > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold bg-orange-500 text-white flex items-center justify-center">
                  {inquiryItems.length}
                </span>
              )}
            </button>
          )}

          {config.featureFlags.enableSample && (
            <button
              onClick={() => setOpenModal('sample')}
              className={`h-9 px-3 rounded-lg text-sm font-medium border flex items-center gap-2 transition-colors ${
                isHero
                  ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Package className="w-4 h-4 text-gray-500" />
              <span>样品申请</span>
              {sampleItems.length > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold bg-purple-600 text-white flex items-center justify-center">
                  {sampleItems.length}
                </span>
              )}
            </button>
          )}

          {config.featureFlags.enableFavorites && (
            <button
              onClick={() => setOpenModal('favorites')}
              className={`h-9 px-3 rounded-lg text-sm font-medium border flex items-center gap-2 transition-colors ${
                isHero
                  ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                  : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Heart
                className={`w-4 h-4 ${
                  favoriteIds.length > 0 ? 'text-red-500 fill-red-500' : 'text-gray-500'
                }`}
              />
              <span>收藏夹</span>
              {favoriteIds.length > 0 && (
                <span className="min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold bg-blue-600 text-white flex items-center justify-center">
                  {favoriteIds.length}
                </span>
              )}
            </button>
          )}

          {config.featureFlags.enableCart && (
            <button
              onClick={() => setOpenModal('cart')}
              title="购物车"
              className={`relative w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${
                isHero
                  ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              {totalCartQty > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full text-[11px] font-bold bg-blue-600 text-white flex items-center justify-center">
                  {totalCartQty}
                </span>
              )}
            </button>
          )}

          {config.featureFlags.enableSavedFilters && (
            <button
              onClick={() => setOpenModal('saved-filters')}
              title="我的筛选方案"
              className={`relative w-9 h-9 rounded-lg border flex items-center justify-center transition-colors ${
                isHero
                  ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                  : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              {savedPlans.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full text-[11px] font-bold bg-indigo-600 text-white flex items-center justify-center">
                  {savedPlans.length}
                </span>
              )}
            </button>
          )}

          {config.featureFlags.enableCompare && compareIds.length > 0 && (
            <button
              onClick={() => setActiveMainView(activeMainView === 'compare' ? 'catalog' : 'compare')}
              className={`h-9 px-3 rounded-lg text-sm font-medium border flex items-center gap-2 transition-colors ${
                activeMainView === 'compare'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-200 bg-white text-gray-800 hover:bg-gray-50'
              }`}
            >
              <GitCompare className="w-4 h-4 text-gray-600" />
              <span>对比产品</span>
              <span className="min-w-[20px] h-5 px-1.5 rounded-full text-xs font-semibold bg-blue-600 text-white flex items-center justify-center">
                {compareIds.length}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
