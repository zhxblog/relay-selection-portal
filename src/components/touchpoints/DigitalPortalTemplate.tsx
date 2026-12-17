import React, { useState } from 'react';
import { ArrowLeft, Settings } from 'lucide-react';

interface Props {
  onBackHome: () => void;
  onOpenSystemConfig: () => void;
}

const TOP_MODULES = [
  '工作台',
  '官网运营',
  '营销中心',
  '客户中心',
  '业务中心',
  '服务中心',
  '安全中心',
  '数据中心',
  '行业中心',
  '开放平台',
  '设置',
  'AI',
];

const SIDEBAR_GROUPS = [
  {
    title: '订购支付',
    items: ['订单处理', '物流配送', '支付方式', '流程设置', '交易管理'],
  },
  {
    title: '产品智能选型',
    items: ['选型配置', '样品申请管理', '询价单管理'],
  },
  {
    title: '价值触点',
    items: ['价值触点样本', '预约专家'],
  },
];

export const DigitalPortalTemplate: React.FC<Props> = ({ onBackHome, onOpenSystemConfig }) => {
  const [activeTop, setActiveTop] = useState('业务中心');
  const [activeSide, setActiveSide] = useState('样品申请管理');

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex flex-col">
      {/* Top #3d9bd8 Bar */}
      <header className="h-[60px] bg-[#3d9bd8] text-white px-6 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-6 overflow-x-auto">
          <div className="font-bold text-sm whitespace-nowrap tracking-tight">
            数字门户 CE DIGITAL PORTAL
          </div>
          <nav className="flex items-center gap-1">
            {TOP_MODULES.map((m) => (
              <button
                key={m}
                onClick={() => setActiveTop(m)}
                className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTop === m ? 'bg-white/25 font-bold' : 'hover:bg-white/10'
                }`}
              >
                {m}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={onOpenSystemConfig}
            className="flex items-center gap-1 px-3 py-1.5 rounded bg-white/20 hover:bg-white/30 text-xs font-semibold"
          >
            <Settings className="w-3.5 h-3.5" /> 打开选型配置
          </button>
          <button
            onClick={onBackHome}
            className="flex items-center gap-1 px-3 py-1.5 rounded bg-white text-[#3d9bd8] text-xs font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> 返回前台
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto p-4 gap-4">
        {/* Left Sidebar */}
        <aside className="w-56 bg-white rounded-xl border border-gray-200 p-4 space-y-5 flex-shrink-0">
          {SIDEBAR_GROUPS.map((g) => (
            <div key={g.title}>
              <div className="text-xs font-bold text-gray-400 uppercase mb-2 px-2">{g.title}</div>
              <div className="space-y-1">
                {g.items.map((item) => (
                  <button
                    key={item}
                    onClick={() => {
                      setActiveSide(item);
                      if (item === '选型配置') onOpenSystemConfig();
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      activeSide === item
                        ? 'bg-[#EFF6FF] text-blue-700 font-bold'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </aside>

        {/* Main Panel */}
        <main className="flex-1 bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <div className="text-xs text-gray-500">
            {activeTop} &gt; 首页 &gt; 产品智能选型 &gt; <strong className="text-gray-900">{activeSide}</strong>
          </div>

          <div className="overflow-x-auto border border-gray-200 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="p-3">单据编号</th>
                  <th className="p-3">申请客户</th>
                  <th className="p-3">型号与数量</th>
                  <th className="p-3">状态</th>
                  <th className="p-3">提交时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[
                  ['SMP-20261209-01', '华东智控自动化', 'G5LE-1A4-DC12 × 5', '待审核', '2026-12-09 15:10'],
                  ['SMP-20261209-02', '深圳新能电气', 'HF115F-012-1ZS3 × 10', '已发货', '2026-12-09 10:30'],
                  ['INQ-20261208-08', '苏州瑞达医疗', 'SSR-25DA × 500', '已报价', '2026-12-08 17:45'],
                ].map((r) => (
                  <tr key={r[0]} className="hover:bg-gray-50">
                    <td className="p-3 font-mono font-semibold text-blue-600">{r[0]}</td>
                    <td className="p-3 font-medium text-gray-900">{r[1]}</td>
                    <td className="p-3 text-gray-700">{r[2]}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">
                        {r[3]}
                      </span>
                    </td>
                    <td className="p-3 text-gray-400">{r[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
};
