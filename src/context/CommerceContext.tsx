import React, { createContext, useContext, useState, useMemo, useCallback, useEffect } from 'react';
import {
  BasketItem,
  FilterDisplayMode,
  FilterLayout,
  FilterState,
  InquirySubmissionRecord,
  RelayProduct,
  SampleSubmissionRecord,
  SavedFilterPlan,
  ViewMode,
} from '../types';
import { RELAY_PRODUCTS } from '../data/products';
import { findCategoryNode } from '../data/categories';
import { useSystemConfig } from './SystemConfigContext';

export type SortOption =
  | 'default'
  | 'price-asc'
  | 'price-desc'
  | 'current-asc'
  | 'current-desc'
  | 'stock-desc'
  | 'rating-desc'
  | 'model-asc'
  | 'brand-asc'
  | 'recommended-first';

interface CommerceContextValue {
  products: RelayProduct[];
  filteredProducts: RelayProduct[];
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  resetFilters: () => void;
  activeFilterCount: number;
  sortBy: SortOption;
  setSortBy: (s: SortOption) => void;
  pageSize: number;
  setPageSize: (n: number) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  viewMode: ViewMode;
  setViewMode: (m: ViewMode) => void;
  filterLayout: FilterLayout;
  setFilterLayout: (l: FilterLayout) => void;
  filterDisplayMode: FilterDisplayMode;
  setFilterDisplayMode: (m: FilterDisplayMode) => void;
  cascadeManualUnlocked: boolean;
  setCascadeManualUnlocked: (v: boolean) => void;

  // Baskets & Selections
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;

  favoriteIds: string[];
  toggleFavorite: (id: string) => void;

  inquiryItems: BasketItem[];
  addToInquiry: (id: string, qty?: number) => void;
  updateInquiryQty: (id: string, qty: number) => void;
  updateInquiryNote: (id: string, note: string) => void;
  removeFromInquiry: (id: string) => void;
  clearInquiry: () => void;

  sampleItems: BasketItem[];
  addToSample: (id: string, qty?: number) => void;
  updateSampleQty: (id: string, qty: number) => void;
  updateSampleNote: (id: string, note: string) => void;
  removeFromSample: (id: string) => void;
  clearSample: () => void;

  cartItems: BasketItem[];
  addToCart: (id: string, qty?: number) => void;
  updateCartQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartTotalAmount: number;

  selectedProductIds: string[];
  toggleSelectProduct: (id: string) => void;
  selectAllVisible: (ids: string[]) => void;
  clearSelectedProducts: () => void;
  exportSelectedCsv: () => void;

  savedPlans: SavedFilterPlan[];
  saveCurrentFilterPlan: (name: string) => void;
  applyFilterPlan: (plan: SavedFilterPlan) => void;
  deleteFilterPlan: (id: string) => void;

  // Inline / Modal active views
  activeMainView: 'catalog' | 'smart-wizard' | 'compare';
  setActiveMainView: (v: 'catalog' | 'smart-wizard' | 'compare') => void;
  detailProductId: string | null;
  setDetailProductId: (id: string | null) => void;
  openModal: 'inquiry' | 'sample' | 'cart' | 'favorites' | 'saved-filters' | null;
  setOpenModal: (m: 'inquiry' | 'sample' | 'cart' | 'favorites' | 'saved-filters' | null) => void;
  csOpen: boolean;
  setCsOpen: (v: boolean) => void;
  csLastEvent: string | null;
  triggerCsEvent: (msg: string) => void;

  // Live submitted records visible in Digital Portal Backend
  sampleRecords: SampleSubmissionRecord[];
  addSampleRecord: (payload: {
    company: string;
    contact: string;
    email: string;
    phone: string;
    address: string;
  }) => void;
  deleteSampleRecords: (ids: string[]) => void;

  inquiryRecords: InquirySubmissionRecord[];
  addInquiryRecord: (payload: {
    company: string;
    contact: string;
    email: string;
    phone: string;
  }) => void;
  deleteInquiryRecords: (ids: string[]) => void;
}

const CommerceContext = createContext<CommerceContextValue | null>(null);

const createDefaultFilters = (maxCurrent: number, maxPrice: number): FilterState => ({
  search: '',
  industryId: 'all',
  seriesId: 'all',
  coilVoltages: [],
  contactConfigs: [],
  brands: [],
  mountTypes: [],
  certifications: [],
  currentRange: [0, maxCurrent],
  priceRange: [0, maxPrice],
});

