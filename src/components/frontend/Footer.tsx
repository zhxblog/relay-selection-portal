import React, { useState } from 'react';
import { Phone, Mail, MapPin, MessageSquare, QrCode, Send } from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';

const FOOTER_RELAY_LINKS = [
  '干簧继电器',
  '冷冻干簧继电器',
  '高压继电器',
  '干簧管继电器',
  '干簧开关',
  '混合开关',
  '液位开关',
  '安防开关',
  '客户定制开关',
];

const FOOTER_INDUSTRY_LINKS = [
  { label: '智能家居', id: 'home-appliance' },
  { label: '工业自动化', id: 'industrial-automation' },
  { label: '汽车电子', id: 'automotive' },
  { label: '医疗器械', id: 'medical' },
  { label: '安防系统', id: 'security' },
];

export const Footer: React.FC = () => {
  const { config, showToast } = useSystemConfig();
  const { setFilters, setActiveMainView } = useCommerce();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  if (!config.style.showSiteHeaderFooter) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      showToast('请填写姓名与联系电话', 'warning');
      return;
    }
    showToast('定制咨询已提交，我们会第一时间与您联系！', 'success');
    setName('');
    setPhone('');
    setMessage('');
  };

  return (
    <footer className="bg-[#2a2e35] text-slate-300 mt-14">
      <div className="max-w-[1400px] mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: 企业信息 */}
          <div className="space-y-3">
            <h3 className="text-white font-medium text-lg leading-7 mb-4">企业信息</h3>
            <div className="space-y-2.5 text-sm leading-5 text-slate-300">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>sales@300**.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>联系电话：010-62718***（工作日9:00-17:00）</span>
              </div>
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>主机/WhatsApp：18916172***（同微信）</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span>北京市大兴区地盛西路数码庄园</span>
              </div>
            </div>

            {/* WeChat QR Box: 96x96px (w-24 h-24), p-2, rounded */}
            <div className="pt-3">
              <div className="w-24 h-24 rounded bg-white p-2 flex flex-col items-center justify-center text-slate-800 shadow-sm">
                <QrCode className="w-16 h-16 text-slate-800" />
              </div>
              <div className="text-xs leading-4 text-slate-400 mt-2">
                微信扫一扫 进行咨询或添加
              </div>
            </div>
          </div>

          {/* Column 2: 继电器 (9 links) */}
          <div>
            <h3 className="text-white font-medium text-lg leading-7 mb-4">继电器</h3>
            <ul className="space-y-2 text-sm leading-5 text-slate-300">
              {FOOTER_RELAY_LINKS.map((item) => (
                <li key={item}>
                  <button
                    onClick={() => {
                      setFilters((prev) => ({ ...prev, search: '' }));
                      setActiveMainView('catalog');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                      showToast(`已切换查看：${item}`, 'info');
                    }}
                    className="hover:text-white transition-colors"
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: 应用领域 (5 links) */}
          <div>
            <h3 className="text-white font-medium text-lg leading-7 mb-4">应用领域</h3>
            <ul className="space-y-2.5 text-sm leading-5 text-slate-300">
              {FOOTER_INDUSTRY_LINKS.map((ind) => (
                <li key={ind.label}>
                  <button
                    onClick={() => {
                      setFilters((prev) => ({ ...prev, industryId: ind.id }));
                      setActiveMainView('catalog');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors"
                  >
                    • {ind.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: 定制咨询 */}
          <div>
            <h3 className="text-white font-medium text-lg leading-7 mb-4">
              {config.copy.footerConsultTitle}
            </h3>
            <p className="text-sm leading-5 text-slate-400 mb-4">
              如有需要咨询的问题，请留言，我们会第一时间与您联系。咨询前请详细阅读网站上的信息。
            </p>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="姓名"
                className="w-full h-[38px] px-3 py-2 rounded bg-[#363b44] border border-slate-600/70 text-sm text-white placeholder-slate-400 outline-none focus:border-blue-500"
              />
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="电话"
                className="w-full h-[38px] px-3 py-2 rounded bg-[#363b44] border border-slate-600/70 text-sm text-white placeholder-slate-400 outline-none focus:border-blue-500"
              />
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="留言内容"
                className="w-full h-[98px] px-3 py-2 rounded bg-[#363b44] border border-slate-600/70 text-sm text-white placeholder-slate-400 outline-none focus:border-blue-500 resize-none"
              />
              <button
                type="submit"
                className="w-full h-9 rounded bg-red-600 hover:bg-red-700 text-white text-sm font-medium flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <Send className="w-4 h-4" /> {config.copy.footerConsultBtnText}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Copyright Bar: mt-12 pt-6 text-xs */}
        <div className="mt-12 pt-6 border-t border-slate-700/70 flex flex-wrap items-center justify-between gap-3 text-xs leading-4 text-slate-400">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>中企继电器有限公司（网站制作）</span>
            <span>京ICP备-1234-5678</span>
            <span>京公网安备 31010702004960号</span>
            <span>技术支持:www.300**.com</span>
          </div>
          <button
            onClick={() => showToast('官方微博主页（示例入口）', 'info')}
            className="w-8 h-8 rounded bg-slate-700/80 hover:bg-slate-600 text-slate-200 text-xs flex items-center justify-center"
          >
            微博
          </button>
        </div>
      </div>
    </footer>
  );
};
