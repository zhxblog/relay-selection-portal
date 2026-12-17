import React, { useState } from 'react';
import {
  X,
  Star,
  Download,
  FileText,
  Package,
  ShoppingCart,
  Heart,
  GitCompare,
  Globe,
  ThumbsUp,
  CheckCircle2,
  ShieldCheck,
  ExternalLink,
  Clock,
  Award,
  Zap,
  Calculator,
  Headphones,
  Users,
} from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';
import { CurrencyCode } from '../../types';
import { ProductThumbnail } from './ProductThumbnail';

const CURRENCY_SYMBOL: Record<CurrencyCode, string> = {
  CNY: '¥',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

interface Props {
  onOpenTouchpointPortal?: (touchpointId: string) => void;
}

export const ProductDetailModal: React.FC<Props> = ({ onOpenTouchpointPortal }) => {
  const { config, showToast } = useSystemConfig();
  const {
    products,
    detailProductId,
    setDetailProductId,
    addToInquiry,
    addToSample,
    addToCart,
    toggleFavorite,
    favoriteIds,
    toggleCompare,
    compareIds,
    setCsOpen,
  } = useCommerce();

  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'trade' | 'reviews' | 'docs'>(
    'overview'
  );
  const [currency, setCurrency] = useState<CurrencyCode>('CNY');
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  if (!detailProductId) return null;
  const product = products.find((p) => p.id === detailProductId);
  if (!product) return null;

  const dm = config.layout.detailModal;
  const sizeClass =
    dm.size === 'md'
      ? 'max-w-3xl'
      : dm.size === 'lg'
      ? 'max-w-4xl'
      : dm.size === 'full'
      ? 'max-w-[96vw]'
      : 'max-w-5xl';

  const rate = config.businessParams.currencyRates[currency];
  const sym = CURRENCY_SYMBOL[currency];
  const fmtPrice = (cny: number) => `${sym}${(cny * rate).toFixed(2)}`;
  const strikePrice = fmtPrice(product.price * 1.2);

  const enabledTouchpoints = config.touchpoints.filter((t) => t.enabled);

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div
        className={`bg-white rounded-2xl shadow-2xl w-full ${sizeClass} max-h-[92vh] flex flex-col overflow-hidden`}
      >
        {/* Top Header — Exact match to prototype */}
        <div className="px-6 pt-5 pb-4 border-b border-gray-100 bg-white space-y-2.5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{product.model}</h1>

              {/* Brand + Recommended + Stock */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-gray-700 text-sm">{product.brand}</span>
                {product.recommended && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold bg-amber-500 text-white">
                    <Star className="w-3 h-3 fill-white" /> 官方推荐
                  </span>
                )}
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-medium border border-emerald-300 bg-emerald-50 text-emerald-700">
                  <CheckCircle2 className="w-3 h-3" /> 现货供应
                </span>
              </div>

              {/* Stars & Reviews */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                <div className="flex items-center text-amber-400">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i <= Math.round(product.rating) ? 'fill-amber-400' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <strong className="text-gray-900">{product.rating}</strong>
                <span>{product.reviewCount} 条评价</span>
                <span className="text-gray-300">|</span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-gray-400" /> 328 人已购买
                </span>
              </div>

              {/* 3 Trust Pills */}
              <div className="flex flex-wrap items-center gap-2 text-xs pt-0.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-blue-200 bg-blue-50/70 text-blue-700 font-medium">
                  <Clock className="w-3.5 h-3.5" /> 当天发货
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-emerald-200 bg-emerald-50/70 text-emerald-700 font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" /> {config.businessParams.tradeTerms.warrantyMonths}个月质保
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-purple-200 bg-purple-50/70 text-purple-700 font-medium">
                  <Award className="w-3.5 h-3.5" /> 全球认证
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => showToast(`已复制 ${product.model} 独立详情链接`, 'info')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100"
              >
                <ExternalLink className="w-3.5 h-3.5" /> 新窗口打开
              </button>
              <button
                onClick={() => setDetailProductId(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 6 Quick-Jump Anchor Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-gray-100 text-xs text-gray-600">
            {[
              { label: '技术规格', icon: FileText, tab: 'specs' as const },
              { label: '产品特点', icon: Star, tab: 'overview' as const },
              { label: '应用领域', icon: Zap, tab: 'overview' as const },
              { label: '产品认证', icon: Award, tab: 'docs' as const },
              { label: 'FOB计算器', icon: Calculator, tab: 'trade' as const },
              { label: '用户评价', icon: ThumbsUp, tab: 'reviews' as const },
            ].map((a) => {
              const Icon = a.icon;
              return (
                <button
                  key={a.label}
                  onClick={() => setActiveTab(a.tab)}
                  className="inline-flex items-center gap-1.5 hover:text-blue-600 font-medium transition-colors"
                >
                  <Icon className="w-3.5 h-3.5 text-gray-400" />
                  <span>{a.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Media Gallery: Main Image + 4 Vertical Thumbnails on Right (Exact match) */}
          {dm.showGallery && (
            <div className="grid grid-cols-12 gap-3.5">
              <div className="col-span-10 relative rounded-xl border border-gray-200 bg-[#f7f8fa] h-[340px] overflow-hidden flex items-center justify-center">
                <ProductThumbnail product={product} compact />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-800/80 text-white text-xs font-semibold">
                  {activeImgIdx + 1} / 4
                </span>
              </div>
              <div className="col-span-2 flex flex-col gap-2.5 h-[340px]">
                {[0, 1, 2, 3].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImgIdx(idx)}
                    aria-label={`${product.model} 缩略图 ${idx + 1}`}
                    className={`flex-1 rounded-xl border-2 overflow-hidden bg-[#f7f8fa] transition-all ${
                      activeImgIdx === idx
                        ? 'border-blue-600 shadow-sm'
                        : 'border-gray-200 hover:border-blue-300 opacity-80'
                    }`}
                  >
                    <ProductThumbnail product={product} compact />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bulk Pricing & Currency Card — Exact match to prototype */}
          <div className="rounded-xl border border-amber-200 bg-gradient-to-b from-amber-50/30 to-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-gray-900">批量采购优惠价</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500 text-white">
                    节省高达20%
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  采购数量越多，单价越优惠。立即询价获取专属批量采购方案！
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">货币:</span>
                <div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg">
                  {(['CNY', 'USD', 'EUR', 'GBP'] as CurrencyCode[]).map((c) => (
                    <button
                      key={c}
                      onClick={() => setCurrency(c)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                        currency === c ? 'bg-blue-600 text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {product.priceTiers.map((t, idx) => (
                <div
                  key={t.label}
                  className={`relative rounded-xl border p-3.5 text-center transition-all ${
                    idx === 1
                      ? 'border-amber-400 bg-amber-50/40 shadow-xs'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  {idx === 1 && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                      推荐
                    </span>
                  )}
                  <div className="text-xs text-gray-500">{t.label} 件</div>
                  <div className="text-lg font-bold text-blue-600 mt-1">{fmtPrice(t.unitPrice)}</div>
                  <div className="text-[11px] text-gray-400 mt-0.5">单价 / 件</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-100">
              <div className="flex items-baseline gap-2.5 text-xs">
                <span className="text-2xl font-bold text-blue-600">{fmtPrice(product.price)}</span>
                <span className="line-through text-gray-400">{strikePrice}</span>
                <span className="px-2 py-0.5 rounded bg-red-50 text-red-600 font-semibold">限时特惠</span>
                <span className="text-gray-500">库存: 有货 ({product.stock.toLocaleString()} 件)</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => showToast(`正在下载 ${product.model} 产品规格书 PDF`, 'info')}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium"
                >
                  <FileText className="w-3.5 h-3.5" /> PDF
                </button>
                <button
                  onClick={() => toggleFavorite(product.id)}
                  className={`p-2 rounded-lg border ${
                    favoriteIds.includes(product.id)
                      ? 'bg-red-50 border-red-300 text-red-500'
                      : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${favoriteIds.includes(product.id) ? 'fill-current' : ''}`} />
                </button>
                <button
                  onClick={() => setCsOpen(true)}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium"
                >
                  <Headphones className="w-3.5 h-3.5" /> 客服
                </button>
                <button
                  onClick={() => addToInquiry(product.id)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-orange-500 text-white hover:bg-orange-600"
                >
                  立即询价 / 获取报价
                </button>
                <button
                  onClick={() => addToSample(product.id)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-purple-600 text-white hover:bg-purple-700"
                >
                  <Package className="w-3.5 h-3.5" /> 申请样品测试
                </button>
                <button
                  onClick={() => addToCart(product.id, 1)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white"
                  style={{ backgroundColor: config.style.primaryColor }}
                >
                  <ShoppingCart className="w-3.5 h-3.5" /> 加入购物车
                </button>
              </div>
            </div>
          </div>

          {/* Value Touchpoint Action Grid (Driven by Admin Tab 4) */}
          <div className="bg-gray-50/70 rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-gray-800">
                全部增值服务与价值触点（当前后台启用 {enabledTouchpoints.length} 项）
              </span>
              <button
                onClick={() => toggleCompare(product.id)}
                className="text-xs text-blue-600 hover:underline font-medium flex items-center gap-1"
              >
                <GitCompare className="w-3.5 h-3.5" />
                {compareIds.includes(product.id) ? '已加入产品对比' : '加入产品对比'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {enabledTouchpoints.map((tp) => (
                <button
                  key={tp.id}
                  onClick={() => {
                    if (tp.id === 'live-chat') {
                      setCsOpen(true);
                    } else if (tp.id === 'inquiry') {
                      addToInquiry(product.id);
                    } else if (tp.id === 'sample') {
                      addToSample(product.id);
                    } else if (tp.id === 'cart') {
                      addToCart(product.id, 1);
                    } else if (tp.developed && onOpenTouchpointPortal) {
                      onOpenTouchpointPortal(tp.id);
                    } else {
                      showToast(`已打开服务：${tp.name}`, 'info');
                    }
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs bg-white hover:bg-blue-50 hover:text-blue-700 hover:border-blue-300 text-gray-700 border border-gray-200 transition-colors"
                >
                  <span>{tp.name}</span>
                  {tp.developed && <ExternalLink className="w-3 h-3 opacity-50" />}
                </button>
              ))}
            </div>
          </div>

          {/* 5 Detail Tabs */}
          <div className="border-b border-gray-200 flex gap-6 overflow-x-auto">
            {[
              { id: 'overview', label: '产品总览' },
              { id: 'specs', label: '技术规格' },
              { id: 'trade', label: '国际贸易' },
              { id: 'reviews', label: `用户评价 (${product.reviewCount})` },
              { id: 'docs', label: `资料下载 (${product.documents.length})` },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`pb-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === t.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab Panels */}
          {activeTab === 'overview' && (
            <div className="space-y-4">
              {dm.showDescription && (
                <p className="text-sm text-gray-700 leading-relaxed">{product.description}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {product.features.map((f) => (
                  <span key={f} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-blue-50 text-blue-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {f}
                  </span>
                ))}
                {product.certifications.map((c) => (
                  <span key={c} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs bg-emerald-50 text-emerald-700 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" /> {c} 认证
                  </span>
                ))}
              </div>
              {dm.showSpecs && (
                <div className={`grid gap-3 ${dm.specColumns === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                  {[
                    ['线圈电压', product.coilVoltage],
                    ['触点配置', product.contactConfig],
                    ['额定电流', `${product.ratedCurrent}A`],
                    ['额定电压', product.ratedVoltage],
                    ['安装类型', product.mountType],
                    ['工作温度', product.operatingTemp],
                  ].map(([k, v]) => (
                    <div key={k} className="p-3 rounded-lg bg-gray-50 border border-gray-100 flex justify-between text-xs">
                      <span className="text-gray-500">{k}</span>
                      <span className="font-semibold text-gray-900">{v}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="space-y-5">
              <div className={`grid gap-2.5 ${dm.specColumns === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                {[
                  ['线圈电压', product.coilVoltage],
                  ['触点配置', product.contactConfig],
                  ['额定电流', `${product.ratedCurrent}A`],
                  ['额定电压', product.ratedVoltage],
                  ['安装类型', product.mountType],
                  ['工作温度', product.operatingTemp],
                  ['机械寿命', product.mechanicalLife],
                  ['电气寿命', product.electricalLife],
                  ['触点材料', product.contactMaterial],
                  ['外形尺寸', product.dimensions],
                  ['产品重量', product.weight],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between p-3 rounded-lg bg-gray-50 text-xs">
                    <span className="text-gray-500">{k}</span>
                    <span className="font-semibold text-gray-900">{v}</span>
                  </div>
                ))}
              </div>

              <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100">
                <h4 className="text-sm font-bold text-gray-900 mb-3">安装与使用说明</h4>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                  {[
                    ['1. 安装前检查', '核对线圈额定电压与极性，检查引脚无氧化变形'],
                    ['2. 安装方式', `按 ${product.mountType} 规范定位，波峰焊温度 ≤ 260°C (5s)`],
                    ['3. 接线连接', '感性负载建议并联续流二极管或 RC 吸收回路'],
                    ['4. 测试验证', '施加额定线圈电压测试吸合/释放响应与接触电阻'],
                  ].map(([t, d]) => (
                    <div key={t} className="bg-white p-3 rounded-lg border border-blue-100">
                      <div className="font-bold text-blue-700 mb-1">{t}</div>
                      <p className="text-gray-600 leading-relaxed">{d}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'trade' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <h4 className="font-bold text-gray-900 flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-blue-600" /> International Shipping Options
                </h4>
                <ul className="space-y-1.5 text-gray-600">
                  <li>• <strong>DHL Express</strong>: 3-5 business days (door-to-door)</li>
                  <li>• <strong>FedEx Priority</strong>: 4-6 business days</li>
                  <li>• <strong>Air Freight</strong>: 7-10 days (from $15/kg)</li>
                  <li>• <strong>Sea Freight</strong>: 25-35 days (from $5/kg)</li>
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <h4 className="font-bold text-gray-900">Trade Terms & Conditions</h4>
                <ul className="space-y-1.5 text-gray-600">
                  <li>• MOQ: <strong>{config.businessParams.tradeTerms.moq} pcs</strong></li>
                  <li>• Lead Time: <strong>{config.businessParams.tradeTerms.leadTime}</strong></li>
                  <li>• Payment: {config.businessParams.tradeTerms.paymentTerms}</li>
                  <li>• Port: {config.businessParams.tradeTerms.port}</li>
                  <li>• Warranty: {config.businessParams.tradeTerms.warrantyMonths} months · OEM/ODM supported</li>
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2">
                <h4 className="font-bold text-gray-900">Export Packaging Details</h4>
                <ul className="space-y-1.5 text-gray-600">
                  <li>• Inner Box: 50 pcs/box (anti-static tray)</li>
                  <li>• Master Carton: 500 pcs/carton (60×40×35 cm)</li>
                  <li>• Weight: 15.5 kg gross / 14.0 kg net</li>
                  <li>• 20&apos;GP: 10,000 pcs · 40&apos;HQ: 25,000 pcs</li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <div className="flex items-center gap-6 p-4 rounded-xl bg-amber-50/70 border border-amber-100">
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-600">{product.rating}</div>
                  <div className="flex items-center justify-center text-amber-500 my-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <div className="text-xs text-gray-500">{product.reviewCount} 条评价</div>
                </div>
                <div className="flex-1 text-xs text-gray-600">
                  96% 采购与研发工程师推荐该型号，批次一致性、交期履约率与技术资料完整度获高分好评。
                </div>
              </div>
              <div className="space-y-3">
                {product.reviews.map((r) => (
                  <div key={r.id} className="p-4 rounded-xl border border-gray-200 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-900">
                        {r.author} <span className="font-normal text-gray-400">· {r.company}</span>
                      </span>
                      <span className="text-gray-400">{r.date}</span>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed">{r.content}</p>
                    <button
                      onClick={() => showToast('感谢您的反馈！', 'success')}
                      className="inline-flex items-center gap-1 text-[11px] text-gray-500 hover:text-blue-600"
                    >
                      <ThumbsUp className="w-3 h-3" /> 有帮助 ({r.helpful})
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'docs' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {product.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-gray-200 hover:border-blue-300 transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{doc.title}</div>
                    <div className="text-xs text-gray-500 mt-0.5">
                      {doc.format} · {doc.size} · {doc.category}
                    </div>
                  </div>
                  <button
                    onClick={() => showToast(`开始下载 ${doc.title} (${doc.format})`, 'success')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100"
                  >
                    <Download className="w-3.5 h-3.5" /> 下载
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