export const CommerceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { config, showToast } = useSystemConfig();
  const [filters, setFilters] = useState<FilterState>(() =>
    createDefaultFilters(config.businessParams.currentRangeMax, config.businessParams.priceRangeMax)
  );
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [pageSize, setPageSize] = useState<number>(config.layout.defaultPageSize);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [viewMode, setViewMode] = useState<ViewMode>(config.layout.defaultViewMode);
  const [filterLayout, setFilterLayout] = useState<FilterLayout>(config.layout.defaultFilterLayout);
  const [filterDisplayMode, setFilterDisplayMode] = useState<FilterDisplayMode>(
    config.layout.defaultFilterDisplayMode
  );
  const [cascadeManualUnlocked, setCascadeManualUnlocked] = useState(false);

  // Sync layout defaults when admin updates config.layout
  useEffect(() => {
    setViewMode(config.layout.defaultViewMode);
  }, [config.layout.defaultViewMode]);

  useEffect(() => {
    setFilterLayout(config.layout.defaultFilterLayout);
  }, [config.layout.defaultFilterLayout]);

  useEffect(() => {
    setPageSize(config.layout.defaultPageSize);
  }, [config.layout.defaultPageSize]);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(['r-01']);
  const [inquiryItems, setInquiryItems] = useState<BasketItem[]>([]);
  const [sampleItems, setSampleItems] = useState<BasketItem[]>([]);
  const [cartItems, setCartItems] = useState<BasketItem[]>([]);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [savedPlans, setSavedPlans] = useState<SavedFilterPlan[]>(() => {
    try {
      const raw = localStorage.getItem('relay_saved_filter_plans');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const wizardMode = config.stepWizard.mode ?? (config.stepWizard.enabled ? 'both' : 'smart');
  const [activeMainView, setActiveMainViewRaw] = useState<'catalog' | 'smart-wizard' | 'compare'>(
    () => (wizardMode === 'step-only' ? 'smart-wizard' : 'catalog')
  );

  const setActiveMainView = useCallback(
    (next: 'catalog' | 'smart-wizard' | 'compare') => {
      if (wizardMode === 'smart' && next === 'smart-wizard') {
        setActiveMainViewRaw('catalog');
        return;
      }
      if (wizardMode === 'step-only' && next === 'catalog') {
        setActiveMainViewRaw('smart-wizard');
        return;
      }
      setActiveMainViewRaw(next);
    },
    [wizardMode]
  );

  useEffect(() => {
    if (wizardMode === 'smart' && activeMainView === 'smart-wizard') {
      setActiveMainViewRaw('catalog');
    } else if (wizardMode === 'step-only' && activeMainView === 'catalog') {
      setActiveMainViewRaw('smart-wizard');
    }
  }, [wizardMode, activeMainView]);
  const [detailProductId, setDetailProductId] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState<
    'inquiry' | 'sample' | 'cart' | 'favorites' | 'saved-filters' | null
  >(null);
  const [csOpen, setCsOpen] = useState(false);
  const [csLastEvent, setCsLastEvent] = useState<string | null>(null);

  const [sampleRecords, setSampleRecords] = useState<SampleSubmissionRecord[]>(() => {
    try {
      const raw = localStorage.getItem('relay_sample_records_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [inquiryRecords, setInquiryRecords] = useState<InquirySubmissionRecord[]>(() => {
    try {
      const raw = localStorage.getItem('relay_inquiry_records_v1');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const addSampleRecord = useCallback(
    (payload: { company: string; contact: string; email: string; phone: string; address: string }) => {
      const summary = sampleItems
        .map((i) => {
          const p = RELAY_PRODUCTS.find((x) => x.id === i.productId);
          return `${p?.model ?? i.productId} × ${i.quantity}`;
        })
        .join('；');
      const totalQty = sampleItems.reduce((s, i) => s + i.quantity, 0);
      const rec: SampleSubmissionRecord = {
        id: `smp-${Date.now()}`,
        formNo: `SMP${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(
          Math.floor(100 + Math.random() * 900)
        )}`,
        status: '待审核',
        visibleStatus: '显示',
        submitter: payload.contact || '访客用户',
        submittedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
        device: 'PC端',
        ip: '127.0.0.1',
        ipLocation: '本地测试环境',
        sourceUrl: window.location.href,
        visitorSource: '直接访问',
        appName: '产品管理',
        dataSource: '继电器',
        phone: payload.phone,
        address: payload.address,
        company: payload.company,
        email: payload.email,
        note: sampleItems.map((i) => i.note).filter(Boolean).join('；') || '测试评估用途',
        contactName: payload.contact,
        purpose: '测试评估用途',
        expectedDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10),
        productSummary: summary || 'G5LE-1A4-DC12 × 2',
        totalQty: totalQty || 2,
        site: '中文简体 cn002.xuoumaill.cn',
      };
      setSampleRecords((prev) => {
        const next = [rec, ...prev];
        localStorage.setItem('relay_sample_records_v1', JSON.stringify(next));
        return next;
      });
    },
    [sampleItems]
  );

  const deleteSampleRecords = useCallback((ids: string[]) => {
    setSampleRecords((prev) => {
      const next = prev.filter((r) => !ids.includes(r.id));
      localStorage.setItem('relay_sample_records_v1', JSON.stringify(next));
      return next;
    });
  }, []);

  const addInquiryRecord = useCallback(
    (payload: { company: string; contact: string; email: string; phone: string }) => {
      const summary = inquiryItems
        .map((i) => {
          const p = RELAY_PRODUCTS.find((x) => x.id === i.productId);
          return `${p?.model ?? i.productId} × ${i.quantity}`;
        })
        .join('；');
      const totalQty = inquiryItems.reduce((s, i) => s + i.quantity, 0);
      const rec: InquirySubmissionRecord = {
        id: `inq-${Date.now()}`,
        formNo: `INQ${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(
          Math.floor(100 + Math.random() * 900)
        )}`,
        status: '待处理',
        visibleStatus: '显示',
        submitter: payload.contact || '访客用户',
        submittedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
        device: 'PC端',
        ip: '127.0.0.1',
        ipLocation: '本地测试环境',
        sourceUrl: window.location.href,
        visitorSource: '直接访问',
        contactName: payload.contact,
        appName: '产品管理',
        email: payload.email,
        dataSource: '继电器',
        phone: payload.phone,
        company: payload.company,
        requirement: inquiryItems.map((i) => i.note).filter(Boolean).join('；') || '批量采购询价',
        productSummary: summary || 'G5LE-1A4-DC12 × 100',
        totalQty: totalQty || 100,
        site: '中文简体 cn002.xuoumaill.cn',
      };
      setInquiryRecords((prev) => {
        const next = [rec, ...prev];
        localStorage.setItem('relay_inquiry_records_v1', JSON.stringify(next));
        return next;
      });
    },
    [inquiryItems]
  );

  const deleteInquiryRecords = useCallback((ids: string[]) => {
    setInquiryRecords((prev) => {
      const next = prev.filter((r) => !ids.includes(r.id));
      localStorage.setItem('relay_inquiry_records_v1', JSON.stringify(next));
      return next;
    });
  }, []);

  const triggerCsEvent = useCallback((msg: string) => {
    setCsLastEvent(msg);
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(
      createDefaultFilters(config.businessParams.currentRangeMax, config.businessParams.priceRangeMax)
    );
    setCascadeManualUnlocked(false);
    setCurrentPage(1);
  }, [config.businessParams.currentRangeMax, config.businessParams.priceRangeMax]);

  const filteredProducts = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const searchable = config.touchpointConfigs.smartSearch.searchableFields;
    const list = RELAY_PRODUCTS.filter((p) => {
      if (q) {
        const fieldMap: Record<string, string> = {
          model: p.model,
          brand: p.brand,
          seriesName: p.seriesName,
          description: p.description,
          coilVoltage: p.coilVoltage,
          contactConfig: p.contactConfig,
          mountType: p.mountType,
          features: p.features.join(' '),
        };
        const matched = searchable.some((k) => (fieldMap[k] ?? '').toLowerCase().includes(q));
        if (!matched) return false;
      }
      if (filters.industryId !== 'all' && !p.industries.includes(filters.industryId)) return false;
      if (filters.seriesId !== 'all') {
        const treeNode = findCategoryNode(filters.seriesId);
        if (treeNode) {
          if (!treeNode.seriesIds.includes(p.seriesId)) return false;
        } else if (p.seriesId !== filters.seriesId) {
          return false;
        }
      }
      if (filters.coilVoltages.length > 0 && !filters.coilVoltages.includes(p.coilVoltage)) return false;
      if (filters.contactConfigs.length > 0 && !filters.contactConfigs.includes(p.contactConfig)) return false;
      if (filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false;
      if (filters.mountTypes.length > 0 && !filters.mountTypes.includes(p.mountType)) return false;
      if (
        filters.certifications.length > 0 &&
        !filters.certifications.every((c) => p.certifications.includes(c))
      ) {
        return false;
      }
      if (p.ratedCurrent < filters.currentRange[0] || p.ratedCurrent > filters.currentRange[1]) return false;
      if (p.price < filters.priceRange[0] || p.price > filters.priceRange[1]) return false;
      return true;
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'current-asc':
        sorted.sort((a, b) => a.ratedCurrent - b.ratedCurrent);
        break;
      case 'current-desc':
        sorted.sort((a, b) => b.ratedCurrent - a.ratedCurrent);
        break;
      case 'stock-desc':
        sorted.sort((a, b) => b.stock - a.stock);
        break;
      case 'rating-desc':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case 'model-asc':
        sorted.sort((a, b) => a.model.localeCompare(b.model));
        break;
      case 'brand-asc':
        sorted.sort((a, b) => a.brand.localeCompare(b.brand));
        break;
      case 'recommended-first':
        sorted.sort((a, b) => Number(b.recommended) - Number(a.recommended));
        break;
      default:
        break;
    }
    return sorted;
  }, [filters, sortBy, config.touchpointConfigs.smartSearch.searchableFields]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count++;
    if (filters.industryId !== 'all') count++;
    if (filters.seriesId !== 'all') count++;
    count += filters.coilVoltages.length;
    count += filters.contactConfigs.length;
    count += filters.brands.length;
    count += filters.mountTypes.length;
    count += filters.certifications.length;
    if (
      filters.currentRange[0] > 0 ||
      filters.currentRange[1] < config.businessParams.currentRangeMax
    ) {
      count++;
    }
    if (
      filters.priceRange[0] > 0 ||
      filters.priceRange[1] < config.businessParams.priceRangeMax
    ) {
      count++;
    }
    return count;
  }, [filters, config.businessParams.currentRangeMax, config.businessParams.priceRangeMax]);

  const toggleCompare = useCallback(
    (id: string) => {
      if (compareIds.includes(id)) {
        setCompareIds((prev) => prev.filter((x) => x !== id));
        showToast('已移出产品对比列表', 'info');
        return;
      }
      if (compareIds.length >= config.businessParams.maxCompareCount) {
        showToast(`最多支持同时对比 ${config.businessParams.maxCompareCount} 款产品`, 'warning');
        return;
      }
      setCompareIds((prev) => [...prev, id]);
      showToast('已加入产品对比列表', 'success');
    },
    [compareIds, config.businessParams.maxCompareCount, showToast]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    showToast('已清空对比列表', 'info');
  }, [showToast]);

  const toggleFavorite = useCallback(
    (id: string) => {
      if (favoriteIds.includes(id)) {
        setFavoriteIds((prev) => prev.filter((x) => x !== id));
        showToast('已取消收藏', 'info');
        return;
      }
      setFavoriteIds((prev) => [...prev, id]);
      showToast('已加入收藏夹', 'success');
    },
    [favoriteIds, showToast]
  );

  const addToInquiry = useCallback(
    (id: string, qty = 100) => {
      const safeQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 100;
      setInquiryItems((prev) => {
        const exists = prev.find((i) => i.productId === id);
        if (exists) {
          return prev.map((i) => (i.productId === id ? { ...i, quantity: i.quantity + safeQty } : i));
        }
        return [...prev, { productId: id, quantity: safeQty, note: '' }];
      });
      showToast('已加入询价篮', 'success');
    },
    [showToast]
  );

  const updateInquiryQty = useCallback((id: string, qty: number) => {
    const safe = Math.max(1, Math.floor(Number.isFinite(qty) ? qty : 1));
    setInquiryItems((prev) => prev.map((i) => (i.productId === id ? { ...i, quantity: safe } : i)));
  }, []);

  const updateInquiryNote = useCallback((id: string, note: string) => {
    setInquiryItems((prev) => prev.map((i) => (i.productId === id ? { ...i, note } : i)));
  }, []);

  const removeFromInquiry = useCallback((id: string) => {
    setInquiryItems((prev) => prev.filter((i) => i.productId !== id));
  }, []);

  const clearInquiry = useCallback(() => {
    setInquiryItems([]);
    showToast('已清空询价篮', 'info');
  }, [showToast]);

  const addToSample = useCallback(
    (id: string, qty = 2) => {
      const maxQty = config.businessParams.maxSampleQtyPerModel;
      const safeQty = Math.min(maxQty, Math.max(1, Math.floor(Number.isFinite(qty) ? qty : 2)));
      const exists = sampleItems.find((i) => i.productId === id);
      if (exists && exists.quantity >= maxQty) {
        showToast(`每个型号最多申请 ${maxQty} 件样品`, 'warning');
        return;
      }
      setSampleItems((prev) => {
        const cur = prev.find((i) => i.productId === id);
        if (cur) {
          return prev.map((i) =>
            i.productId === id ? { ...i, quantity: Math.min(maxQty, cur.quantity + 1) } : i
          );
        }
        return [...prev, { productId: id, quantity: safeQty, note: '测试评估用途' }];
      });
      showToast('已加入样品申请清单', 'success');
    },
    [sampleItems, config.businessParams.maxSampleQtyPerModel, showToast]
  );

  const updateSampleQty = useCallback(
    (id: string, qty: number) => {
      const maxQty = config.businessParams.maxSampleQtyPerModel;
      const safe = Math.min(maxQty, Math.max(1, Math.floor(Number.isFinite(qty) ? qty : 1)));
      setSampleItems((prev) => prev.map((i) => (i.productId === id ? { ...i, quantity: safe } : i)));
    },
    [config.businessParams.maxSampleQtyPerModel]
  );

  const updateSampleNote = useCallback((id: string, note: string) => {
    setSampleItems((prev) => prev.map((i) => (i.productId === id ? { ...i, note } : i)));
  }, []);

  const removeFromSample = useCallback((id: string) => {
    setSampleItems((prev) => prev.filter((i) => i.productId !== id));
  }, []);

  const clearSample = useCallback(() => {
    setSampleItems([]);
    showToast('已清空样品申请单', 'info');
  }, [showToast]);

  // Fixed Cart add (strictly numeric quantity, never NaN)
  const addToCart = useCallback(
    (id: string, qty = 1) => {
      const safeQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1;
      const prod = RELAY_PRODUCTS.find((p) => p.id === id);
      setCartItems((prev) => {
        const exists = prev.find((i) => i.productId === id);
        if (exists) {
          return prev.map((i) =>
            i.productId === id ? { ...i, quantity: (Number(i.quantity) || 0) + safeQty } : i
          );
        }
        return [...prev, { productId: id, quantity: safeQty }];
      });
      showToast(`已将 ${prod?.model ?? '产品'} 加入购物车`, 'success');
      if (config.customerService.leadCapture.triggerOnCart) {
        triggerCsEvent(
          `您已将 ${prod?.model ?? '产品'} 加入购物车！采购满10件享9折、满50件享85折、满100件支持专属阶梯报价，现货1-3天发出。`
        );
      }
    },
    [showToast, config.customerService.leadCapture.triggerOnCart, triggerCsEvent]
  );

  const updateCartQty = useCallback((id: string, qty: number) => {
    const safe = Math.max(1, Math.floor(Number.isFinite(qty) ? qty : 1));
    setCartItems((prev) => prev.map((i) => (i.productId === id ? { ...i, quantity: safe } : i)));
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCartItems((prev) => prev.filter((i) => i.productId !== id));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    showToast('已清空购物车', 'info');
  }, [showToast]);

  const cartTotalAmount = useMemo(() => {
    return cartItems.reduce((sum, item) => {
      const prod = RELAY_PRODUCTS.find((p) => p.id === item.productId);
      if (!prod) return sum;
      const qty = Number(item.quantity) || 0;
      const tier =
        [...prod.priceTiers].reverse().find((t) => qty >= t.minQty) ?? prod.priceTiers[0];
      return sum + tier.unitPrice * qty;
    }, 0);
  }, [cartItems]);

  const toggleSelectProduct = useCallback((id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }, []);

  const selectAllVisible = useCallback((ids: string[]) => {
    setSelectedProductIds((prev) => {
      const allSelected = ids.every((id) => prev.includes(id));
      return allSelected ? prev.filter((id) => !ids.includes(id)) : Array.from(new Set([...prev, ...ids]));
    });
  }, []);

  const clearSelectedProducts = useCallback(() => setSelectedProductIds([]), []);

  const exportSelectedCsv = useCallback(() => {
    const targets = RELAY_PRODUCTS.filter((p) => selectedProductIds.includes(p.id));
    if (targets.length === 0) return;
    const headers = [
      '型号',
      '品牌',
      '系列',
      '线圈电压',
      '触点配置',
      '额定电流(A)',
      '额定电压',
      '安装类型',
      '工作温度',
      '单价(CNY)',
      '库存',
    ];
    const rows = targets.map((p) => [
      p.model,
      p.brand,
      p.seriesName,
      p.coilVoltage,
      p.contactConfig,
      String(p.ratedCurrent),
      p.ratedVoltage,
      p.mountType,
      p.operatingTemp,
      String(p.price),
      String(p.stock),
    ]);
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const d = new Date();
    a.download = `继电器选型_${d.getFullYear()}_${String(d.getMonth() + 1).padStart(2, '0')}_${String(
      d.getDate()
    ).padStart(2, '0')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`已导出 ${targets.length} 款产品数据 CSV`, 'success');
  }, [selectedProductIds, showToast]);

  const saveCurrentFilterPlan = useCallback(
    (name: string) => {
      if (savedPlans.length >= config.businessParams.maxSavedFilterPlans) {
        showToast(`最多保存 ${config.businessParams.maxSavedFilterPlans} 个筛选方案`, 'warning');
        return;
      }
      const plan: SavedFilterPlan = {
        id: `plan-${Date.now()}`,
        name: name.trim() || `筛选方案 ${savedPlans.length + 1}`,
        createdAt: new Date().toLocaleString('zh-CN', { hour12: false }),
        filters: { ...filters },
        matchCount: filteredProducts.length,
      };
      const next = [plan, ...savedPlans];
      setSavedPlans(next);
      localStorage.setItem('relay_saved_filter_plans', JSON.stringify(next));
      showToast(`已保存筛选方案「${plan.name}」`, 'success');
    },
    [savedPlans, config.businessParams.maxSavedFilterPlans, filters, filteredProducts.length, showToast]
  );

  const applyFilterPlan = useCallback(
    (plan: SavedFilterPlan) => {
      setFilters(plan.filters);
      setActiveMainView('catalog');
      setOpenModal(null);
      showToast(`已应用筛选方案「${plan.name}」`, 'success');
    },
    [showToast]
  );

  const deleteFilterPlan = useCallback(
    (id: string) => {
      const next = savedPlans.filter((p) => p.id !== id);
      setSavedPlans(next);
      localStorage.setItem('relay_saved_filter_plans', JSON.stringify(next));
      showToast('已删除筛选方案', 'info');
    },
    [savedPlans, showToast]
  );

  return (
    <CommerceContext.Provider
      value={{
        products: RELAY_PRODUCTS,
        filteredProducts,
        filters,
        setFilters,
        resetFilters,
        activeFilterCount,
        sortBy,
        setSortBy,
        pageSize,
        setPageSize,
        currentPage,
        setCurrentPage,
        viewMode,
        setViewMode,
        filterLayout,
        setFilterLayout,
        filterDisplayMode,
        setFilterDisplayMode,
        cascadeManualUnlocked,
        setCascadeManualUnlocked,
        compareIds,
        toggleCompare,
        clearCompare,
        favoriteIds,
        toggleFavorite,
        inquiryItems,
        addToInquiry,
        updateInquiryQty,
        updateInquiryNote,
        removeFromInquiry,
        clearInquiry,
        sampleItems,
        addToSample,
        updateSampleQty,
        updateSampleNote,
        removeFromSample,
        clearSample,
        cartItems,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartTotalAmount,
        selectedProductIds,
        toggleSelectProduct,
        selectAllVisible,
        clearSelectedProducts,
        exportSelectedCsv,
        savedPlans,
        saveCurrentFilterPlan,
        applyFilterPlan,
        deleteFilterPlan,
        activeMainView,
        setActiveMainView,
        detailProductId,
        setDetailProductId,
        openModal,
        setOpenModal,
        csOpen,
        setCsOpen,
        csLastEvent,
        triggerCsEvent,
        sampleRecords,
        addSampleRecord,
        deleteSampleRecords,
        inquiryRecords,
        addInquiryRecord,
        deleteInquiryRecords,
      }}
    >
      {children}
    </CommerceContext.Provider>
  );
};

export function useCommerce(): CommerceContextValue {
  const ctx = useContext(CommerceContext);
  if (!ctx) throw new Error('useCommerce must be used inside CommerceProvider');
  return ctx;
}
