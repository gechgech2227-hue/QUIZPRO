import {
  Award,
  BarChart3,
  Clock,
  Eye,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { QuizAttempt } from '../types/quiz';
import { getCategoryStyle } from '../utils/categories';
import { formatMS, formatRelativeTime } from '../utils/formatters';

interface MyResultsPageProps {
  attempts: QuizAttempt[];
  onViewAttempt: (attempt: QuizAttempt) => void;
  onDeleteAttempt: (id: number) => Promise<void>;
  onStartQuizPage: () => void;
}

export function MyResultsPage({
  attempts,
  onViewAttempt,
  onDeleteAttempt,
  onStartQuizPage,
}: MyResultsPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const categories = useMemo(() => {
    const set = new Set<string>(attempts.map((a) => a.category));
    return ['All', ...Array.from(set)];
  }, [attempts]);

  const sortedAttempts = useMemo(() => {
    return [...attempts]
      .filter((a) => categoryFilter === 'All' || a.category === categoryFilter)
      .sort((a, b) => b.completedAt - a.completedAt);
  }, [attempts, categoryFilter]);

  const avgScore =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length
        )
      : 0;
  const bestScore =
    attempts.length > 0
      ? Math.max(...attempts.map((a) => a.percentage))
      : 0;
  const totalMinutes = Math.round(
    attempts.reduce((s, a) => s + a.timeSpentSeconds, 0) / 60
  );

  return (
    <div className="space-y-6">
      {/* Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <BarChart3 className="h-4 w-4 text-blue-500" />
            Total Attempts
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            {attempts.length}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Award className="h-4 w-4 text-emerald-500" />
            Average Score
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            {avgScore}%
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Trophy className="h-4 w-4 text-amber-500" />
            Best Score
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            {bestScore}%
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Clock className="h-4 w-4 text-violet-500" />
            Study Time
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white">
            {totalMinutes} min
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                categoryFilter === cat
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Results List */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xs overflow-hidden">
        {sortedAttempts.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              No quiz results recorded yet
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Complete any quiz to see your score history here.
            </p>
            <button
              type="button"
              onClick={onStartQuizPage}
              className="mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Take a Quiz
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {sortedAttempts.map((attempt) => {
              const style = getCategoryStyle(attempt.category);
              const Icon = style.icon;
              return (
                <div
                  key={attempt.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:px-6 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.cardBg} ${style.darkCardBg}`}
                    >
                      <Icon className={`h-5 w-5 ${style.iconColor}`} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                        {attempt.quizTitle}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{attempt.category}</span>
                        <span>•</span>
                        <span>
                          {attempt.score} / {attempt.totalQuestions} correct
                        </span>
                        <span>•</span>
                        <span>{formatMS(attempt.timeSpentSeconds)}</span>
                        <span>•</span>
                        <span>{formatRelativeTime(attempt.completedAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        attempt.percentage >= 80
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : attempt.percentage >= 60
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {attempt.percentage}%
                    </span>

                    <button
                      type="button"
                      onClick={() => onViewAttempt(attempt)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Review
                    </button>

                    {attempt.id !== undefined && (
                      <button
                        type="button"
                        onClick={() => void onDeleteAttempt(attempt.id!)}
                        className="rounded-xl p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition"
                        title="Delete attempt"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
