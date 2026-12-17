import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, Settings, TrendingUp, Download } from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';

interface Props {
  touchpointId: string;
  onBackHome: () => void;
}

export const TouchpointPortalPage: React.FC<Props> = ({ touchpointId, onBackHome }) => {
  const { config, setConfig, saveConfig, showToast } = useSystemConfig();
  const tp = config.touchpoints.find((t) => t.id === touchpointId);
  const tabs = tp?.portalTabs ?? ['数据概览', '业务记录', '规则配置', '数据分析', '系统设置'];
  const [activeTab, setActiveTab] = useState(tabs[0]);

  if (!tp) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-2">未找到对应的触点工作台：{touchpointId}</h2>
        <button
          onClick={onBackHome}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold"
        >
          返回前台选型系统
        </button>
      </div>
    );
  }

  const metrics = tp.portalMetrics ?? [
    { label: '近30日触达次数', value: '3,420', delta: '+16.2%' },
    { label: '有效转化线索', value: '286', delta: '+21.5%' },
    { label: '平均响应耗时', value: '1.6小时', delta: '-28%' },
    { label: '客户满意度', value: '4.8 / 5.0', delta: '+0.2' },
  ];

  const toggleEnabled = () => {
    const next = {
      ...config,
      touchpoints: config.touchpoints.map((x) =>
        x.id === tp.id ? { ...x, enabled: !x.enabled } : x
      ),
    };
    setConfig(next);
    saveConfig(next);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackHome}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> 返回前台选型
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-gray-900">{tp.name} · 管理工作台</h1>
                <span className="px-2 py-0.5 rounded-full text-[11px] bg-blue-50 text-blue-700 font-semibold">
                  {tp.tierLabel}
                </span>
              </div>
              <p className="text-xs text-gray-500">{tp.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleEnabled}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                tp.enabled
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-gray-100 border-gray-200 text-gray-600'
              }`}
            >
              {tp.enabled ? '前台已启用' : '已停用 · 点击启用'}
            </button>
            <button
              onClick={() => showToast(`已导出「${tp.name}」运营报表 CSV`, 'success')}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              <Download className="w-3.5 h-3.5" /> 导出数据
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6 flex gap-6 overflow-x-auto text-xs font-semibold">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`py-3 border-b-2 whitespace-nowrap ${
                activeTab === t
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((m) => (
            <div key={m.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs">
              <div className="text-xs text-gray-500">{m.label}</div>
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-2xl font-bold text-gray-900">{m.value}</span>
                {m.delta && (
                  <span className="text-xs font-semibold text-emerald-600 flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3" /> {m.delta}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Dynamic Tab Panel */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <Settings className="w-4 h-4 text-blue-600" />
              {tp.name} — {activeTab}
            </h2>
            <span className="text-xs text-gray-400">路由标识：?type={tp.id}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {tp.features.map((feat, i) => (
              <div key={feat} className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                <div className="flex items-center gap-1.5 font-bold text-gray-900 mb-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" /> 核心能力 #{i + 1}
                </div>
                <div className="text-gray-600">{feat}</div>
              </div>
            ))}
          </div>

          {/* Sample Data Table */}
          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="p-3">记录编号</th>
                  <th className="p-3">关联型号</th>
                  <th className="p-3">客户 / 来源</th>
                  <th className="p-3">状态</th>
                  <th className="p-3">更新时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[
                  ['TP-2026-001', 'G5LE-1A4-DC12', '华东智控自动化', '已处理', '2026-12-09 14:22'],
                  ['TP-2026-002', 'HF115F-012-1ZS3', '深圳新能电气', '跟进中', '2026-12-09 11:05'],
                  ['TP-2026-003', 'SSR-25DA', '苏州瑞达医疗', '已完成', '2026-12-08 16:40'],
                ].map((row) => (
                  <tr key={row[0]} className="hover:bg-gray-50">
                    <td className="p-3 font-mono font-semibold text-blue-600">{row[0]}</td>
                    <td className="p-3 font-medium text-gray-900">{row[1]}</td>
                    <td className="p-3 text-gray-600">{row[2]}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                        {row[3]}
                      </span>
                    </td>
                    <td className="p-3 text-gray-400">{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
