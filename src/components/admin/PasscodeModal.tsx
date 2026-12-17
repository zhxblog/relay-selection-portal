import React, { useState } from 'react';
import { Lock, KeyRound, X } from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';

interface Props {
  mode: 'system' | 'quick' | null;
  onClose: () => void;
  onSuccess: (mode: 'system' | 'quick') => void;
}

export const PasscodeModal: React.FC<Props> = ({ mode, onClose, onSuccess }) => {
  const { config, showToast } = useSystemConfig();
  const [code, setCode] = useState('');

  if (!mode) return null;

  const isSystem = mode === 'system';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = isSystem
      ? code === config.passcodes.systemAdmin
      : code === config.passcodes.quickRelay || code === '继电器';
    if (valid) {
      showToast('验证成功！', 'success');
      setCode('');
      onSuccess(mode);
    } else {
      showToast('口令错误，请重试', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="flex items-center gap-2 font-bold text-gray-900 text-sm">
            {isSystem ? (
              <Lock className="w-4 h-4 text-blue-600" />
            ) : (
              <KeyRound className="w-4 h-4 text-amber-600" />
            )}
            <span>{isSystem ? '系统配置' : '快捷入口'}</span>
          </div>
          <button
            onClick={() => {
              setCode('');
              onClose();
            }}
            className="p-1 rounded-lg text-gray-400 hover:bg-gray-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-gray-600">
            {isSystem
              ? '请输入管理口令以访问系统配置面板（默认：12345678）'
              : '请输入口令以访问继电器配置面板（默认：relay123 或 继电器）'}
          </p>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">管理口令</label>
            <input
              autoFocus
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="请输入口令"
              className="w-full px-3.5 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setCode('');
                onClose();
              }}
              className="px-4 py-2 rounded-lg text-xs border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-xs font-semibold text-white"
              style={{ backgroundColor: config.style.primaryColor }}
            >
              确认
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
