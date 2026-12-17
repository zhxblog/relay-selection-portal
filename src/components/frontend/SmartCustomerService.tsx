import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  Settings,
  User,
  MessageSquare,
  Crown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';

interface ChatMsg {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

const CS_SETTINGS_TABS = [
  '综合介绍',
  '报告与分析',
  '基础设置',
  '智能体技能',
  '对话策略',
  '留资转化',
  '多渠道触达',
  '人工协作',
  '会员中心',
] as const;

export const SmartCustomerService: React.FC = () => {
  const { config, setConfig, saveConfig, showToast } = useSystemConfig();
  const { products, csOpen, setCsOpen, csLastEvent, setOpenModal, setFilters, setActiveMainView } =
    useCommerce();

  const [widgetTab, setWidgetTab] = useState<'chat' | 'member'>('chat');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<(typeof CS_SETTINGS_TABS)[number]>('综合介绍');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'm-init',
      sender: 'bot',
      text: config.customerService.welcomeMessage,
      time: '刚刚',
    },
  ]);

  useEffect(() => {
    if (csLastEvent) {
      setMessages((prev) => [
        ...prev,
        {
          id: `evt-${Date.now()}`,
          sender: 'bot',
          text: csLastEvent,
          time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [csLastEvent]);

  const sendMessage = (textRaw?: string) => {
    const text = (textRaw ?? input).trim();
    if (!text) return;
    const now = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text, time: now }]);
    if (!textRaw) setInput('');

    setTimeout(() => {
      let reply = '收到您的咨询！您可以点击页面上方「智能选型」3步匹配型号，或留下联系方式由FAE工程师1对1跟进。';
      if (text.startsWith('搜索')) {
        const kw = text.replace(/^搜索\s*/, '');
        setFilters((prev) => ({ ...prev, search: kw }));
        setActiveMainView('catalog');
        const count = products.filter((p) =>
          `${p.model} ${p.brand} ${p.seriesName}`.toLowerCase().includes(kw.toLowerCase())
        ).length;
        reply = `已为您执行AI搜索「${kw}」，共找到 ${count} 款相关继电器，页面列表已同步更新。`;
      } else if (text.includes('推荐')) {
        reply = '热销推荐：G5LE-1A4-DC12 (Omron 10A ¥45)、HF115F-012-1ZS3 (Hongfa 16A ¥38)、SSR-25DA (25A固态 ¥125)。需要对比或申请样品吗？';
      } else if (text.includes('价格') || text.includes('阶梯')) {
        reply = '所有型号均支持阶梯报价：100+享93折、500+享87折、1000+享8折起；加入询价篮提交后24小时内出具正式含税报价单。';
      } else if (text.includes('购物车')) {
        setOpenModal('cart');
        reply = '已为您打开购物车窗口。';
      }
      setMessages((prev) => [...prev, { id: `b-${Date.now()}`, sender: 'bot', text: reply, time: now }]);
    }, 350);
  };

  if (!csOpen && !settingsOpen) return null;

  return (
    <>
      {csOpen && (
        <div className="fixed right-5 bottom-20 z-50 w-[380px] max-w-[92vw] h-[540px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div
            className="px-4 py-3 text-white flex items-center justify-between"
            style={{ backgroundColor: config.style.primaryColor }}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-bold leading-tight">{config.customerService.botName}</div>
                <div className="text-[11px] text-blue-100 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> 在线 · 7×24h响应
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSettingsOpen(true)}
                title="智慧客服设置"
                className="p-1.5 rounded-lg hover:bg-white/20"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button onClick={() => setCsOpen(false)} className="p-1.5 rounded-lg hover:bg-white/20">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Widget Tabs */}
          <div className="grid grid-cols-2 border-b border-gray-200 text-xs font-semibold">
            <button
              onClick={() => setWidgetTab('chat')}
              className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 ${
                widgetTab === 'chat'
                  ? 'border-blue-600 text-blue-600 bg-blue-50/40'
                  : 'border-transparent text-gray-500'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" /> 客服对话
            </button>
            <button
              onClick={() => setWidgetTab('member')}
              className={`py-2.5 flex items-center justify-center gap-1.5 border-b-2 ${
                widgetTab === 'member'
                  ? 'border-blue-600 text-blue-600 bg-blue-50/40'
                  : 'border-transparent text-gray-500'
              }`}
            >
              <User className="w-3.5 h-3.5" /> 会员中心
            </button>
          </div>

          {widgetTab === 'chat' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        m.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-br-sm'
                          : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1">{m.time}</span>
                  </div>
                ))}
              </div>

              {/* Quick Chips */}
              <div className="px-3 py-2 border-t border-gray-100 flex flex-wrap gap-1.5 bg-white">
                {['推荐产品', '技术咨询', '价格查询', '查看阶梯价', '查看购物车'].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => sendMessage(chip)}
                    className="px-2.5 py-1 rounded-full text-[11px] bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="p-3 border-t border-gray-200 flex gap-2 bg-white">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder='输入"搜索 Omron"进行AI搜索...'
                  className="flex-1 px-3 py-2 text-xs border border-gray-200 rounded-lg outline-none focus:border-blue-500"
                />
                <button
                  onClick={() => sendMessage()}
                  className="px-3 py-2 rounded-lg text-white"
                  style={{ backgroundColor: config.style.primaryColor }}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 text-xs">
              <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    <Crown className="w-4 h-4" /> 张三 · 金卡会员
                  </div>
                  <div className="text-[11px] text-amber-100 mt-0.5">企业采购VIP · 专属阶梯折扣 95折</div>
                </div>
                <span className="px-2 py-1 rounded bg-white/20 text-[11px] font-semibold">积分 2,840</span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center">
                {[
                  ['我的询价', '3'],
                  ['样品进度', '2'],
                  ['我的订单', '5'],
                  ['我的工单', '3'],
                ].map(([label, cnt]) => (
                  <button
                    key={label}
                    onClick={() => showToast(`查看 ${label}（演示数据）`, 'info')}
                    className="p-2.5 rounded-lg bg-white border border-gray-200 hover:border-blue-400"
                  >
                    <div className="font-bold text-sm text-blue-600">{cnt}</div>
                    <div className="text-[11px] text-gray-600 mt-0.5">{label}</div>
                  </button>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-gray-200 p-3.5 space-y-2">
                <div className="font-bold text-gray-900">金卡专属权益</div>
                <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600">
                  {['免费样品优先审核', '专属FAE工程师通道', '大货阶梯价95折', '全套CAD/STEP免审下载', '30天账期申请资格', '紧急备货锁仓'].map((p) => (
                    <div key={p} className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 flex-shrink-0" /> {p}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 9-Tab Smart Customer Service Settings Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-[60] bg-black/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <div>
                <h3 className="font-bold text-gray-900">智慧客服设置（9大配置模块）</h3>
                <p className="text-xs text-gray-500">所有修改将同步保存至统一系统配置中心</p>
              </div>
              <button onClick={() => setSettingsOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pt-3 border-b border-gray-200 flex gap-4 overflow-x-auto text-xs font-semibold">
              {CS_SETTINGS_TABS.map((t) => (
                <button
                  key={t}
                  onClick={() => setSettingsTab(t)}
                  className={`pb-2.5 border-b-2 whitespace-nowrap ${
                    settingsTab === t
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-800'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 text-xs space-y-4">
              {settingsTab === '综合介绍' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                    <div className="text-2xl font-bold text-blue-600">+50%</div>
                    <div className="font-semibold text-gray-900 mt-1">留资转化提升</div>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                    <div className="text-2xl font-bold text-emerald-600">73.4%</div>
                    <div className="font-semibold text-gray-900 mt-1">AI独立解决率</div>
                  </div>
                  <div className="p-4 rounded-xl bg-purple-50 border border-purple-100">
                    <div className="text-2xl font-bold text-purple-600">&lt;3s</div>
                    <div className="font-semibold text-gray-900 mt-1">平均首次响应</div>
                  </div>
                </div>
              )}

              {settingsTab === '报告与分析' && (
                <div className="space-y-3">
                  <div className="font-bold text-sm text-gray-900">近30日转化漏斗（CSAT 4.8/5.0 · NPS 62）</div>
                  {[
                    ['网站访问', 38450, '100%'],
                    ['浏览商品', 29607, '77.0%'],
                    ['客服曝光', 19541, '50.8%'],
                    ['发起对话', 5925, '15.4%'],
                    ['有效留资', 1474, '3.8%'],
                    ['提交询价', 958, '2.5%'],
                    ['成交订单', 738, '1.9%'],
                  ].map(([label, val, pct]) => (
                    <div key={String(label)} className="flex items-center gap-3">
                      <span className="w-20 text-gray-600">{label}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2.5 overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full" style={{ width: String(pct) }} />
                      </div>
                      <span className="w-24 text-right font-semibold">{Number(val).toLocaleString()} ({pct})</span>
                    </div>
                  ))}
                </div>
              )}

              {settingsTab === '基础设置' && (
                <div className="space-y-3 max-w-xl">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">客服机器人名称</label>
                    <input
                      value={config.customerService.botName}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          customerService: { ...prev.customerService, botName: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">欢迎语</label>
                    <textarea
                      rows={3}
                      value={config.customerService.welcomeMessage}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          customerService: { ...prev.customerService, welcomeMessage: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>
                  <label className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
                    <span className="font-medium">开启 7×24 小时全天候服务</span>
                    <input
                      type="checkbox"
                      checked={config.customerService.service24x7}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          customerService: { ...prev.customerService, service24x7: e.target.checked },
                        }))
                      }
                    />
                  </label>
                </div>
              )}

              {settingsTab !== '综合介绍' && settingsTab !== '报告与分析' && settingsTab !== '基础设置' && (
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 space-y-2.5">
                    <div className="font-bold text-gray-900">{settingsTab}核心开关</div>
                    <label className="flex items-center justify-between">
                      <span>加入购物车自动触发阶梯折扣引导</span>
                      <input
                        type="checkbox"
                        checked={config.customerService.leadCapture.triggerOnCart}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            customerService: {
                              ...prev.customerService,
                              leadCapture: {
                                ...prev.customerService.leadCapture,
                                triggerOnCart: e.target.checked,
                              },
                            },
                          }))
                        }
                      />
                    </label>
                    <label className="flex items-center justify-between">
                      <span>AI优先接待 + 人工工程师SLA兜底（紧急:{config.customerService.humanHandoff.slaUrgent} / VIP:{config.customerService.humanHandoff.slaVip}）</span>
                      <input
                        type="checkbox"
                        checked={config.customerService.humanHandoff.aiFirst}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            customerService: {
                              ...prev.customerService,
                              humanHandoff: {
                                ...prev.customerService.humanHandoff,
                                aiFirst: e.target.checked,
                              },
                            },
                          }))
                        }
                      />
                    </label>
                    <label className="flex items-center justify-between">
                      <span>启用会员中心入口</span>
                      <input
                        type="checkbox"
                        checked={config.customerService.memberCenterEnabled}
                        onChange={(e) =>
                          setConfig((prev) => ({
                            ...prev,
                            customerService: {
                              ...prev.customerService,
                              memberCenterEnabled: e.target.checked,
                            },
                          }))
                        }
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setSettingsOpen(false)}
                className="px-4 py-2 rounded-lg text-xs border border-gray-300 text-gray-700"
              >
                取消
              </button>
              <button
                onClick={() => {
                  saveConfig();
                  setSettingsOpen(false);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: config.style.primaryColor }}
              >
                保存客服配置
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
