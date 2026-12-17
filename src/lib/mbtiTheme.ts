import { MbtiGroup } from '@/src/data/mbtiData';

export interface GroupTheme {
  label: string;
  badge: string;
  accentText: string;
  accentBg: string;
  chartStroke: string;
  chartFill: string;
}

export const GROUP_THEME: Record<MbtiGroup, GroupTheme> = {
  NT: {
    label: 'NT 분석가형',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentText: 'text-indigo-600',
    accentBg: 'bg-indigo-600',
    chartStroke: '#4f46e5',
    chartFill: '#6366f1',
  },
  NF: {
    label: 'NF 외교관형',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accentText: 'text-emerald-600',
    accentBg: 'bg-emerald-600',
    chartStroke: '#059669',
    chartFill: '#10b981',
  },
  SJ: {
    label: 'SJ 관리자형',
    badge: 'bg-sky-50 text-sky-700 border-sky-200',
    accentText: 'text-sky-600',
    accentBg: 'bg-sky-600',
    chartStroke: '#0284c7',
    chartFill: '#0ea5e9',
  },
  SP: {
    label: 'SP 탐험가형',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    accentText: 'text-amber-600',
    accentBg: 'bg-amber-600',
    chartStroke: '#d97706',
    chartFill: '#f59e0b',
  },
};
