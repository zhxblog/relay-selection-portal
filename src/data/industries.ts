import { IndustryItem } from '../types';

export const DEFAULT_INDUSTRIES: IndustryItem[] = [
  {
    id: 'industrial-automation',
    name: '工业自动化',
    subtitle: 'PLC控制、电机驱动、生产线自动化',
    icon: 'factory',
    enabled: true,
  },
  {
    id: 'power-system',
    name: '电力系统',
    subtitle: '智能电网、配电柜、电力监控',
    icon: 'zap',
    enabled: true,
  },
  {
    id: 'automotive',
    name: '汽车制造',
    subtitle: '车载电子、充电桩、新能源汽车',
    icon: 'car',
    enabled: true,
  },
  {
    id: 'smart-building',
    name: '楼宇智能',
    subtitle: '照明控制、HVAC、门禁系统',
    icon: 'building',
    enabled: true,
  },
  {
    id: 'medical',
    name: '医疗设备',
    subtitle: '医疗仪器、诊断设备、手术设备',
    icon: 'heart-pulse',
    enabled: true,
  },
  {
    id: 'home-appliance',
    name: '家电控制',
    subtitle: '白色家电、小家电、智能家居',
    icon: 'home',
    enabled: true,
  },
  {
    id: 'new-energy',
    name: '新能源',
    subtitle: '光伏逆变器、储能系统、充电桩',
    icon: 'sun',
    enabled: true,
  },
  {
    id: 'rail-transit',
    name: '轨道交通',
    subtitle: '列车控制、信号系统、站台设备',
    icon: 'train',
    enabled: true,
  },
  {
    id: 'telecom',
    name: '通信设备',
    subtitle: '基站、机房、网络设备',
    icon: 'wifi',
    enabled: true,
  },
  {
    id: 'security',
    name: '安防系统',
    subtitle: '监控设备、门禁、报警系统',
    icon: 'shield-check',
    enabled: true,
  },
];
