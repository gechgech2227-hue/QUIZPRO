import {
  Atom,
  BookOpen,
  Calculator,
  Code2,
  Globe,
  Lightbulb,
  type LucideIcon,
} from 'lucide-react';

export interface CategoryStyle {
  name: string;
  shortName: string;
  icon: LucideIcon;
  cardBg: string;
  darkCardBg: string;
  iconColor: string;
  badgeBg: string;
  badgeText: string;
  accentHex: string;
}

export const DEFAULT_CATEGORIES = [
  'Science',
  'Mathematics',
  'History',
  'Geography',
  'Computer Science',
  'General Knowledge',
] as const;

const CATEGORY_STYLE_MAP: Record<string, CategoryStyle> = {
  Science: {
    name: 'Science',
    shortName: 'Science',
    icon: Atom,
    cardBg: 'bg-[#D6E8FF] hover:bg-[#C6E0FF]',
    darkCardBg: 'dark:bg-blue-950/60 dark:hover:bg-blue-900/60 dark:border dark:border-blue-800/40',
    iconColor: 'text-[#2563EB] dark:text-blue-400',
    badgeBg: 'bg-[#2563EB]',
    badgeText: 'text-blue-700 dark:text-blue-300',
    accentHex: '#2563EB',
  },
  Mathematics: {
    name: 'Mathematics',
    shortName: 'Math',
    icon: Calculator,
    cardBg: 'bg-[#B9F3D2] hover:bg-[#A6EDC5]',
    darkCardBg: 'dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 dark:border dark:border-emerald-800/40',
    iconColor: 'text-[#16A34A] dark:text-emerald-400',
    badgeBg: 'bg-[#16A34A]',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    accentHex: '#16A34A',
  },
  History: {
    name: 'History',
    shortName: 'History',
    icon: BookOpen,
    cardBg: 'bg-[#E2D5FF] hover:bg-[#D5C3FF]',
    darkCardBg: 'dark:bg-violet-950/60 dark:hover:bg-violet-900/60 dark:border dark:border-violet-800/40',
    iconColor: 'text-[#7C3AED] dark:text-violet-400',
    badgeBg: 'bg-[#7C3AED]',
    badgeText: 'text-violet-700 dark:text-violet-300',
    accentHex: '#7C3AED',
  },
  Geography: {
    name: 'Geography',
    shortName: 'Geography',
    icon: Globe,
    cardBg: 'bg-[#FDE2B8] hover:bg-[#FCD59B]',
    darkCardBg: 'dark:bg-amber-950/60 dark:hover:bg-amber-900/60 dark:border dark:border-amber-800/40',
    iconColor: 'text-[#D97706] dark:text-amber-400',
    badgeBg: 'bg-[#D97706]',
    badgeText: 'text-amber-700 dark:text-amber-300',
    accentHex: '#D97706',
  },
  'Computer Science': {
    name: 'Computer Science',
    shortName: 'CS',
    icon: Code2,
    cardBg: 'bg-[#CBEBFB] hover:bg-[#B8E3FA]',
    darkCardBg: 'dark:bg-sky-950/60 dark:hover:bg-sky-900/60 dark:border dark:border-sky-800/40',
    iconColor: 'text-[#0284C7] dark:text-sky-400',
    badgeBg: 'bg-[#0284C7]',
    badgeText: 'text-sky-700 dark:text-sky-300',
    accentHex: '#0284C7',
  },
  'General Knowledge': {
    name: 'General Knowledge',
    shortName: 'General',
    icon: Lightbulb,
    cardBg: 'bg-[#CDF7D8] hover:bg-[#B8F2C8]',
    darkCardBg: 'dark:bg-green-950/60 dark:hover:bg-green-900/60 dark:border dark:border-green-800/40',
    iconColor: 'text-[#15803D] dark:text-green-400',
    badgeBg: 'bg-[#15803D]',
    badgeText: 'text-green-700 dark:text-green-300',
    accentHex: '#15803D',
  },
};

const FALLBACK_STYLE: CategoryStyle = {
  name: 'General',
  shortName: 'General',
  icon: BookOpen,
  cardBg: 'bg-slate-100 hover:bg-slate-200',
  darkCardBg: 'dark:bg-slate-800/70 dark:hover:bg-slate-800 dark:border dark:border-slate-700',
  iconColor: 'text-slate-600 dark:text-slate-300',
  badgeBg: 'bg-slate-600',
  badgeText: 'text-slate-700 dark:text-slate-300',
  accentHex: '#475569',
};

export function getCategoryStyle(category: string): CategoryStyle {
  return CATEGORY_STYLE_MAP[category] ?? { ...FALLBACK_STYLE, name: category, shortName: category };
}
