import {
  CheckCircle2,
  Database,
  Download,
  GraduationCap,
  MonitorSmartphone,
  ShieldCheck,
  Smartphone,
  Wifi,
  Zap,
} from 'lucide-react';
import { getRuntimePlatform } from '../native';
import { triggerPWAInstall } from '../pwa';

interface AboutPageProps {
  quizCount: number;
  questionCount: number;
  attemptCount: number;
  bookmarkCount: number;
  isOnline: boolean;
  canInstallPWA: boolean;
}

export function AboutPage({
  quizCount,
  questionCount,
  attemptCount,
  bookmarkCount,
  isOnline,
  canInstallPWA,
}: AboutPageProps) {
  const platform = getRuntimePlatform();
  const features = [
    {
      title: 'Fully Offline',
      desc: 'Service Worker asset caching ensures full functionality without internet.',
      icon: Wifi,
      color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
    },
    {
      title: 'PWA Installable',
      desc: 'Install QuizPro on desktop or mobile home screens for a native app feel.',
      icon: Smartphone,
      color: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400',
    },
    {
      title: 'Local Storage (IndexedDB)',
      desc: 'Powered by Dexie.js for fast, reliable, structured offline persistence.',
      icon: Database,
      color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
    },
    {
      title: 'Responsive Design',
      desc: 'Seamlessly adapts across widescreen desktops, tablets, and mobile phones.',
      icon: MonitorSmartphone,
      color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
    },
    {
      title: 'Secure & Reliable',
      desc: 'Your quiz data and results stay private on your own device.',
      icon: ShieldCheck,
      color: 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400',
    },
    {
      title: 'Modern & Fast',
      desc: 'Built with React 19, TypeScript, and Tailwind CSS for instant transitions.',
      icon: Zap,
      color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#132140] via-[#1E3A8A] to-[#2563EB] p-6 sm:p-8 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-xs">
            <GraduationCap className="h-9 w-9 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-2xl font-extrabold">QuizPro</h2>
              <span className="rounded-full bg-emerald-400/20 border border-emerald-300/30 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
                {isOnline ? 'Online • Offline Ready' : 'Offline Mode Active'}
              </span>
            </div>
            <p className="mt-1 text-sm text-blue-100 max-w-xl">
              Learn • Practice • Excel. An offline-first quiz platform with built-in authoring, analytics, bookmarks, and zero server dependency.
            </p>
          </div>
        </div>

        {canInstallPWA && platform === 'web' ? (
          <button
            type="button"
            onClick={() => void triggerPWAInstall()}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-slate-900 shadow-md hover:bg-blue-50 transition shrink-0"
          >
            <Download className="h-4 w-4" />
            Install App
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white shrink-0">
            <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            {platform === 'android'
              ? 'Android Native'
              : platform === 'ios'
              ? 'iOS Native'
              : 'PWA Ready'}
          </div>
        )}
      </div>

      {/* Live IndexedDB Storage Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Stored Quizzes', val: quizCount },
          { label: 'Stored Questions', val: questionCount },
          { label: 'Saved Attempts', val: attemptCount },
          { label: 'Bookmarks', val: bookmarkCount },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 shadow-xs text-center"
          >
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {stat.val}
            </div>
            <div className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              {stat.label}
            </div>
          </div>
        ))}
      </div>

      {/* 6 Feature Cards matching bottom strip of reference */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div
              key={f.title}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-xs flex items-start gap-4"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${f.color}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {f.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
