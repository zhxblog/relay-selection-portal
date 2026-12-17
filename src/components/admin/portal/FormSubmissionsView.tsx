import React, { useState } from 'react';
import { Download, MoreHorizontal, Filter, Trash2, RefreshCw } from 'lucide-react';
import { useCommerce } from '../../../context/CommerceContext';
import { useSystemConfig } from '../../../context/SystemConfigContext';

interface Props {
  kind: 'sample' | 'inquiry';
}

const SITES = ['中文简体 cn002.xuoumaill.cn', '俄语 cn001.xuoumaill.cn'];

export const FormSubmissionsView: React.FC<Props> = ({ kind }) => {
  const { showToast } = useSystemConfig();
  const { sampleRecords, deleteSampleRecords, inquiryRecords, deleteInquiryRecords } = useCommerce();

  const [site, setSite] = useState(SITES[0]);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filters, setFilters] = useState({
    formNo: '',
    contact: '',
    company: '',
    phone: '',
    email: '',
    product: '',
  });

  const isSample = kind === 'sample';
  const records = isSample ? sampleRecords : inquiryRecords;

  const filtered = records.filter((r) => {
    if (filters.formNo && !r.formNo.toLowerCase().includes(filters.formNo.toLowerCase())) return false;
    if (filters.contact && !r.contactName.toLowerCase().includes(filters.contact.toLowerCase())) return false;
    if (filters.company && !r.company.toLowerCase().includes(filters.company.toLowerCase())) return false;
    if (filters.phone && !r.phone.includes(filters.phone)) return false;
    if (filters.email && !r.email.toLowerCase().includes(filters.email.toLowerCase())) return false;
    if (filters.product && !r.productSummary.toLowerCase().includes(filters.product.toLowerCase())) return false;
    return true;
  });

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleAll = () => {
    const ids = filtered.map((r) => r.id);
    const allSel = ids.length > 0 && ids.every((id) => selectedIds.includes(id));
    setSelectedIds(allSel ? [] : ids);
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) return;
    if (isSample) {
      deleteSampleRecords(selectedIds);
    } else {
      deleteInquiryRecords(selectedIds);
    }
    showToast(`已删除 ${selectedIds.length} 条记录`, 'info');
    setSelectedIds([]);
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) {
      showToast('当前列表暂无可导出数据', 'warning');
      return;
    }
    const headers = ['表单编号', '处理状态', '公司名称', '联系人', '电话', '邮箱', '产品明细', '提交时间'];
    const rows = filtered.map((r) => [
      r.formNo,
      r.status,
      r.company,
      r.contactName,
      r.phone,
      r.email,
      r.productSummary,
      r.submittedAt,
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((row) => row.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${isSample ? '样品申请表单' : '提交询价表单'}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`已导出 ${filtered.length} 条表单数据`, 'success');
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs space-y-4 text-xs">
      {/* Top Toolbar (Exact match to Digital Portal lowcode table) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="h-8 px-3 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white font-medium flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" /> 导出表单
          </button>
          <button
            onClick={() => showToast('支持自定义列显示、自定义筛选与消息提醒（演示）', 'info')}
            className="h-8 px-3 rounded-md border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 flex items-center gap-1.5"
          >
            <MoreHorizontal className="w-3.5 h-3.5" /> 更多操作
          </button>
          <div className="flex items-center">
            <select
              value={site}
              onChange={(e) => setSite(e.target.value)}
              className="h-8 px-2.5 border border-gray-300 rounded-l-md bg-white text-gray-700"
            >
              {SITES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                const next = site === SITES[0] ? SITES[1] : SITES[0];
                setSite(next);
                showToast(`已切换网站：${next}`, 'info');
              }}
              className="h-8 px-2.5 bg-[#2563eb] text-white rounded-r-md flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> 切换网站
            </button>
          </div>
        </div>

        <button
          onClick={() => setFilterOpen((v) => !v)}
          className="h-8 px-3 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white font-medium flex items-center gap-1.5"
        >
          <Filter className="w-3.5 h-3.5" /> {filterOpen ? '收起筛选' : '高级筛选'}
        </button>
      </div>

      {/* Expandable Multi-Field Filter Form */}
      {filterOpen && (
        <div className="p-4 rounded-lg bg-gray-50 border border-gray-200 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <input
            value={filters.formNo}
            onChange={(e) => setFilters({ ...filters, formNo: e.target.value })}
            placeholder="表单编号"
            className="h-8 px-2.5 border border-gray-300 rounded bg-white"
          />
          <input
            value={filters.company}
            onChange={(e) => setFilters({ ...filters, company: e.target.value })}
            placeholder="公司名称"
            className="h-8 px-2.5 border border-gray-300 rounded bg-white"
          />
          <input
            value={filters.contact}
            onChange={(e) => setFilters({ ...filters, contact: e.target.value })}
            placeholder="联系人姓名"
            className="h-8 px-2.5 border border-gray-300 rounded bg-white"
          />
          <input
            value={filters.phone}
            onChange={(e) => setFilters({ ...filters, phone: e.target.value })}
            placeholder="电话"
            className="h-8 px-2.5 border border-gray-300 rounded bg-white"
          />
          <input
            value={filters.email}
            onChange={(e) => setFilters({ ...filters, email: e.target.value })}
            placeholder="邮箱"
            className="h-8 px-2.5 border border-gray-300 rounded bg-white"
          />
          <input
            value={filters.product}
            onChange={(e) => setFilters({ ...filters, product: e.target.value })}
            placeholder="产品型号关键词"
            className="h-8 px-2.5 border border-gray-300 rounded bg-white"
          />
        </div>
      )}

      {/* Full Data Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg">
        <table className="w-full text-left border-collapse whitespace-nowrap">
          <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
            <tr>
              <th className="p-3 w-10">
                <input
                  type="checkbox"
                  checked={filtered.length > 0 && filtered.every((r) => selectedIds.includes(r.id))}
                  onChange={toggleAll}
                />
              </th>
              <th className="p-3">表单编号</th>
              <th className="p-3">处理状态</th>
              <th className="p-3">产品明细</th>
              <th className="p-3">数量</th>
              <th className="p-3">公司名称</th>
              <th className="p-3">联系人姓名</th>
              <th className="p-3">电话</th>
              <th className="p-3">邮箱</th>
              {isSample && <th className="p-3">收货地址</th>}
              {isSample && <th className="p-3">用途</th>}
              <th className="p-3">数据源名称</th>
              <th className="p-3">提交端</th>
              <th className="p-3">提交时间</th>
              <th className="p-3 text-right">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={isSample ? 15 : 13} className="p-12 text-center text-gray-400">
                  暂无数据（在前台提交{isSample ? '样品申请' : '询价请求'}后，记录将自动实时同步至此）
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <tr key={r.id} className="hover:bg-blue-50/30">
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(r.id)}
                      onChange={() => toggleSelect(r.id)}
                    />
                  </td>
                  <td className="p-3 font-mono font-semibold text-blue-600">{r.formNo}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-medium">
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3 font-medium text-gray-900">{r.productSummary}</td>
                  <td className="p-3 font-semibold">{r.totalQty}</td>
                  <td className="p-3">{r.company}</td>
                  <td className="p-3">{r.contactName}</td>
                  <td className="p-3">{r.phone}</td>
                  <td className="p-3">{r.email || '-'}</td>
                  {isSample && <td className="p-3">{'address' in r ? r.address || '-' : '-'}</td>}
                  {isSample && <td className="p-3">{'purpose' in r ? r.purpose : '-'}</td>}
                  <td className="p-3">{r.dataSource}</td>
                  <td className="p-3">{r.device}</td>
                  <td className="p-3 text-gray-500">{r.submittedAt}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => {
                        if (isSample) deleteSampleRecords([r.id]);
                        else deleteInquiryRecords([r.id]);
                        showToast('已删除该条表单记录', 'info');
                      }}
                      className="text-red-500 hover:underline"
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Batch Actions & Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 cursor-pointer text-gray-600">
            <input
              type="checkbox"
              checked={filtered.length > 0 && filtered.every((r) => selectedIds.includes(r.id))}
              onChange={toggleAll}
            />
            <span>当页全选</span>
          </label>
          <button
            disabled={selectedIds.length === 0}
            onClick={handleBatchDelete}
            className="h-7 px-3 rounded border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40 flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> 删除 ({selectedIds.length})
          </button>
        </div>

        <div className="text-gray-500">
          共 <strong>{filtered.length}</strong> 条 · 15条/页 · 第 1 / {Math.max(1, Math.ceil(filtered.length / 15))} 页
        </div>
      </div>
    </div>
  );
};
