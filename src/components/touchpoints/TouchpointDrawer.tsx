import React from 'react';
import { X, ExternalLink, LayoutTemplate, CheckCircle2 } from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { TOUCHPOINT_TIERS } from '../../data/touchpoints';

interface Props {
  open: boolean;
  onClose: () => void;
  onNavigateType: (typeParam: string) => void;
}

export const TouchpointDrawer: React.FC<Props> = ({ open, onClose, onNavigateType }) => {
  const { config } = useSystemConfig();
  if (!open) return null;

  const developedCount = config.touchpoints.filter((t) => t.developed).length;
  const plannedCount = config.touchpoints.length - developedCount;

  return (
    <div className="fixed inset-0 z-[65] bg-black/45 flex">
      <div className="w-[420px] max-w-[92vw] bg-white h-full shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div>
            <h3 className="font-bold text-gray-900">价值触点管理入口</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              共 {config.touchpoints.length} 项（{developedCount} 已开发 · {plannedCount} 待开发）
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {TOUCHPOINT_TIERS.map((tier) => {
            const list = config.touchpoints.filter((t) => t.tier === tier.id);
            return (
              <div key={tier.id} className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                  <span className={`w-2 h-2 rounded-full ${tier.color}`} />
                  <span>{tier.label}</span>
                  <span className="text-gray-400 font-normal">({list.length})</span>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {list.map((tp) => (
                    <button
                      key={tp.id}
                      disabled={!tp.developed}
                      onClick={() => {
                        onClose();
                        onNavigateType(tp.id);
                      }}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left text-xs transition-all ${
                        tp.developed
                          ? 'bg-white border-gray-200 hover:border-blue-400 hover:bg-blue-50/40'
                          : 'bg-gray-50 border-gray-100 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="font-semibold text-gray-800 truncate">{tp.name}</div>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        {tp.enabled && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        )}
                        {tp.developed ? (
                          <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                        ) : (
                          <span className="text-[10px] text-gray-400">待开发</span>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <button
            onClick={() => {
              onClose();
              onNavigateType('template-management');
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#3d9bd8] to-blue-600 text-white text-xs font-bold shadow-sm hover:opacity-95"
          >
            <LayoutTemplate className="w-4 h-4" />
            <span>触点管理模板（数字门户后台风格）</span>
          </button>
        </div>
      </div>
      <div className="flex-1" onClick={onClose} />
    </div>
  );
};
