import React, { useState } from 'react';
import {
  LayoutGrid,
  List as ListIcon,
  CreditCard,
  Table2,
  Columns3,
  Heart,
  GitCompare,
  FileText,
  Package,
  ShoppingCart,
  Info,
  Sparkles,
  BookmarkPlus,
  X,
  Check,
  Star,
  CheckCircle2,
  MessageSquare,
  ArrowUpDown,
  GitBranch,
  ArrowRight,
  SearchCheck,
} from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce, SortOption } from '../../context/CommerceContext';
import { RelayProduct, ViewMode } from '../../types';
import { ProductThumbnail } from './ProductThumbnail';
import { getSelectedForField, isCascadeSelectionComplete } from '../../utils/filterCascade';
import { findCategoryNode } from '../../data/categories';

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'default', label: '默认排序' },
  { value: 'recommended-first', label: '推荐优先' },
  { value: 'price-asc', label: '价格从低到高' },
  { value: 'price-desc', label: '价格从高到低' },
  { value: 'current-asc', label: '额定电流从低到高' },
  { value: 'current-desc', label: '额定电流从高到低' },
  { value: 'stock-desc', label: '库存从高到低' },
  { value: 'rating-desc', label: '用户评分最高' },
  { value: 'model-asc', label: '型号 A-Z' },
  { value: 'brand-asc', label: '品牌 A-Z' },
];

const VIEW_MODE_META: { id: ViewMode; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'grid', label: '网格视图', icon: LayoutGrid },
  { id: 'list', label: '列表视图', icon: ListIcon },
  { id: 'card', label: '卡片视图', icon: CreditCard },
  { id: 'table-standard', label: '表格标准模式', icon: Table2 },
  { id: 'table-grouped', label: '表格分组模式', icon: Columns3 },
];

