import { CategoryDisplayConfig, CategoryItem, CategoryTreeNode, SeriesItem } from '../types';

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: 'relay',
    name: '继电器',
    enName: 'Relay',
    icon: 'zap',
    description: '电磁继电器、固态继电器等各类继电器产品的智能选型系统',
    enabled: true,
    isExample: false,
    productCount: 156,
    updatedAt: '2024-12-11',
    sourceApp: '产品管理',
    dataSource: '产品信息',
  },
  {
    id: 'breaker',
    name: '断路器',
    enName: 'Circuit Breaker',
    icon: 'shield',
    description: '微型断路器、塑壳断路器、框架断路器等产品选型（示例）',
    enabled: false,
    isExample: true,
    productCount: 0,
    updatedAt: '2024-12-11',
    sourceApp: '产品管理',
    dataSource: '产品列表',
  },
  {
    id: 'sensor',
    name: '传感器',
    enName: 'Sensor',
    icon: 'radio',
    description: '接近传感器、光电传感器、压力传感器等产品选型（示例）',
    enabled: false,
    isExample: true,
    productCount: 0,
    updatedAt: '2024-12-11',
    sourceApp: '产品管理',
    dataSource: '产品列表',
  },
  {
    id: 'contactor',
    name: '接触器',
    enName: 'Contactor',
    icon: 'cpu',
    description: 'AC接触器、DC接触器等各类接触器产品选型（示例）',
    enabled: false,
    isExample: true,
    productCount: 0,
    updatedAt: '2024-12-11',
    sourceApp: '产品管理',
    dataSource: '产品列表',
  },
  {
    id: 'inverter',
    name: '变频器',
    enName: 'Inverter',
    icon: 'activity',
    description: '通用变频器、专用变频器等产品选型（示例）',
    enabled: false,
    isExample: true,
    productCount: 0,
    updatedAt: '2024-12-11',
    sourceApp: '产品管理',
    dataSource: '产品列表',
  },
  {
    id: 'plc',
    name: 'PLC控制器',
    enName: 'PLC Controller',
    icon: 'server',
    description: '可编程逻辑控制器产品选型（示例）',
    enabled: false,
    isExample: true,
    productCount: 0,
    updatedAt: '2024-12-11',
    sourceApp: '产品管理',
    dataSource: '产品列表',
  },
];

export const DEFAULT_SERIES: SeriesItem[] = [
  {
    id: 'power',
    name: '功率继电器',
    description: '高负载电流切换，适用于工业电机、家电与电源控制',
    icon: 'zap',
    enabled: true,
  },
  {
    id: 'signal',
    name: '信号继电器',
    description: '低功耗高灵敏度，适用于通信、仪表与微弱信号切换',
    icon: 'radio',
    enabled: true,
  },
  {
    id: 'ssr',
    name: '固态继电器',
    description: '无触点长寿命高频开关，抗震动耐腐蚀',
    icon: 'cpu',
    enabled: true,
  },
  {
    id: 'time',
    name: '时间继电器',
    description: '精准延时控制，适用于产线时序与自动化配电',
    icon: 'clock',
    enabled: true,
  },
  {
    id: 'automotive',
    name: '车用继电器',
    description: '宽温耐震高可靠，适用于新能源汽车与车载电控',
    icon: 'car',
    enabled: true,
  },
];

export const RELAY_CATEGORY_TREE: CategoryTreeNode[] = [
  {
    id: 'cat-electromagnetic',
    name: '电磁继电器',
    description: '经典电磁驱动触点继电器，覆盖高功率与精密弱电信号控制',
    icon: '⚡',
    seriesIds: ['power', 'signal'],
    children: [
      {
        id: 'power',
        name: '功率继电器',
        description: '高负载电流切换，适用于工业电机、家电与电源控制',
        icon: '⚡',
        parentId: 'cat-electromagnetic',
        seriesIds: ['power'],
      },
      {
        id: 'signal',
        name: '信号继电器',
        description: '低功耗高灵敏度，适用于通信、仪表与微弱信号切换',
        icon: '📡',
        parentId: 'cat-electromagnetic',
        seriesIds: ['signal'],
      },
    ],
  },
  {
    id: 'cat-solid-timing',
    name: '固态与定时继电器',
    description: '无触点半导体开关与高精度时序延时控制模块',
    icon: '🔌',
    seriesIds: ['ssr', 'time'],
    children: [
      {
        id: 'ssr',
        name: '固态继电器',
        description: '无触点长寿命高频开关，抗震动耐腐蚀',
        icon: '🔌',
        parentId: 'cat-solid-timing',
        seriesIds: ['ssr'],
      },
      {
        id: 'time',
        name: '时间继电器',
        description: '精准延时控制，适用于产线时序与自动化配电',
        icon: '⏱️',
        parentId: 'cat-solid-timing',
        seriesIds: ['time'],
      },
    ],
  },
  {
    id: 'cat-automotive-special',
    name: '车用与特种继电器',
    description: '宽温耐震、车规级 AEC-Q200 认证的高可靠性继电器',
    icon: '🚗',
    seriesIds: ['automotive'],
    children: [
      {
        id: 'automotive',
        name: '车用继电器',
        description: '宽温耐震高可靠，适用于新能源汽车与车载电控',
        icon: '🚗',
        parentId: 'cat-automotive-special',
        seriesIds: ['automotive'],
      },
    ],
  },
];

