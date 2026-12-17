import React, { useState } from 'react';
import {
  X,
  Plus,
  Search,
  Settings,
  Edit3,
  Power,
  Database,
  Eye,
  Trash2,
  Zap,
  Shield,
  Radio,
  Cpu,
  Activity,
  Server,
} from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { CategoryItem } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onOpenRelayConfig: (categoryId: string) => void;
}

const CAT_ICONS: Record<string, React.FC<{ className?: string }>> = {
  zap: Zap,
  shield: Shield,
  radio: Radio,
  cpu: Cpu,
  activity: Activity,
  server: Server,
};

export const CategoryManagerModal: React.FC<Props> = ({ open, onClose, onOpenRelayConfig }) => {
  const { config, setConfig, saveConfig, showToast } = useSystemConfig();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [subModal, setSubModal] = useState<'create' | 'edit' | 'ingest' | null>(null);
  const [createMode, setCreateMode] = useState<'blank' | 'clone' | 'library'>('blank');
  const [ingestMode, setIngestMode] = useState<'new' | 'upgrade'>('new');
  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);
  const [form, setForm] = useState({
    name: '',
    enName: '',
    icon: 'zap',
    description: '',
    sourceApp: '产品管理',
    dataSource: '产品信息',
  });

  if (!open) return null;

  const enabledCount = config.categories.filter((c) => c.enabled).length;
  const disabledCount = config.categories.length - enabledCount;

  const visibleCategories = config.categories.filter((c) => {
    if (statusFilter === 'enabled' && !c.enabled) return false;
    if (statusFilter === 'disabled' && c.enabled) return false;
    if (search.trim() && !c.name.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  const toggleCategory = (id: string) => {
    const next = {
      ...config,
      categories: config.categories.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c)),
    };
    saveConfig(next);
  };

  const deleteCategory = (id: string) => {
    if (id === 'relay') {
      showToast('默认主品类「继电器」不可删除', 'warning');
      return;
    }
    const next = {
      ...config,
      categories: config.categories.filter((c) => c.id !== id),
    };
    saveConfig(next);
    showToast('已删除品类', 'info');
  };

  const openCreate = () => {
    setForm({
      name: '',
      enName: '',
      icon: 'zap',
      description: '',
      sourceApp: '产品管理',
      dataSource: '产品列表',
    });
    setSubModal('create');
  };

  const openEdit = (cat: CategoryItem) => {
    setEditingCat(cat);
    setForm({
      name: cat.name,
      enName: cat.enName,
      icon: cat.icon,
      description: cat.description,
      sourceApp: cat.sourceApp,
      dataSource: cat.dataSource,
    });
    setSubModal('edit');
  };

  const handleSaveCategory = () => {
    if (!form.name.trim()) {
      showToast('请填写品类名称', 'warning');
      return;
    }
    if (subModal === 'create') {
      const created: CategoryItem = {
        id: `cat-${Date.now()}`,
        name: form.name.trim(),
        enName: form.enName.trim() || 'Category',
        icon: form.icon,
        description: form.description.trim() || '自定义产品智能选型系统',
        enabled: true,
        isExample: false,
        productCount: 0,
        updatedAt: new Date().toISOString().slice(0, 10),
        sourceApp: form.sourceApp,
        dataSource: form.dataSource,
      };
      saveConfig({ ...config, categories: [...config.categories, created] });
    } else if (subModal === 'edit' && editingCat) {
      saveConfig({
        ...config,
        categories: config.categories.map((c) =>
          c.id === editingCat.id
            ? {
                ...c,
                name: form.name.trim(),
                enName: form.enName.trim(),
                icon: form.icon,
                description: form.description.trim(),
                sourceApp: form.sourceApp,
                dataSource: form.dataSource,
                updatedAt: new Date().toISOString().slice(0, 10),
              }
            : c
        ),
      });
    }
    setSubModal(null);
  };

  return (
    <div className="fixed inset-0 z-[65] bg-black/55 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-50 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">产品品类智能选型管理</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              管理所有产品品类，配置选型系统参数 · 此页面功能只支持配置人员使用
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={openCreate}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white shadow-sm"
              style={{ backgroundColor: config.style.primaryColor }}
            >
              <Plus className="w-4 h-4" /> 新增品类选型
            </button>
            <button onClick={onClose} className="p-2 rounded-lg text-gray-500 hover:bg-gray-100">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="px-6 py-3.5 bg-white border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索品类名称..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-gray-50 focus:bg-white focus:border-blue-500 outline-none"
            />
          </div>
          <div className="flex items-center gap-2 text-xs">
            {[
              { id: 'all', label: `全部 ( ${config.categories.length} )` },
              { id: 'enabled', label: `启用 ( ${enabledCount} )` },
              { id: 'disabled', label: `停用 ( ${disabledCount} )` },
            ].map((pill) => (
              <button
                key={pill.id}
                onClick={() => setStatusFilter(pill.id as typeof statusFilter)}
                className={`px-3 py-1.5 rounded-full font-medium transition-colors ${
                  statusFilter === pill.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Cards */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleCategories.map((cat) => {
              const Icon = CAT_ICONS[cat.icon] ?? Zap;
              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex flex-col justify-between hover:border-blue-300 transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            cat.enabled ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-400'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-900 text-base">{cat.name}</h3>
                          <div className="text-[11px] text-gray-500">
                            {cat.productCount} 个产品 · 更新: {cat.updatedAt}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          cat.enabled
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {cat.enabled ? '启用' : cat.isExample ? '示例 · 停用' : '停用'}
                      </span>
                    </div>

                    <p className="text-xs text-gray-600 leading-relaxed mb-4 min-h-[36px]">
                      {cat.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex flex-wrap gap-1.5">
                    <button
                      disabled={!cat.enabled}
                      onClick={() => onOpenRelayConfig(cat.id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white disabled:opacity-40"
                      style={{ backgroundColor: config.style.primaryColor }}
                    >
                      <Settings className="w-3.5 h-3.5" /> 配置
                    </button>
                    <button
                      onClick={() => openEdit(cat)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-gray-200 text-gray-700 hover:bg-gray-50"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> 编辑
                    </button>
                    <button
                      onClick={() => toggleCategory(cat.id)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-gray-200 text-gray-700 hover:bg-gray-50"
                    >
                      <Power className="w-3.5 h-3.5" /> {cat.enabled ? '停用' : '启用'}
                    </button>
                    <button
                      disabled={!cat.enabled}
                      onClick={() => {
                        setEditingCat(cat);
                        setSubModal('ingest');
                      }}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                    >
                      <Database className="w-3.5 h-3.5" /> 入库
                    </button>
                    <button
                      disabled={!cat.enabled}
                      onClick={onClose}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs border border-gray-200 text-gray-700 hover:bg-gray-50 disabled:opacity-40"
                    >
                      <Eye className="w-3.5 h-3.5" /> 预览
                    </button>
                    {cat.id !== 'relay' && (
                      <button
                        onClick={() => deleteCategory(cat.id)}
                        className="ml-auto p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sub-modal: Create / Edit Category */}
      {(subModal === 'create' || subModal === 'edit') && (
        <div className="fixed inset-0 z-[75] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">
                {subModal === 'create' ? '新增产品品类选型' : '编辑品类信息'}
              </h3>
              <button onClick={() => setSubModal(null)} className="p-1 rounded hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              {subModal === 'create' && (
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'blank', label: '空白新增' },
                    { id: 'clone', label: '复制现有' },
                    { id: 'library', label: '从库安装' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setCreateMode(m.id as typeof createMode)}
                      className={`py-2 rounded-lg border font-semibold ${
                        createMode === m.id
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'border-gray-200 text-gray-600'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">品类名称 *</label>
                  <input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="如：工业连接器"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">选型英文名</label>
                  <input
                    value={form.enName}
                    onChange={(e) => setForm({ ...form, enName: e.target.value })}
                    placeholder="如：Connector"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">品类图标</label>
                <div className="flex gap-2">
                  {Object.entries(CAT_ICONS).map(([key, Icon]) => (
                    <button
                      key={key}
                      onClick={() => setForm({ ...form, icon: key })}
                      className={`p-2.5 rounded-lg border ${
                        form.icon === key
                          ? 'border-blue-600 bg-blue-50 text-blue-600'
                          : 'border-gray-200 text-gray-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">品类描述</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">引用应用</label>
                  <select
                    value={form.sourceApp}
                    onChange={(e) => setForm({ ...form, sourceApp: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="产品管理">产品管理</option>
                    <option value="ERP物料库">ERP物料库</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">数据源</label>
                  <select
                    value={form.dataSource}
                    onChange={(e) => setForm({ ...form, dataSource: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
                  >
                    <option value="产品信息">产品信息</option>
                    <option value="产品列表">产品列表</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setSubModal(null)}
                className="px-4 py-2 rounded-lg text-xs border border-gray-300 text-gray-700"
              >
                取消
              </button>
              <button
                onClick={handleSaveCategory}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: config.style.primaryColor }}
              >
                {subModal === 'create' ? '创建品类' : '保存修改'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-modal: Category Ingest */}
      {subModal === 'ingest' && editingCat && (
        <div className="fixed inset-0 z-[75] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">品类选型入库</h3>
              <button onClick={() => setSubModal(null)} className="p-1 rounded hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIngestMode('new')}
                  className={`py-2 rounded-lg border font-semibold ${
                    ingestMode === 'new' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-200'
                  }`}
                >
                  新增入库
                </button>
                <button
                  onClick={() => setIngestMode('upgrade')}
                  className={`py-2 rounded-lg border font-semibold ${
                    ingestMode === 'upgrade' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-200'
                  }`}
                >
                  升级入库
                </button>
              </div>
              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5 text-gray-600">
                <div className="font-bold text-gray-900">入库范围：{editingCat.name} ({editingCat.productCount} 个产品)</div>
                <div>• 关联应用：{editingCat.sourceApp}</div>
                <div>• 数据源：{editingCat.dataSource}</div>
                <div>• 数据模型：{config.dataConfig.attributeTemplateName}</div>
                <div>• 选型配置：介绍、数据、风格、深度、分步等完整配置</div>
                <div>• 核心版本：产品智能选型工具 2.1 版</div>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setSubModal(null)}
                className="px-4 py-2 rounded-lg text-xs border border-gray-300 text-gray-700"
              >
                取消
              </button>
              <button
                onClick={() => {
                  showToast(`「${editingCat.name}」${ingestMode === 'new' ? '新增' : '升级'}入库成功`, 'success');
                  setSubModal(null);
                }}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-white"
                style={{ backgroundColor: config.style.primaryColor }}
              >
                {ingestMode === 'new' ? '新增入库' : '确认升级入库'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