export const ProductList: React.FC = () => {
  const { config, showToast } = useSystemConfig();
  const {
    filteredProducts,
    filters,
    resetFilters,
    activeFilterCount,
    cascadeManualUnlocked,
    setCascadeManualUnlocked,
    sortBy,
    setSortBy,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    viewMode,
    setViewMode,
    compareIds,
    toggleCompare,
    favoriteIds,
    toggleFavorite,
    inquiryItems,
    addToInquiry,
    sampleItems,
    addToSample,
    cartItems,
    addToCart,
    cartTotalAmount,
    selectedProductIds,
    toggleSelectProduct,
    selectAllVisible,
    setActiveMainView,
    setDetailProductId,
    setOpenModal,
    saveCurrentFilterPlan,
  } = useCommerce();

  const [savePlanInput, setSavePlanInput] = useState(false);
  const [planName, setPlanName] = useState('');

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleProducts = filteredProducts.slice((safePage - 1) * pageSize, safePage * pageSize);

  const viewFields = config.deepConfig.listFieldsByView[viewMode] ?? [];
  const isFieldVisible = (key: string) => {
    const f = viewFields.find((x) => x.key === key);
    return f ? f.visible : true;
  };

  const handleOpenPdf = (p: RelayProduct) => {
    showToast(`正在打开 ${p.model} 产品规格书 PDF`, 'info');
    setDetailProductId(p.id);
  };

  const renderGridCard = (p: RelayProduct) => {
    const isFav = favoriteIds.includes(p.id);
    const isComp = compareIds.includes(p.id);
    const isInq = inquiryItems.some((i) => i.productId === p.id);
    const isSmp = sampleItems.some((i) => i.productId === p.id);
    const isCart = cartItems.some((i) => i.productId === p.id);
    const isSel = selectedProductIds.includes(p.id);

    return (
      <div
        key={p.id}
        className={`group bg-white rounded-[14px] border transition-all flex flex-col overflow-hidden hover:shadow-md ${
          isSel ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200'
        }`}
      >
        {/* Top Image Area — aspect-[4/3] */}
        <div className="relative aspect-[4/3] bg-[#f5f6f8] overflow-hidden">
          <div onClick={() => setDetailProductId(p.id)} className="w-full h-full cursor-pointer">
            <ProductThumbnail product={p} />
          </div>

          {/* Top-left Amber Badge (px-2 py-0.5, text-xs, star 12px) */}
          {p.recommended && (
            <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium bg-amber-500 text-white shadow-xs">
              <Star className="w-3 h-3 fill-white" /> 推荐
            </span>
          )}

          {/* Top-right Checkbox (16x16) */}
          <input
            type="checkbox"
            checked={isSel}
            onChange={() => toggleSelectProduct(p.id)}
            title="勾选用于批量导出"
            className="absolute top-3 right-3 w-4 h-4 rounded border-gray-300 bg-white/90 text-blue-600 cursor-pointer"
          />

          {/* Bottom-right Heart Button (32x32, SVG 16x16) */}
          {config.featureFlags.enableFavorites && (
            <button
              onClick={() => toggleFavorite(p.id)}
              title={isFav ? '取消收藏' : '加入收藏'}
              className={`absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center transition-colors ${
                isFav ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        {/* Body — exact p-6 (24px), 18px model, 14px brand/desc/specs, 16px price, 12px stock */}
        <div className="p-6 flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-2 mb-2">
            <div className="min-w-0">
              <button
                onClick={() => setDetailProductId(p.id)}
                className="text-lg font-medium leading-[27px] text-gray-900 hover:text-blue-600 text-left block truncate"
              >
                {p.model}
              </button>
              {isFieldVisible('brand') && (
                <p className="text-sm leading-5 text-gray-500">{p.brand}</p>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              {isFieldVisible('price') && (
                <div className="text-base leading-6 font-normal text-blue-600">¥{p.price}</div>
              )}
              {isFieldVisible('stock') && (
                <div className="inline-flex items-center gap-1 text-xs leading-4 text-gray-500 mt-1">
                  <CheckCircle2 className="w-3 h-3 text-gray-400" />
                  <span>库存 有货</span>
                </div>
              )}
            </div>
          </div>

          {/* 2-line Description (14px/20px, mb-4) */}
          <p className="text-sm leading-5 text-gray-600 line-clamp-2 min-h-[40px] mb-4">
            {p.description}
          </p>

          {/* 4 Spec Rows (14px/20px, space-y-2, mb-4) */}
          <div className="space-y-2 text-sm leading-5 mb-4">
            {isFieldVisible('coilVoltage') && (
              <div className="flex items-center justify-between">
                <span className="text-gray-500">线圈电压:</span>
                <span className="font-medium text-gray-900">{p.coilVoltage}</span>
              </div>
            )}
            {isFieldVisible('contactConfig') && (
              <div className="flex items-center justify-between">
                <span className="text-gray-500">触点配置:</span>
                <span className="font-medium text-gray-900">{p.contactConfig}</span>
              </div>
            )}
            {isFieldVisible('ratedCurrent') && (
              <div className="flex items-center justify-between">
                <span className="text-gray-500">额定电流:</span>
                <span className="font-medium text-gray-900">{p.ratedCurrent}A</span>
              </div>
            )}
            {isFieldVisible('mountType') && (
              <div className="flex items-center justify-between">
                <span className="text-gray-500">安装方式:</span>
                <span className="font-medium text-gray-900">{p.mountType}</span>
              </div>
            )}
          </div>

          {/* Single-Row 6-Button Action Bar (h-9 = 36px, 14px text, 16px SVG, zero overflow) */}
          <div className="mt-auto flex items-center gap-1 pt-1">
            <button
              onClick={() => handleOpenPdf(p)}
              title="查看规格书 PDF"
              className="flex-1 h-9 px-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium flex items-center justify-center gap-1 min-w-0"
            >
              <FileText className="w-4 h-4 text-gray-500 flex-shrink-0" />
              <span>PDF</span>
            </button>

            <button
              onClick={() => setDetailProductId(p.id)}
              title="详细信息"
              aria-label="详情"
              className="w-8 h-9 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 flex items-center justify-center flex-shrink-0"
            >
              <Info className="w-4 h-4" />
            </button>

            {config.featureFlags.enableCompare && (
              <button
                onClick={() => toggleCompare(p.id)}
                title={isComp ? '已加入对比' : '加入对比'}
                aria-label="对比"
                className={`w-8 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors ${
                  isComp
                    ? 'bg-blue-50 border-blue-200 text-blue-600'
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-600'
                }`}
              >
                <GitCompare className="w-4 h-4" />
              </button>
            )}

            {config.featureFlags.enableInquiry && (
              <button
                onClick={() => addToInquiry(p.id)}
                title="加入询价篮"
                aria-label="加入询价"
                className={`w-8 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors ${
                  isInq
                    ? 'bg-blue-50 border-blue-200 text-blue-600'
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-600'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            )}

            {config.featureFlags.enableSample && (
              <button
                onClick={() => addToSample(p.id)}
                title="申请样品"
                aria-label="申请样品"
                className={`w-8 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors ${
                  isSmp
                    ? 'bg-blue-50 border-blue-200 text-blue-600'
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-600'
                }`}
              >
                <Package className="w-4 h-4" />
              </button>
            )}

            {config.featureFlags.enableCart && (
              <button
                onClick={() => addToCart(p.id, 1)}
                title="加入购物车"
                aria-label="加购物车"
                className={`w-8 h-9 rounded-lg border flex items-center justify-center flex-shrink-0 transition-colors ${
                  isCart
                    ? 'bg-blue-50 border-blue-200 text-blue-600'
                    : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-600'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderListView = () => (
    <div className="space-y-4">
      {visibleProducts.map((p) => {
        const isFav = favoriteIds.includes(p.id);
        const isComp = compareIds.includes(p.id);
        const isSel = selectedProductIds.includes(p.id);
        return (
          <div
            key={p.id}
            className={`bg-white rounded-[14px] border p-5 flex flex-col md:flex-row items-start md:items-center gap-5 hover:shadow-sm transition-all ${
              isSel ? 'border-blue-500 ring-1 ring-blue-100' : 'border-gray-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={isSel}
                onChange={() => toggleSelectProduct(p.id)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600"
              />
              <div className="w-32 h-24 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0">
                <ProductThumbnail product={p} compact />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <button
                  onClick={() => setDetailProductId(p.id)}
                  className="font-medium text-gray-900 hover:text-blue-600 text-lg"
                >
                  {p.model}
                </button>
                <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700 font-medium">
                  {p.brand}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700">
                  {p.seriesName}
                </span>
                {p.recommended && (
                  <span className="text-xs px-2 py-0.5 rounded-lg bg-amber-500 text-white font-medium">
                    推荐
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600 mb-3">
                <span>线圈电压: <strong className="text-gray-900">{p.coilVoltage}</strong></span>
                <span>触点配置: <strong className="text-gray-900">{p.contactConfig}</strong></span>
                <span>额定电流: <strong className="text-gray-900">{p.ratedCurrent}A</strong></span>
                <span>额定电压: <strong className="text-gray-900">{p.ratedVoltage}</strong></span>
                <span>安装类型: <strong className="text-gray-900">{p.mountType}</strong></span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleOpenPdf(p)}
                  className="h-8 px-3 rounded-lg text-sm border border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                  查看PDF
                </button>
                <button
                  onClick={() => toggleCompare(p.id)}
                  className={`h-8 px-3 rounded-lg text-sm border ${
                    isComp ? 'bg-blue-50 border-blue-400 text-blue-700' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {isComp ? '已对比' : '对比'}
                </button>
                <button
                  onClick={() => addToInquiry(p.id)}
                  className="h-8 px-3 rounded-lg text-sm bg-orange-50 text-orange-700 border border-orange-200 hover:bg-orange-100"
                >
                  询价
                </button>
                <button
                  onClick={() => addToSample(p.id)}
                  className="h-8 px-3 rounded-lg text-sm bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100"
                >
                  申请样品
                </button>
                <button
                  onClick={() => addToCart(p.id, 1)}
                  className="h-8 px-3 rounded-lg text-sm text-white font-medium"
                  style={{ backgroundColor: config.style.primaryColor }}
                >
                  加入购物车
                </button>
                <button
                  onClick={() => setDetailProductId(p.id)}
                  className="h-8 px-3 rounded-lg text-sm text-blue-600 hover:bg-blue-50 font-medium"
                >
                  详细信息
                </button>
                <button
                  onClick={() => toggleFavorite(p.id)}
                  className={`w-8 h-8 rounded-lg border flex items-center justify-center ${
                    isFav ? 'text-red-500 border-red-200 bg-red-50' : 'text-gray-400 border-gray-200'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            <div className="text-right flex-shrink-0">
              <div className="text-xl font-medium text-blue-600">¥{p.price}</div>
              <div className="text-xs text-gray-500 mt-1">库存 有货</div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderCardView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {visibleProducts.map((p) => {
        const isComp = compareIds.includes(p.id);
        return (
          <div
            key={p.id}
            className="bg-white rounded-[14px] border border-gray-200 p-6 hover:shadow-md transition-all flex flex-col"
          >
            <div className="flex gap-4 mb-4">
              <div className="w-36 h-28 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0">
                <ProductThumbnail product={p} compact />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => setDetailProductId(p.id)}
                    className="font-medium text-lg text-gray-900 hover:text-blue-600 truncate"
                  >
                    {p.model}
                  </button>
                  <span className="text-lg font-medium text-blue-600">¥{p.price}</span>
                </div>
                <div className="text-sm text-gray-500 mt-0.5">
                  {p.brand} · {p.seriesName} · 库存 有货
                </div>
                <p className="text-sm text-gray-600 mt-2 line-clamp-2">{p.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-sm bg-gray-50 rounded-lg p-3.5 mb-4">
              <div><span className="text-xs text-gray-400 block">线圈电压</span><strong>{p.coilVoltage}</strong></div>
              <div><span className="text-xs text-gray-400 block">触点配置</span><strong>{p.contactConfig}</strong></div>
              <div><span className="text-xs text-gray-400 block">额定电流</span><strong>{p.ratedCurrent}A</strong></div>
              <div><span className="text-xs text-gray-400 block">额定电压</span><strong>{p.ratedVoltage}</strong></div>
              <div><span className="text-xs text-gray-400 block">工作温度</span><strong>{p.operatingTemp}</strong></div>
              <div><span className="text-xs text-gray-400 block">安装类型</span><strong>{p.mountType}</strong></div>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {p.features.map((f) => (
                <span key={f} className="px-2.5 py-0.5 rounded-full text-xs bg-blue-50 text-blue-700 font-medium">
                  {f}
                </span>
              ))}
            </div>

            <div className="mt-auto flex flex-wrap gap-2 pt-3 border-t border-gray-100">
              <button
                onClick={() => setDetailProductId(p.id)}
                className="h-9 px-3 rounded-lg text-sm border border-gray-200 text-gray-700 hover:bg-gray-50"
              >
                详细信息
              </button>
              <button
                onClick={() => toggleCompare(p.id)}
                className={`h-9 px-3 rounded-lg text-sm border ${
                  isComp ? 'bg-blue-50 border-blue-400 text-blue-700' : 'border-gray-200 text-gray-700'
                }`}
              >
                {isComp ? '已对比' : '加入对比'}
              </button>
              <button
                onClick={() => addToInquiry(p.id)}
                className="h-9 px-3 rounded-lg text-sm bg-orange-50 text-orange-700 border border-orange-200"
              >
                加入询价
              </button>
              <button
                onClick={() => addToSample(p.id)}
                className="h-9 px-3 rounded-lg text-sm bg-purple-50 text-purple-700 border border-purple-200"
              >
                申请样品
              </button>
              <button
                onClick={() => addToCart(p.id, 1)}
                className="ml-auto h-9 px-4 rounded-lg text-sm text-white font-medium"
                style={{ backgroundColor: config.style.primaryColor }}
              >
                加入购物车
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderTable = (grouped: boolean) => {
    const visibleIds = visibleProducts.map((p) => p.id);
    const allChecked = visibleIds.length > 0 && visibleIds.every((id) => selectedProductIds.includes(id));

    return (
      <div className="bg-white rounded-[14px] border border-gray-200 overflow-x-auto shadow-xs">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
            {grouped && (
              <tr className="border-b border-gray-200 text-center font-semibold text-gray-700">
                <th className="p-2.5 border-r border-gray-200" rowSpan={2}>
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={() => selectAllVisible(visibleIds)}
                  />
                </th>
                <th colSpan={2} className="p-2.5 bg-blue-50/60 border-r border-gray-200">产品信息</th>
                <th colSpan={2} className="p-2.5 bg-indigo-50/60 border-r border-gray-200">电气参数</th>
                <th colSpan={2} className="p-2.5 bg-cyan-50/60 border-r border-gray-200">额定参数</th>
                <th colSpan={1} className="p-2.5 bg-amber-50/60 border-r border-gray-200">安装信息</th>
                <th colSpan={2} className="p-2.5 bg-emerald-50/60 border-r border-gray-200">商务信息</th>
                <th className="p-2.5" rowSpan={2}>操作</th>
              </tr>
            )}
            <tr>
              {!grouped && (
                <th className="p-3 w-10">
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={() => selectAllVisible(visibleIds)}
                  />
                </th>
              )}
              <th className="p-3">产品图片</th>
              <th className="p-3">型号 / 品牌</th>
              <th className="p-3">线圈电压</th>
              <th className="p-3">触点配置</th>
              <th className="p-3">额定电流</th>
              <th className="p-3">额定电压</th>
              <th className="p-3">安装类型</th>
              <th className="p-3">价格</th>
              <th className="p-3">库存</th>
              {!grouped && <th className="p-3 text-right">操作</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {visibleProducts.map((p) => (
              <tr key={p.id} className="hover:bg-blue-50/30 transition-colors">
                <td className="p-3">
                  <input
                    type="checkbox"
                    checked={selectedProductIds.includes(p.id)}
                    onChange={() => toggleSelectProduct(p.id)}
                  />
                </td>
                <td className="p-2">
                  <div className="w-16 h-12 rounded overflow-hidden border border-gray-100">
                    <ProductThumbnail product={p} compact />
                  </div>
                </td>
                <td className="p-3">
                  <button
                    onClick={() => setDetailProductId(p.id)}
                    className="font-medium text-gray-900 hover:text-blue-600 block"
                  >
                    {p.model}
                  </button>
                  <span className="text-xs text-gray-500">{p.brand} · {p.seriesName}</span>
                </td>
                <td className="p-3">{p.coilVoltage}</td>
                <td className="p-3">{p.contactConfig}</td>
                <td className="p-3">{p.ratedCurrent}A</td>
                <td className="p-3">{p.ratedVoltage}</td>
                <td className="p-3">{p.mountType}</td>
                <td className="p-3 font-medium text-blue-600">¥{p.price}</td>
                <td className="p-3 text-emerald-600">有货</td>
                <td className="p-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => setDetailProductId(p.id)}
                      className="px-2.5 py-1 rounded border border-gray-200 hover:bg-gray-50 text-xs"
                    >
                      详情
                    </button>
                    <button
                      onClick={() => addToInquiry(p.id)}
                      className="px-2.5 py-1 rounded bg-orange-50 text-orange-700 border border-orange-200 text-xs"
                    >
                      询价
                    </button>
                    <button
                      onClick={() => addToCart(p.id, 1)}
                      className="px-2.5 py-1 rounded text-white text-xs"
                      style={{ backgroundColor: config.style.primaryColor }}
                    >
                      加购
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="flex-1 min-w-0 space-y-5">
      {/* Inline Summary Bars for Inquiry & Cart */}
      {(inquiryItems.length > 0 || cartItems.length > 0) && (
        <div className="flex flex-wrap gap-3">
          {inquiryItems.length > 0 && (
            <div className="flex-1 min-w-[260px] flex items-center justify-between px-4 py-3 rounded-[12px] bg-orange-50 border border-orange-200 text-sm">
              <span className="text-orange-800 font-medium flex items-center gap-2">
                <FileText className="w-4 h-4" />
                询价篮：{inquiryItems.length} 个产品待询价
              </span>
              <button
                onClick={() => setOpenModal('inquiry')}
                className="h-8 px-3 rounded-lg bg-orange-500 text-white text-xs font-semibold hover:bg-orange-600"
              >
                去提交询价
              </button>
            </div>
          )}
          {cartItems.length > 0 && (
            <div className="flex-1 min-w-[260px] flex items-center justify-between px-4 py-3 rounded-[12px] bg-blue-50 border border-blue-200 text-sm">
              <span className="text-blue-800 font-medium flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" />
                购物车：{cartItems.reduce((s, i) => s + i.quantity, 0)} 件商品 | 合计 ¥{cartTotalAmount.toFixed(2)}
              </span>
              <button
                onClick={() => setOpenModal('cart')}
                className="h-8 px-3 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
              >
                去结算
              </button>
            </div>
          )}
        </div>
      )}

      {/* Toolbar — exact 16px count, 32px smart btn, 180x36 sort, 140x36 pagesize, 36x32 view btns */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-base leading-6 text-gray-700">
            找到 <strong className="text-blue-600 font-semibold">{filteredProducts.length}</strong> 个符合条件的产品
          </span>

          {config.stepWizard.mode === 'both' &&
            config.featureFlags.enableSmartSelection &&
            config.stepWizard.enabled && (
            <button
              onClick={() => setActiveMainView('smart-wizard')}
              className="h-8 px-2.5 rounded-lg text-sm font-medium bg-white text-blue-600 border border-blue-200 hover:bg-blue-50 flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" /> 智能选型
            </button>
          )}

          {activeFilterCount > 0 && (
            <>
              <button
                onClick={resetFilters}
                className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg text-sm bg-red-50 text-red-600 hover:bg-red-100"
              >
                <X className="w-3.5 h-3.5" /> 清除全部 ({activeFilterCount})
              </button>
              {config.featureFlags.enableSavedFilters &&
                (savePlanInput ? (
                  <div className="inline-flex items-center gap-1">
                    <input
                      type="text"
                      value={planName}
                      onChange={(e) => setPlanName(e.target.value)}
                      placeholder="输入方案名称"
                      className="h-8 px-2.5 text-sm border border-blue-300 rounded-lg w-36 outline-none"
                    />
                    <button
                      onClick={() => {
                        saveCurrentFilterPlan(planName);
                        setPlanName('');
                        setSavePlanInput(false);
                      }}
                      className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setSavePlanInput(true)}
                    className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg text-sm bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                  >
                    <BookmarkPlus className="w-4 h-4" /> 保存筛选
                  </button>
                ))}
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <ArrowUpDown className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-[180px] h-9 pl-9 pr-3 text-sm border border-gray-200 rounded-lg bg-gray-50 hover:bg-white text-gray-700 outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="w-[140px] h-9 px-3 text-sm border border-gray-200 rounded-lg bg-gray-50 hover:bg-white text-gray-700 outline-none"
          >
            {[12, 24, 48, 96].map((n) => (
              <option key={n} value={n}>
                每页 {n} 个
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            {VIEW_MODE_META.filter((v) => config.layout.enabledViewModes.includes(v.id)).map((v) => {
              const Icon = v.icon;
              const active = viewMode === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => setViewMode(v.id)}
                  title={v.label}
                  className={`w-9 h-8 rounded-lg flex items-center justify-center transition-colors ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Cascade On-Complete Query Gate vs Empty State vs Product Views */}
      {(() => {
        const cascadeCfg = config.deepConfig.filterCascade;
        const activeChains = cascadeCfg.enabled
          ? cascadeCfg.chains.filter((c) => c.enabled && c.fieldKeys.length >= 2)
          : [];
        const cascadeDone = isCascadeSelectionComplete(cascadeCfg, filters);
        const waitingForCascade =
          activeChains.length > 0 &&
          cascadeCfg.queryTrigger === 'on-complete' &&
          !cascadeDone &&
          !cascadeManualUnlocked;

        if (waitingForCascade) {
          const primaryChain = activeChains[0];
          const getLabel = (k: string) =>
            k === 'series'
              ? '所属分类'
              : config.deepConfig.filterFields.find((f) => f.key === k)?.label ?? k;
          const formatSelectedVals = (k: string, vals: string[]) => {
            if (k === 'series') {
              return vals
                .map((id) => findCategoryNode(id)?.name ?? config.series.find((s) => s.id === id)?.name ?? id)
                .join(' / ');
            }
            return vals.join(' / ');
          };
          return (
            <div className="bg-white rounded-[14px] border border-blue-200 p-10 text-center space-y-5 shadow-xs">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#2563eb] flex items-center justify-center mx-auto">
                <GitBranch className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h4 className="text-base font-bold text-gray-900">
                  请按级联顺序选择筛选条件以查询精准产品
                </h4>
                <p className="text-sm text-gray-500">
                  当前已开启「{primaryChain.name}」级联查询，选定上级后将自动返回下级有效可选项
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                {primaryChain.fieldKeys.map((fk, idx) => {
                  const vals = getSelectedForField(filters, fk);
                  const done = vals.length > 0;
                  return (
                    <React.Fragment key={fk}>
                      <div
                        className={`px-3 py-2 rounded-xl border text-xs flex items-center gap-2 ${
                          done
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 font-semibold'
                            : 'border-gray-200 bg-gray-50 text-gray-600'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            done ? 'bg-emerald-600 text-white' : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {done ? '✓' : idx + 1}
                        </span>
                        <span>
                          {getLabel(fk)}
                          {done ? `：${formatSelectedVals(fk, vals)}` : '（待选）'}
                        </span>
                      </div>
                      {idx < primaryChain.fieldKeys.length - 1 && (
                        <ArrowRight className="w-4 h-4 text-gray-300" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setCascadeManualUnlocked(true)}
                  className="h-9 px-5 rounded-lg text-sm font-medium text-white inline-flex items-center gap-1.5 shadow-xs hover:opacity-95"
                  style={{ backgroundColor: config.style.primaryColor }}
                >
                  <SearchCheck className="w-4 h-4" />
                  直接查看当前已匹配的 {filteredProducts.length} 款产品
                </button>
              </div>
            </div>
          );
        }

        return visibleProducts.length === 0 ? (
          <div className="bg-white rounded-[14px] border border-gray-200 p-12 text-center">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h4 className="text-base font-semibold text-gray-800">暂无符合当前筛选条件的继电器</h4>
            <p className="text-sm text-gray-500 mt-1 mb-4">
              请尝试放宽电流/价格范围，或清除部分筛选条件重新查询
            </p>
            <button
              onClick={resetFilters}
              className="h-9 px-4 rounded-lg text-sm font-medium text-white"
              style={{ backgroundColor: config.style.primaryColor }}
            >
              重置所有筛选条件
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {visibleProducts.map(renderGridCard)}
          </div>
        ) : viewMode === 'list' ? (
          renderListView()
        ) : viewMode === 'card' ? (
          renderCardView()
        ) : viewMode === 'table-standard' ? (
          renderTable(false)
        ) : (
          renderTable(true)
        );
      })()}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            disabled={safePage <= 1}
            onClick={() => setCurrentPage(safePage - 1)}
            className="h-9 px-3.5 rounded-lg text-sm border border-gray-200 bg-white disabled:opacity-40"
          >
            上一页
          </button>
          <span className="text-sm text-gray-600">
            第 {safePage} / {totalPages} 页
          </span>
          <button
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage(safePage + 1)}
            className="h-9 px-3.5 rounded-lg text-sm border border-gray-200 bg-white disabled:opacity-40"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
};
