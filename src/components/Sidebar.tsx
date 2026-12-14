import {
  BarChart3,
  Bookmark,
  CheckCircle2,
  GraduationCap,
  Home,
  Info,
  Play,
  Settings,
  SlidersHorizontal,
  WifiOff,
  X,
} from 'lucide-react';
import type { NavPage } from '../types/quiz';

interface SidebarProps {
  currentPage: NavPage;
  onNavigate: (page: NavPage) => void;
  isOpen: boolean;
  onClose: () => void;
  isOnline: boolean;
  bookmarkCount: number;
}

interface NavItem {
  id: NavPage;
  label: string;
  icon: typeof Home;
  badge?: number;
}

export function Sidebar({
  currentPage,
  onNavigate,
  isOpen,
  onClose,
  isOnline,
  bookmarkCount,
}: SidebarProps) {
  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'take-quiz', label: 'Take Quiz', icon: Play },
    { id: 'my-results', label: 'My Results', icon: BarChart3 },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark, badge: bookmarkCount },
    { id: 'admin', label: 'Admin Panel', icon: Settings },
    { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
    { id: 'about', label: 'About', icon: Info },
  ];

  const isNavActive = (id: NavPage) => {
    if (id === 'take-quiz' && (currentPage === 'quiz-player' || currentPage === 'quiz-results')) {
      return true;
    }
    return currentPage === id;
  };

  const handleSelect = (page: NavPage) => {
    onNavigate(page);
    onClose();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col pt-safe pb-safe bg-gradient-to-b from-[#132140] via-[#101C36] to-[#0B152A] text-white select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-5">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left focus:outline-none group"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-blue-600/30 transition-transform group-hover:scale-105">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight text-white leading-tight">
              QuizPro
            </div>
            <div className="text-[11px] font-medium text-slate-300/80">
              Learn • Practice • Excel
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onClose}
          className="lg:hidden rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5 px-3 py-2 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                active
                  ? 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-md shadow-blue-950/50'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon
                  className={`h-[18px] w-[18px] ${
                    active ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-slate-300'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Offline Badge */}
      <div className="p-4 mt-auto">
        <div className="flex items-center gap-3 rounded-xl bg-[#19294B] border border-white/10 px-3.5 py-3 shadow-inner">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
              isOnline ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          >
            {isOnline ? (
              <CheckCircle2 className="h-5 w-5 text-white" />
            ) : (
              <WifiOff className="h-4 w-4 text-white" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">
              {isOnline ? 'Works Offline' : 'Offline Active'}
            </div>
            <div className="text-[11px] text-slate-300/80 truncate">
              No internet required
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 xl:w-64 shrink-0 h-screen sticky top-0 z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onClose}
          />
          <aside className="relative w-64 max-w-[80vw] h-full shadow-2xl z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
