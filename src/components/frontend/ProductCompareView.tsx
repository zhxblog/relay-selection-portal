import React, { useState } from 'react';
import { ArrowLeft, Trash2, Printer, X, FileText, ShoppingCart, ZoomIn, Image as ImageIcon } from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';
import { RelayProduct } from '../../types';
import { ProductThumbnail } from './ProductThumbnail';

const RADAR_COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6'];

function getFieldTextValue(p: RelayProduct, key: string): string {
  switch (key) {
    case 'model':
      return p.model;
    case 'description':
      return p.description;
    case 'brand':
      return p.brand;
    case 'seriesName':
      return p.seriesName;
    case 'price':
      return `¥${p.price}`;
    case 'coilVoltage':
      return p.coilVoltage;
    case 'contactConfig':
      return p.contactConfig;
    case 'ratedCurrent':
      return `${p.ratedCurrent}A`;
    case 'ratedVoltage':
      return p.ratedVoltage;
    case 'mountType':
      return p.mountType;
    case 'operatingTemp':
      return p.operatingTemp;
    case 'coilPower':
      return `${p.coilPower}W`;
    case 'mechanicalLife':
      return p.mechanicalLife;
    case 'electricalLife':
      return p.electricalLife;
    case 'dimensions':
      return p.dimensions;
    case 'certifications':
      return p.certifications.join(', ');
    case 'stock':
      return `有货 (${p.stock})`;
    default:
      return '-';
  }
}

