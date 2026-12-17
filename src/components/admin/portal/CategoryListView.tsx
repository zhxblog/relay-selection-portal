import React, { useState } from 'react';
import {
  Search,
  Settings,
  Edit3,
  Power,
  Copy,
  Archive,
  Eye,
  Trash2,
  Check,
  RefreshCw,
  Plus,
  X,
  Zap,
  Shield,
  Radio,
  Cpu,
  Activity,
  Server,
} from 'lucide-react';
import { useSystemConfig } from '../../../context/SystemConfigContext';
import { CategoryItem } from '../../../types';

interface Props {
  onConfigureCategory: (catId: string) => void;
  onPreviewFrontend: () => void;
}

const CAT_ICONS: Record<string, React.FC<{ className?: string }>> = {
  zap: Zap,
  shield: Shield,
  radio: Radio,
  cpu: Cpu,
  activity: Activity,
  server: Server,
};

const SITE_OPTIONS = ['中文简体 cn002.xuoumaill.cn', '俄语 cn001.xuoumaill.cn'];

export const CategoryListView: React.FC<Props> = ({
  onConfigureCategory,
  onPreviewFrontend,
}) => {
  const { config, saveConfig, showToast } = useSystemConfig();
  const [selectedSite, setSelectedSite] = useState(SITE_OPTIONS[0]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [search, setSearch] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);
  const [modelType, setModelType] = useState<'single' | 'bundle' | 'custom'>('single');
  const [form, setForm] = useState({
    name: '',
    enName: '',
    icon: 'zap',
    description: '',
    dataSourcePath: '产品管理 / 继电器',
  });

  const visibleCategories = config.categories.filter((c) => {
    if (statusFilter === 'enabled' && !c.enabled) return false;
    if (statusFilter === 'disabled' && c.enabled) return false;
    if (search.trim() && !c.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  const openCreateModal = () => {
    setIsCreating(true);
    setEditingCat(null);
    setModelType('single');
    setForm({
      name: '',
      enName: '',
      icon: 'zap',
      description: '',
      dataSourcePath: '产品管理 / 继电器',
    });
    setEditModalOpen(true);
  };

  const openEditModal = (cat: CategoryItem) => {
    setIsCreating(false);
    setEditingCat(cat);
    setModelType('single');
    setForm({
      name: cat.name,
      enName: cat.enName,
      icon: cat.icon,
      description: cat.description,
      dataSourcePath: `${cat.sourceApp} / ${cat.name}`,
    });
    setEditModalOpen(true);
  };

  const handleSaveModal = () => {
    if (!form.name.trim()) {
      showToast('请填写品类名称', 'warning');
      return;
    }
    if (isCreating) {
      const created: CategoryItem = {
        id: `cat-${Date.now()}`,
        name: form.name.trim(),
        enName: form.enName.trim() || 'custom_category',
        icon: form.icon,
        description: form.description.trim() || '新建产品智能选型品类',
        enabled: true,
        isExample: false,
        productCount: 0,
        updatedAt: new Date().toISOString().slice(0, 10),
        sourceApp: '产品管理',
        dataSource: '产品信息',
      };
      saveConfig({ ...config, categories: [...config.categories, created] });
    } else if (editingCat) {
      saveConfig({
        ...config,
        categories: config.categories.map((c) =>
          c.id === editingCat.id
            ? {
                ...c,
                name: form.name.trim(),
                description: form.description.trim(),
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : c
        ),
      });
    }
    setEditModalOpen(false);
  };

  const toggleStatus = (cat: CategoryItem) => {
    saveConfig({
      ...config,
      categories: config.categories.map((c) =>
        c.id === cat.id ? { ...c, enabled: !c.enabled } : c
      ),
    });
  };

  const duplicateCategory = (cat: CategoryItem) => {
    const cloned: CategoryItem = {
      ...cat,
      id: `cat-${Date.now()}`,
      name: `${cat.name}（副本）`,
      enName: `${cat.enName}_copy`,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    saveConfig({ ...config, categories: [...config.categories, cloned] });
    showToast(`已复制品类「${cat.name}」`, 'success');
  };

  const deleteCategory = (cat: CategoryItem) => {
    if (cat.id === 'relay') {
      showToast('主品类「继电器」不可删除', 'warning');
      return;
    }
    saveConfig({
      ...config,
      categories: config.categories.filter((c) => c.id !== cat.id),
    });
    showToast(`已删除品类「${cat.name}」`, 'info');
  };

  return (
    <div className="space-y-5">
      {/* Header Row (Exact match to Screenshot 1) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="text-[18px] font-bold text-gray-900">产品品类智能选型管理</h2>
          <div className="flex items-center">
            <select
              value={selectedSite}
              onChange={(e) => {
                setSelectedSite(e.target.value);
                showToast(`已切换网站：${e.target.value}`, 'info');
              }}
              className="h-9 px-3 text-xs border border-gray-300 rounded-l-md bg-white text-gray-700 outline-none focus:border-[#2b8fd6] min-w-[230px]"
            >
              {SITE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                const next = selectedSite === SITE_OPTIONS[0] ? SITE_OPTIONS[1] : SITE_OPTIONS[0];
                setSelectedSite(next);
                showToast(`已切换网站：${next}`, 'info');
              }}
              className="h-9 px-3.5 bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-medium rounded-r-md flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> 切换网站
            </button>
          </div>
        </div>

        <button
          onClick={openCreateModal}
          className="h-9 px-4 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs"
        >
          <Plus className="w-4 h-4" /> 新增品类选型
        </button>
      </div>

      {/* Filter Pills + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {([
            ['all', '全部'],
            ['enabled', '启用'],
            ['disabled', '停用'],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setStatusFilter(id)}
              className={`h-8 px-4 rounded-md text-xs font-medium border transition-colors ${
                statusFilter === id
                  ? 'bg-[#2563eb] text-white border-[#2563eb]'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center w-full sm:w-[420px]">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索品类名称..."
            className="flex-1 h-8 px-3 text-xs border border-gray-300 rounded-l-md outline-none focus:border-[#2563eb]"
          />
          <button
            className="h-8 px-3 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 hover:bg-gray-100 text-gray-500"
            aria-label="搜索"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 4-Column Category Card Grid (Exact match to Screenshot 1 with all 7 icon buttons) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {visibleCategories.map((cat) => {
          const Icon = CAT_ICONS[cat.icon] ?? Zap;
          return (
            <div
              key={cat.id}
              className="relative bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between min-h-[200px]"
            >
              {/* Top-right Status Badge */}
              <span
                className={`absolute top-3.5 right-3.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                  cat.enabled
                    ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                    : 'bg-gray-100 text-gray-400 border border-gray-200'
                }`}
              >
                {cat.enabled ? <Check className="w-3 h-3" /> : <Power className="w-3 h-3" />}
                {cat.enabled ? '启用' : '停用'}
              </span>

              {/* Main Row */}
              <div className="flex gap-3 pr-14">
                <div
                  className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                    cat.enabled
                      ? 'bg-blue-50 text-blue-600 border-blue-100'
                      : 'bg-gray-50 text-gray-400 border-gray-200'
                  }`}
                >
                  <Icon className="w-7 h-7" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm text-gray-900 truncate" title={cat.name}>
                    {cat.name}
                  </h3>
                  <p
                    className="text-xs text-gray-500 line-clamp-2 mt-1 leading-relaxed"
                    title={cat.description}
                  >
                    {cat.description}
                  </p>
                </div>
              </div>

              {/* Timestamp */}
              <div className="text-right text-[11px] text-gray-400 mt-3">
                更新: {cat.updatedAt}
              </div>

              {/* 7 Icon Action Buttons (Exact match to Screenshot 1) */}
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between gap-1">
                <button
                  disabled={!cat.enabled}
                  onClick={() => onConfigureCategory(cat.id)}
                  title="配置"
                  aria-label="配置"
                  className="w-8 h-8 rounded-md border border-gray-200 hover:border-blue-500 hover:text-blue-600 text-gray-600 flex items-center justify-center disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => openEditModal(cat)}
                  title="编辑"
                  aria-label="编辑"
                  className="w-8 h-8 rounded-md border border-gray-200 hover:border-blue-400 hover:text-blue-600 text-gray-500 flex items-center justify-center"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => toggleStatus(cat)}
                  title={cat.enabled ? '停用' : '启用'}
                  aria-label={cat.enabled ? '停用' : '启用'}
                  className="w-8 h-8 rounded-md border border-gray-200 hover:border-amber-400 hover:text-amber-600 text-gray-500 flex items-center justify-center"
                >
                  <Power className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => duplicateCategory(cat)}
                  title="复制品类"
                  aria-label="复制"
                  className="w-8 h-8 rounded-md border border-gray-200 hover:border-blue-400 hover:text-blue-600 text-gray-500 flex items-center justify-center"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={!cat.enabled}
                  onClick={() => showToast(`「${cat.name}」数据模型已同步入库`, 'success')}
                  title="入库"
                  aria-label="入库"
                  className="w-8 h-8 rounded-md border border-gray-200 hover:border-blue-400 hover:text-blue-600 text-gray-500 flex items-center justify-center disabled:opacity-35"
                >
                  <Archive className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={!cat.enabled}
                  onClick={onPreviewFrontend}
                  title="预览"
                  aria-label="预览"
                  className="w-8 h-8 rounded-md border border-gray-200 hover:border-blue-400 hover:text-blue-600 text-gray-500 flex items-center justify-center disabled:opacity-35"
                >
                  <Eye className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteCategory(cat)}
                  title="删除"
                  aria-label="删除"
                  className="w-8 h-8 rounded-md border border-gray-200 hover:border-red-300 hover:bg-red-50 text-red-400 hover:text-red-600 flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Modal (`新增产品品类选型` with 3 Model Settings Cards) */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-gray-900">新增产品品类选型</h3>
                <p className="text-xs text-gray-500 mt-0.5">选择新增方式，创建新的产品品类</p>
              </div>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 rounded hover:bg-gray-100 text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1.5">品类名称 *</label>
                  <input
                    maxLength={128}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="例如有独立属性的品类名"
                    className="w-full h-9 px-3 border border-gray-300 rounded-md outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1.5">选型英文名 *</label>
                  <input
                    maxLength={50}
                    disabled={!isCreating}
                    value={form.enName}
                    onChange={(e) => setForm({ ...form, enName: e.target.value })}
                    placeholder="用作选型的唯一识别号，用英文或拼音名"
                    className="w-full h-9 px-3 border border-gray-300 rounded-md outline-none disabled:bg-gray-100 disabled:text-gray-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1.5">品类描述 *</label>
                <textarea
                  rows={3}
                  maxLength={255}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="简要描述该品类的产品范围和用途"
                  className="w-full p-3 border border-gray-300 rounded-md outline-none focus:border-blue-500"
                />
              </div>

              {/* 3 Model Setting Cards */}
              <div>
                <label className="block font-semibold text-gray-700 mb-2">模型设置</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'single',
                      title: '单品选型',
                      badge: '选出产品',
                      desc: '用户填写参数，系统匹配并列出候选产品，选一款确认采购。',
                      out: '输出 → 单品推荐列表·评分排序·询价',
                    },
                    {
                      id: 'bundle',
                      title: '主配联动',
                      badge: '配出方案',
                      desc: '先确定主产品规格，再联动匹配各类配件，最终输出 BOM 清单。',
                      out: '输出 → BOM 选配清单·分组明细·导出',
                    },
                    {
                      id: 'custom',
                      title: '参数定制',
                      badge: '按参数配置',
                      desc: '用户输入技术参数，系统按参数自动生成或计算出产品规格单。',
                      out: '输出 → 规格参数单·材料清单',
                    },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      disabled={!isCreating}
                      onClick={() => setModelType(m.id as typeof modelType)}
                      className={`p-3 rounded-lg border text-left transition-all disabled:opacity-75 ${
                        modelType === m.id
                          ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-200'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-gray-900">{m.title}</span>
                        <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 text-[10px] font-semibold">
                          {m.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-600 leading-relaxed">{m.desc}</p>
                      <div className="text-[10px] text-blue-600 font-medium mt-2">{m.out}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1.5">应用 / 数据源</label>
                <input
                  disabled={!isCreating}
                  value={form.dataSourcePath}
                  onChange={(e) => setForm({ ...form, dataSourcePath: e.target.value })}
                  className="w-full h-9 px-3 border border-gray-300 rounded-md disabled:bg-gray-100 disabled:text-gray-500"
                />
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setEditModalOpen(false)}
                className="h-9 px-4 rounded-md border border-gray-300 text-xs text-gray-700 hover:bg-gray-100"
              >
                取 消
              </button>
              <button
                onClick={handleSaveModal}
                className="h-9 px-5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold"
              >
                {isCreating ? '创建品类' : '编辑品类'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
