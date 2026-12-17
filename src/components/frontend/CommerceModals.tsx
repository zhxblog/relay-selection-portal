import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, CheckCircle2, Heart, Bookmark, ShoppingCart, Package, FileText } from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';

export const CommerceModals: React.FC = () => {
  const { config, showToast } = useSystemConfig();
  const {
    products,
    openModal,
    setOpenModal,
    inquiryItems,
    updateInquiryQty,
    updateInquiryNote,
    removeFromInquiry,
    clearInquiry,
    sampleItems,
    updateSampleQty,
    updateSampleNote,
    removeFromSample,
    clearSample,
    cartItems,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartTotalAmount,
    favoriteIds,
    toggleFavorite,
    addToCart,
    toggleCompare,
    savedPlans,
    applyFilterPlan,
    deleteFilterPlan,
    setDetailProductId,
    addInquiryRecord,
    addSampleRecord,
  } = useCommerce();

  const [step, setStep] = useState<'list' | 'form'>('list');
  const [form, setForm] = useState({
    company: '',
    contact: '',
    email: '',
    phone: '',
    address: '',
  });

  if (!openModal) return null;

  const closeAll = () => {
    setStep('list');
    setOpenModal(null);
  };

  const submitForm = (kind: 'inquiry' | 'sample' | 'cart') => {
    if (kind !== 'cart' && (!form.company.trim() || !form.contact.trim() || !form.phone.trim())) {
      showToast('请完整填写必填联系信息', 'warning');
      return;
    }
    if (kind === 'inquiry') {
      addInquiryRecord({
        company: form.company,
        contact: form.contact,
        email: form.email,
        phone: form.phone,
      });
      clearInquiry();
      showToast('询价请求已提交！已同步至后台「提交询价表单」', 'success');
    } else if (kind === 'sample') {
      addSampleRecord({
        company: form.company,
        contact: form.contact,
        email: form.email,
        phone: form.phone,
        address: form.address,
      });
      clearSample();
      showToast('样品申请已提交！已同步至后台「样品申请表单」', 'success');
    } else {
      clearCart();
      showToast('演示订单已提交成功！', 'success');
    }
    closeAll();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-2 font-bold text-gray-900">
            {openModal === 'inquiry' && (
              <>
                <FileText className="w-5 h-5 text-orange-500" />
                <span>{step === 'form' ? '提交询价请求 (步骤 2/2)' : `询价篮 (${inquiryItems.length})`}</span>
              </>
            )}
            {openModal === 'sample' && (
              <>
                <Package className="w-5 h-5 text-purple-600" />
                <span>{step === 'form' ? '提交样品申请 (步骤 2/2)' : `样品申请 (${sampleItems.length})`}</span>
              </>
            )}
            {openModal === 'cart' && (
              <>
                <ShoppingCart className="w-5 h-5 text-blue-600" />
                <span>{step === 'form' ? '确认订单' : `购物车 (${cartItems.length})`}</span>
              </>
            )}
            {openModal === 'favorites' && (
              <>
                <Heart className="w-5 h-5 text-red-500" />
                <span>我的收藏夹 ({favoriteIds.length})</span>
              </>
            )}
            {openModal === 'saved-filters' && (
              <>
                <Bookmark className="w-5 h-5 text-indigo-600" />
                <span>
                  我的筛选方案 ({savedPlans.length}/{config.businessParams.maxSavedFilterPlans})
                </span>
              </>
            )}
          </div>
          <button onClick={closeAll} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {/* INQUIRY */}
          {openModal === 'inquiry' && step === 'list' && (
            <>
              <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 text-xs text-orange-800">
                {config.copy.inquiryPromiseText}
              </div>
              {inquiryItems.length === 0 ? (
                <p className="text-center text-sm text-gray-500 py-10">询价篮为空，请先从产品列表添加型号。</p>
              ) : (
                inquiryItems.map((item) => {
                  const p = products.find((x) => x.id === item.productId);
                  if (!p) return null;
                  return (
                    <div key={item.productId} className="p-3.5 rounded-xl border border-gray-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold text-sm text-gray-900">{p.model}</div>
                          <div className="text-xs text-gray-500">{p.brand} · 参考价 ¥{p.price}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateInquiryQty(p.id, item.quantity - 10)}
                            className="p-1 rounded border border-gray-200 hover:bg-gray-50"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => updateInquiryQty(p.id, Number(e.target.value))}
                            className="w-16 text-center text-xs border border-gray-200 rounded py-1"
                          />
                          <button
                            onClick={() => updateInquiryQty(p.id, item.quantity + 10)}
                            className="p-1 rounded border border-gray-200 hover:bg-gray-50"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => removeFromInquiry(p.id)}
                            className="p-1 text-gray-400 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={item.note ?? ''}
                        onChange={(e) => updateInquiryNote(p.id, e.target.value)}
                        placeholder="备注说明（例如：需要样品、交货期要求等）"
                        className="w-full px-3 py-1.5 text-xs border border-gray-200 rounded-lg"
                      />
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* SAMPLE */}
          {openModal === 'sample' && step === 'list' && (
            <>
              <div className="p-3 rounded-lg bg-purple-50 border border-purple-200 text-xs text-purple-800">
                {config.copy.sampleRuleText}
              </div>
              {sampleItems.length === 0 ? (
                <p className="text-center text-sm text-gray-500 py-10">样品申请单为空，请先添加需要测试的型号。</p>
              ) : (
                sampleItems.map((item) => {
                  const p = products.find((x) => x.id === item.productId);
                  if (!p) return null;
                  return (
                    <div key={item.productId} className="p-3.5 rounded-xl border border-gray-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-bold text-sm text-gray-900">{p.model}</div>
                          <div className="text-xs text-gray-500">
                            {p.brand} · 限购 {config.businessParams.maxSampleQtyPerModel} 件
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateSampleQty(p.id, item.quantity - 1)}
                            className="p-1 rounded border border-gray-200 hover:bg-gray-50"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                          <button
                            onClick={() => updateSampleQty(p.id, item.quantity + 1)}
                            className="p-1 rounded border border-gray-200 hover:bg-gray-50"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => removeFromSample(p.id)}
                            className="p-1 text-gray-400 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={item.note ?? ''}
                        onChange={(e) => updateSampleNote(p.id, e.target.value)}
                        placeholder="申请备注（例如：测试评估用途）"
                        className="w-full px-3 py-1.5 text-xs border border-gray-200 rounded-lg"
                      />
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* CART */}
          {openModal === 'cart' && step === 'list' && (
            <>
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs text-blue-800">
                {config.copy.cartDemoNotice}
              </div>
              {cartItems.length === 0 ? (
                <p className="text-center text-sm text-gray-500 py-10">购物车为空。</p>
              ) : (
                cartItems.map((item) => {
                  const p = products.find((x) => x.id === item.productId);
                  if (!p) return null;
                  const sub = (p.price * item.quantity).toFixed(2);
                  return (
                    <div key={item.productId} className="p-3.5 rounded-xl border border-gray-200 flex items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-sm text-gray-900">{p.model}</div>
                        <div className="text-xs text-gray-500">{p.brand} · 单价 ¥{p.price}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateCartQty(p.id, item.quantity - 1)}
                          className="p-1 rounded border border-gray-200"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateCartQty(p.id, Number(e.target.value))}
                          className="w-14 text-center text-xs border border-gray-200 rounded py-1"
                        />
                        <button
                          onClick={() => updateCartQty(p.id, item.quantity + 1)}
                          className="p-1 rounded border border-gray-200"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-20 text-right font-bold text-sm text-blue-600">¥{sub}</span>
                        <button
                          onClick={() => removeFromCart(p.id)}
                          className="p-1 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </>
          )}

          {/* STEP 2 FORM (Inquiry / Sample / Cart Confirm) */}
          {(openModal === 'inquiry' || openModal === 'sample' || openModal === 'cart') &&
            step === 'form' && (
              <div className="space-y-3.5">
                {openModal === 'cart' ? (
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      {config.copy.cartDemoNotice}
                    </div>
                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2 text-xs">
                      <div className="font-bold text-gray-900 text-sm">订单详情汇总</div>
                      {cartItems.map((i) => {
                        const p = products.find((x) => x.id === i.productId);
                        return p ? (
                          <div key={i.productId} className="flex justify-between">
                            <span>{p.model} × {i.quantity}</span>
                            <span className="font-semibold">¥{(p.price * i.quantity).toFixed(2)}</span>
                          </div>
                        ) : null;
                      })}
                      <div className="pt-2 border-t border-gray-200 flex justify-between text-sm font-bold text-blue-600">
                        <span>应付总额</span>
                        <span>¥{cartTotalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">公司名称 *</label>
                      <input
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        placeholder="请输入公司全称"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">联系人 *</label>
                      <input
                        value={form.contact}
                        onChange={(e) => setForm({ ...form, contact: e.target.value })}
                        placeholder="请输入您的姓名"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">邮箱 *</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="name@company.com"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">联系电话 *</label>
                      <input
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="请输入手机号或座机"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      />
                    </div>
                    {openModal === 'sample' && (
                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-gray-700 mb-1">收货地址 *</label>
                        <input
                          value={form.address}
                          onChange={(e) => setForm({ ...form, address: e.target.value })}
                          placeholder="请输入详细的样品寄送地址"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          {/* FAVORITES */}
          {openModal === 'favorites' && (
            <div className="space-y-3">
              {favoriteIds.length === 0 ? (
                <p className="text-center text-sm text-gray-500 py-10">收藏夹为空。</p>
              ) : (
                products
                  .filter((p) => favoriteIds.includes(p.id))
                  .map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl border border-gray-200 flex items-center justify-between gap-3"
                    >
                      <div>
                        <button
                          onClick={() => {
                            closeAll();
                            setDetailProductId(p.id);
                          }}
                          className="font-bold text-sm text-gray-900 hover:text-blue-600"
                        >
                          {p.model}
                        </button>
                        <div className="text-xs text-gray-500">
                          {p.brand} · {p.coilVoltage} · {p.ratedCurrent}A · ¥{p.price}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => toggleCompare(p.id)}
                          className="px-2.5 py-1 rounded text-xs border border-gray-200 hover:bg-gray-50"
                        >
                          对比
                        </button>
                        <button
                          onClick={() => addToCart(p.id, 1)}
                          className="px-2.5 py-1 rounded text-xs text-white"
                          style={{ backgroundColor: config.style.primaryColor }}
                        >
                          加购
                        </button>
                        <button
                          onClick={() => toggleFavorite(p.id)}
                          className="p-1 text-red-500 hover:bg-red-50 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          )}

          {/* SAVED FILTER PLANS */}
          {openModal === 'saved-filters' && (
            <div className="space-y-3">
              {savedPlans.length === 0 ? (
                <p className="text-center text-sm text-gray-500 py-10">
                  暂无已保存的筛选方案。在列表工具栏选择筛选条件后可点击「保存筛选」。
                </p>
              ) : (
                savedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="p-3.5 rounded-xl border border-gray-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-sm text-gray-900">{plan.name}</div>
                      <div className="text-xs text-gray-500">
                        保存于 {plan.createdAt} · 匹配 {plan.matchCount} 款产品
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => applyFilterPlan(plan)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white"
                        style={{ backgroundColor: config.style.primaryColor }}
                      >
                        应用方案
                      </button>
                      <button
                        onClick={() => deleteFilterPlan(plan.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {(openModal === 'inquiry' || openModal === 'sample' || openModal === 'cart') && (
          <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
            {step === 'list' ? (
              <>
                <button
                  onClick={() =>
                    openModal === 'inquiry'
                      ? clearInquiry()
                      : openModal === 'sample'
                      ? clearSample()
                      : clearCart()
                  }
                  className="text-xs text-red-600 hover:underline"
                >
                  清空列表
                </button>
                <div className="flex items-center gap-3">
                  {openModal === 'cart' && (
                    <span className="text-sm font-bold text-blue-600">
                      合计：¥{cartTotalAmount.toFixed(2)}
                    </span>
                  )}
                  <button
                    disabled={
                      (openModal === 'inquiry' && inquiryItems.length === 0) ||
                      (openModal === 'sample' && sampleItems.length === 0) ||
                      (openModal === 'cart' && cartItems.length === 0)
                    }
                    onClick={() => setStep('form')}
                    className="px-5 py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-40"
                    style={{
                      backgroundColor:
                        openModal === 'inquiry'
                          ? '#F97316'
                          : openModal === 'sample'
                          ? '#7C3AED'
                          : config.style.primaryColor,
                    }}
                  >
                    {openModal === 'inquiry'
                      ? '提交询价'
                      : openModal === 'sample'
                      ? '提交申请'
                      : '立即结算'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={() => setStep('list')}
                  className="px-4 py-2 rounded-lg text-xs border border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  返回修改
                </button>
                <button
                  onClick={() => submitForm(openModal)}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-semibold text-white"
                  style={{ backgroundColor: config.style.primaryColor }}
                >
                  <CheckCircle2 className="w-4 h-4" /> 确认提交
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
