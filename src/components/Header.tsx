import {
  ChevronDown,
  GraduationCap,
  Menu,
  Moon,
  Settings,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { NavPage } from '../types/quiz';

interface HeaderProps {
  userName: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenMenu: () => void;
  onNavigate: (page: NavPage) => void;
  currentPage: NavPage;
}

const PAGE_TITLES: Record<NavPage, { title: string; subtitle: string }> = {
  dashboard: {
    title: '',
    subtitle: 'Continue your learning journey with QuizPro',
  },
  'take-quiz': {
    title: 'Take a Quiz',
    subtitle: 'Choose a subject and test your knowledge offline',
  },
  'quiz-player': {
    title: 'Quiz Session',
    subtitle: 'Stay focused — your progress is saved locally',
  },
  'quiz-results': {
    title: 'Quiz Results',
    subtitle: 'Review your score and detailed explanations',
  },
  'my-results': {
    title: 'My Results',
    subtitle: 'Track your quiz history and score progression',
  },
  bookmarks: {
    title: 'Bookmarked Questions',
    subtitle: 'Review questions you saved for extra practice',
  },
  admin: {
    title: 'Admin Panel',
    subtitle: 'Create, edit, import, and export quizzes offline',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Personalize your profile, theme, and quiz preferences',
  },
  about: {
    title: 'About QuizPro',
    subtitle: 'Offline-first PWA powered by IndexedDB & Dexie.js',
  },
};

export function Header({
  userName,
  theme,
  onToggleTheme,
  onOpenMenu,
  onNavigate,
  currentPage,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const initial = (userName.trim()[0] || 'D').toUpperCase();
  const pageInfo = PAGE_TITLES[currentPage];
  const isDashboard = currentPage === 'dashboard';

  return (
    <header className="sticky top-0 z-10 pt-safe bg-[#F4F7FE]/90 dark:bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 py-3.5">
      <div className="flex items-center justify-between gap-4">
        {/* Mobile Brand + Hamburger vs Desktop Greeting */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMenu}
            className="lg:hidden inline-flex items-center justify-center rounded-xl p-2 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs hover:bg-slate-50"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Mobile compact brand */}
          <div className="flex lg:hidden items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-xs">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-base font-bold text-slate-900 dark:text-white">
              QuizPro
            </span>
          </div>

          {/* Desktop page title / greeting */}
          <div className="hidden lg:block min-w-0">
            <h1 className="text-xl xl:text-2xl font-bold tracking-tight text-slate-900 dark:text-white truncate">
              {isDashboard ? `Welcome back, ${userName}! 👋` : pageInfo.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
              {pageInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Right Controls: Theme Toggle + User Avatar */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Theme Toggle Switch matching reference */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex items-center gap-2 rounded-full bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700 px-2.5 py-1.5 shadow-xs hover:border-blue-300 dark:hover:border-slate-600 transition"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            <Sun
              className={`h-4 w-4 transition-colors ${
                theme === 'light' ? 'text-amber-500' : 'text-slate-400'
              }`}
            />
            <span
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                theme === 'dark' ? 'bg-blue-600' : 'bg-[#2563EB]'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                  theme === 'dark' ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </span>
            <Moon
              className={`h-4 w-4 transition-colors ${
                theme === 'dark' ? 'text-blue-400' : 'text-slate-400'
              }`}
            />
          </button>

          {/* User Avatar Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex items-center gap-1.5 rounded-full p-0.5 pr-2 hover:bg-white dark:hover:bg-slate-800 transition"
              aria-label="User menu"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-sm font-bold text-white shadow-sm">
                {initial}
              </div>
              <ChevronDown className="h-4 w-4 text-slate-500 dark:text-slate-400 hidden sm:block" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl py-2 z-30">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {userName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Offline Learner
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate('settings');
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <SlidersHorizontal className="h-4 w-4 text-slate-400" />
                  Profile & Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onNavigate('admin');
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  Admin Panel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile greeting banner on Dashboard */}
      {isDashboard && (
        <div className="mt-2.5 lg:hidden">
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">
            Welcome back, {userName}! 👋
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Continue your learning journey with QuizPro
          </p>
        </div>
      )}
    </header>
  );
}
