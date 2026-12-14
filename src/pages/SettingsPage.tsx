import {
  Check,
  Database,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useState } from 'react';
import type { AppSettings } from '../types/quiz';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  onResetSampleData: () => Promise<void>;
  onClearHistory: () => Promise<void>;
}

export function SettingsPage({
  settings,
  onUpdateSettings,
  onResetSampleData,
  onClearHistory,
}: SettingsPageProps) {
  const [nameInput, setNameInput] = useState(settings.userName);
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(
    null
  );

  const showToast = (msg: string) => {
    setSavedToast(msg);
    window.setTimeout(() => setSavedToast(null), 2500);
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'Demu';
    await onUpdateSettings({ userName: cleaned });
    setNameInput(cleaned);
    showToast('Profile name updated.');
  };

  return (
    <div className="max-w-3xl space-y-6">
      {savedToast && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          <Check className="h-4 w-4" />
          {savedToast}
        </div>
      )}

      {/* Profile */}
      <form
        onSubmit={(e) => void handleSaveName(e)}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 shadow-xs space-y-4"
      >
        <div className="flex items-center gap-2.5">
          <User className="h-5 w-5 text-[#2563EB]" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Learner Profile
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder="Your display name"
            className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
          >
            <Save className="h-4 w-4" />
            Save Name
          </button>
        </div>
      </form>

      {/* Appearance & Quiz Preferences */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 shadow-xs space-y-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Appearance & Quiz Behavior
        </h2>

        {/* Theme */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              Color Theme
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Switch between light and dark interface modes
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            <button
              type="button"
              onClick={() => void onUpdateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                settings.theme === 'light'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Sun className="h-3.5 w-3.5" /> Light
            </button>
            <button
              type="button"
              onClick={() => void onUpdateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                settings.theme === 'dark'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Moon className="h-3.5 w-3.5" /> Dark
            </button>
          </div>
        </div>

        <hr className="border-slate-100 dark:border-slate-800" />

        {/* Toggle rows */}
        {[
          {
            key: 'showTimer' as const,
            title: 'Show Countdown Timer',
            desc: 'Display remaining quiz time in the top-right corner',
            value: settings.showTimer,
          },
          {
            key: 'confirmSubmit' as const,
            title: 'Confirm Before Submitting',
            desc: 'Show a confirmation prompt before finishing a quiz',
            value: settings.confirmSubmit,
          },
          {
            key: 'confettiEnabled' as const,
            title: 'Celebration Confetti',
            desc: 'Animate confetti on the results page when scoring 50% or higher',
            value: settings.confettiEnabled,
          },
        ].map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between gap-4"
          >
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {item.title}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {item.desc}
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void onUpdateSettings({ [item.key]: !item.value })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                item.value ? 'bg-[#2563EB]' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                  item.value ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Local Storage Management */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5">
          <Database className="h-5 w-5 text-[#2563EB]" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Local Storage (IndexedDB)
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          All quizzes, scores, and bookmarks are stored locally in your browser&apos;s IndexedDB via Dexie.js.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            Restore Default Sample Data
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 px-4 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50"
          >
            <Trash2 className="h-4 w-4" />
            Clear Quiz History
          </button>
        </div>
      </div>

      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {confirmAction === 'reset'
                ? 'Restore Sample Data?'
                : 'Clear Quiz History?'}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              {confirmAction === 'reset'
                ? 'This will replace all current quizzes, attempts, and bookmarks with the default QuizPro starter set.'
                : 'This will permanently delete all recorded quiz attempts from IndexedDB.'}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (confirmAction === 'reset') {
                    await onResetSampleData();
                    showToast('Default sample data restored.');
                  } else {
                    await onClearHistory();
                    showToast('Quiz history cleared.');
                  }
                  setConfirmAction(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