export const ProductCompareView: React.FC = () => {
  const { config, showToast } = useSystemConfig();
  const {
    products,
    compareIds,
    toggleCompare,
    clearCompare,
    setActiveMainView,
    addToInquiry,
    addToCart,
    setDetailProductId,
  } = useCommerce();

  const [lightbox, setLightbox] = useState<{ title: string; productId: string; isCustom: boolean } | null>(
    null
  );

  const items = products.filter((p) => compareIds.includes(p.id));
  const cmpCfg = config.touchpointConfigs.compare;
  const activeFields = [...cmpCfg.fields]
    .filter((f) => f.enabled)
    .sort((a, b) => a.order - b.order);

  // Radar Chart math (5 axes)
  const axes = ['电流能力', '性价比', '库存保障', '认证齐全', '用户口碑'];
  const cx = 140;
  const cy = 125;
  const radius = 85;
  const getPoint = (axisIdx: number, ratio: number) => {
    const angle = (Math.PI * 2 * axisIdx) / axes.length - Math.PI / 2;
    return [cx + Math.cos(angle) * radius * ratio, cy + Math.sin(angle) * radius * ratio];
  };

  const scoreFor = (p: RelayProduct) => [
    Math.min(1, (p.ratedCurrent / 60) * 0.8 + 0.2),
    Math.min(1, Math.max(0.25, 1 - p.price / 200)),
    Math.min(1, (p.stock / 5000) * 0.7 + 0.3),
    Math.min(1, p.certifications.length / 5),
    Math.min(1, p.rating / 5),
  ];

  return (
    <div className="bg-white rounded-[14px] border border-gray-200 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            产品对比 ({items.length}/{config.businessParams.maxCompareCount})
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            黄色高亮行表示型号间存在参数差异 · 支持后台配置表头主图与自定义图片对比行（点击图片可放大比对）
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveMainView('catalog')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs border border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> 返回列表
          </button>
          <button
            onClick={() => {
              clearCompare();
              setActiveMainView('catalog');
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs border border-red-200 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="w-3.5 h-3.5" /> 清除所有
          </button>
          <button
            onClick={() => {
              showToast('正在准备对比报告打印 / 导出 PDF', 'info');
              window.print();
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-white font-semibold"
            style={{ backgroundColor: config.style.primaryColor }}
          >
            <Printer className="w-3.5 h-3.5" /> 导出PDF
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="p-12 text-center text-sm text-gray-500">暂无对比产品，请返回列表勾选对比。</div>
      ) : (
        <div className="p-5 space-y-6">
          {/* Radar Chart */}
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 flex flex-col md:flex-row items-center justify-around gap-6">
            <div>
              <h3 className="text-sm font-bold text-gray-900 mb-2">关键参数对比雷达图</h3>
              <div className="space-y-1.5">
                {items.map((p, idx) => (
                  <div key={p.id} className="flex items-center gap-2 text-xs">
                    <span
                      className="w-3 h-3 rounded-sm inline-block"
                      style={{ backgroundColor: RADAR_COLORS[idx % RADAR_COLORS.length] }}
                    />
                    <span className="font-semibold text-gray-800">{p.model}</span>
                    <span className="text-gray-400">({p.brand})</span>
                  </div>
                ))}
              </div>
            </div>

            <svg width="280" height="250" viewBox="0 0 280 250">
              {[0.25, 0.5, 0.75, 1].map((r) => (
                <polygon
                  key={r}
                  points={axes.map((_, i) => getPoint(i, r).join(',')).join(' ')}
                  fill="none"
                  stroke="#CBD5E1"
                  strokeWidth="1"
                />
              ))}
              {axes.map((label, i) => {
                const [x, y] = getPoint(i, 1);
                const [lx, ly] = getPoint(i, 1.22);
                return (
                  <g key={label}>
                    <line x1={cx} y1={cy} x2={x} y2={y} stroke="#E2E8F0" strokeWidth="1" />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="11"
                      fill="#475569"
                      fontWeight="600"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}
              {items.map((p, idx) => {
                const scores = scoreFor(p);
                const color = RADAR_COLORS[idx % RADAR_COLORS.length];
                return (
                  <polygon
                    key={p.id}
                    points={scores.map((s, i) => getPoint(i, s).join(',')).join(' ')}
                    fill={color}
                    fillOpacity="0.18"
                    stroke={color}
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
          </div>

          {/* Comparison Table (Driven 100% by config.touchpointConfigs.compare) */}
          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="p-3.5 text-left font-bold text-gray-700 w-40 align-middle">
                    对比项
                  </th>
                  {items.map((p) => (
                    <th key={p.id} className="p-3.5 text-left min-w-[210px] border-l border-gray-200 align-top">
                      <div className="flex justify-end mb-1">
                        <button
                          onClick={() => toggleCompare(p.id)}
                          title="移出对比"
                          className="text-gray-400 hover:text-red-500"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Fixed Header Image ABOVE Title: empty & no placeholder if unconfigured */}
                      {Boolean(
                        cmpCfg.headerImageFieldKey !== undefined
                          ? cmpCfg.headerImageFieldKey
                          : cmpCfg.showHeaderImage
                          ? 'productImage'
                          : ''
                      ) && (
                        <div
                          onClick={() =>
                            setLightbox({ title: '产品主图', productId: p.id, isCustom: false })
                          }
                          className={`group relative rounded-lg overflow-hidden border border-gray-200 bg-white mb-2.5 cursor-pointer mx-auto ${
                            cmpCfg.headerImageRatio === '1:1'
                              ? 'w-28 h-28'
                              : 'w-full h-28'
                          }`}
                        >
                          <ProductThumbnail product={p} compact />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                            <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </div>
                      )}

                      {/* Fixed Header Title: empty & no placeholder if unconfigured */}
                      {(() => {
                        const titleKey =
                          cmpCfg.headerTitleFieldKey !== undefined
                            ? cmpCfg.headerTitleFieldKey
                            : 'model';
                        if (!titleKey) return null;
                        return (
                          <button
                            onClick={() => setDetailProductId(p.id)}
                            className="font-bold text-sm text-blue-600 hover:underline block text-center w-full mb-2.5"
                          >
                            {getFieldTextValue(p, titleKey)}
                          </button>
                        );
                      })()}

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => addToInquiry(p.id)}
                          className="flex-1 py-1.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200 font-medium flex items-center justify-center gap-1 hover:bg-orange-100"
                        >
                          <FileText className="w-3 h-3" /> 询价
                        </button>
                        <button
                          onClick={() => addToCart(p.id, 1)}
                          className="flex-1 py-1.5 rounded-md text-white font-medium flex items-center justify-center gap-1"
                          style={{ backgroundColor: config.style.primaryColor }}
                        >
                          <ShoppingCart className="w-3 h-3" /> 加购
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {activeFields.map((field) => {
                  if (field.fieldType === 'image') {
                    return (
                      <tr key={field.id} className="bg-purple-50/25">
                        <td className="p-3.5 font-semibold text-gray-800 align-middle">
                          <div className="flex items-center gap-1.5">
                            <ImageIcon className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                            <span>{field.alias.trim() || field.label}</span>
                          </div>
                          <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 text-[10px]">
                            点击放大比对
                          </span>
                        </td>
                        {items.map((p) => (
                          <td key={p.id} className="p-3.5 border-l border-gray-100">
                            <div
                              onClick={() =>
                                setLightbox({
                                  title: field.alias.trim() || field.label,
                                  productId: p.id,
                                  isCustom: true,
                                })
                              }
                              className="group relative rounded-lg border border-purple-200/80 bg-white p-2 cursor-pointer hover:border-purple-400 transition-all"
                            >
                              <div className="h-24 rounded overflow-hidden bg-slate-50 flex items-center justify-center relative">
                                <ProductThumbnail product={p} compact />
                                <div className="absolute inset-0 bg-purple-900/0 group-hover:bg-purple-900/30 transition-colors flex items-center justify-center">
                                  <span className="px-2 py-1 rounded bg-white/95 text-purple-700 text-[10px] font-semibold opacity-0 group-hover:opacity-100 flex items-center gap-1 shadow">
                                    <ZoomIn className="w-3 h-3" /> 大图比对
                                  </span>
                                </div>
                              </div>
                              <div className="mt-1.5 text-[11px] text-gray-500 flex items-center justify-between">
                                <span className="truncate">{p.model} · {field.alias.trim() || field.label}</span>
                                <span className="text-purple-600 font-medium flex-shrink-0">
                                  {p.dimensions.split('×')[0]}mm
                                </span>
                              </div>
                            </div>
                          </td>
                        ))}
                      </tr>
                    );
                  }

                  const vals = items.map((p) => getFieldTextValue(p, field.key));
                  const hasDiff = items.length > 1 && new Set(vals).size > 1;
                  return (
                    <tr key={field.id} className={hasDiff ? 'bg-amber-50/70' : 'bg-white'}>
                      <td className="p-3.5 font-semibold text-gray-700">
                        {field.alias.trim() || field.label}
                        {hasDiff && (
                          <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900">
                            差异
                          </span>
                        )}
                      </td>
                      {vals.map((v, i) => (
                        <td
                          key={i}
                          className="p-3.5 border-l border-gray-100 text-gray-800 font-medium"
                        >
                          {v}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Multi-Model Side-by-Side Image Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[80] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <div className="flex items-center gap-2 font-bold text-sm text-gray-900">
                <ImageIcon className="w-4 h-4 text-blue-600" />
                <span>多型号图片同屏对比：{lightbox.title}</span>
              </div>
              <button
                onClick={() => setLightbox(null)}
                className="p-1.5 rounded-lg hover:bg-gray-200 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[75vh] overflow-y-auto">
              {items.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-xl border-2 p-4 space-y-2 ${
                    p.id === lightbox.productId
                      ? 'border-blue-500 bg-blue-50/30'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <strong className="text-sm text-gray-900">{p.model}</strong>
                    <span className="text-gray-500">
                      {p.brand} · {p.dimensions}
                    </span>
                  </div>
                  <div className="h-56 rounded-lg bg-[#f5f6f8] border border-gray-100 overflow-hidden">
                    <ProductThumbnail product={p} compact />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