export interface ResolvedDisplayCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  seriesIds: string[];
  level: 0 | 1;
  parentName?: string;
}

export function flattenCategoryTree(nodes: CategoryTreeNode[]): CategoryTreeNode[] {
  const out: CategoryTreeNode[] = [];
  for (const n of nodes) {
    out.push(n);
    if (n.children?.length) {
      out.push(...flattenCategoryTree(n.children));
    }
  }
  return out;
}

export function findCategoryNode(id: string, nodes: CategoryTreeNode[] = RELAY_CATEGORY_TREE): CategoryTreeNode | undefined {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.children?.length) {
      const found = findCategoryNode(id, n.children);
      if (found) return found;
    }
  }
  return undefined;
}

/**
 * Resolves the exact list of categories to render on the B2C frontend
 * based on `categoryDisplay.mode` ('all' | 'custom') and `categoryDisplay.scope`
 * ('selected-only' | 'children-only' | 'parent-and-children').
 */
export function resolveDisplayCategories(
  cfg: CategoryDisplayConfig,
  enabledSeriesIds?: string[]
): ResolvedDisplayCategory[] {
  const isSeriesAllowed = (seriesIds: string[]) =>
    !enabledSeriesIds || seriesIds.some((sid) => enabledSeriesIds.includes(sid));

  if (cfg.mode === 'all') {
    const out: ResolvedDisplayCategory[] = [];
    for (const parent of RELAY_CATEGORY_TREE) {
      if (parent.children?.length) {
        for (const child of parent.children) {
          if (isSeriesAllowed(child.seriesIds)) {
            out.push({
              id: child.id,
              name: child.name,
              description: child.description,
              icon: child.icon,
              seriesIds: child.seriesIds,
              level: 1,
              parentName: parent.name,
            });
          }
        }
      }
    }
    return out;
  }

  const selectedSet = new Set(cfg.selectedIds);
  const out: ResolvedDisplayCategory[] = [];
  const added = new Set<string>();

  const pushNode = (node: CategoryTreeNode, level: 0 | 1, parentName?: string) => {
    if (added.has(node.id) || !isSeriesAllowed(node.seriesIds)) return;
    added.add(node.id);
    out.push({
      id: node.id,
      name: node.name,
      description: node.description,
      icon: node.icon,
      seriesIds: node.seriesIds,
      level,
      parentName,
    });
  };

  if (cfg.scope === 'selected-only') {
    for (const parent of RELAY_CATEGORY_TREE) {
      if (selectedSet.has(parent.id)) {
        pushNode(parent, 0);
      }
      for (const child of parent.children ?? []) {
        if (selectedSet.has(child.id)) {
          pushNode(child, 1, parent.name);
        }
      }
    }
    return out;
  }

  if (cfg.scope === 'children-only') {
    for (const parent of RELAY_CATEGORY_TREE) {
      const parentSelected = selectedSet.has(parent.id);
      if (parentSelected && parent.children?.length) {
        for (const child of parent.children) {
          pushNode(child, 1, parent.name);
        }
      } else {
        for (const child of parent.children ?? []) {
          if (selectedSet.has(child.id)) {
            pushNode(child, 1, parent.name);
          }
        }
      }
    }
    return out;
  }

  // 'parent-and-children'
  for (const parent of RELAY_CATEGORY_TREE) {
    const parentSelected = selectedSet.has(parent.id);
    const anyChildSelected = (parent.children ?? []).some((c) => selectedSet.has(c.id));
    if (parentSelected || anyChildSelected) {
      pushNode(parent, 0);
      for (const child of parent.children ?? []) {
        if (parentSelected || selectedSet.has(child.id)) {
          pushNode(child, 1, parent.name);
        }
      }
    }
  }
  return out;
}
