import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ClipboardList,
  Star,
  Trophy,
} from 'lucide-react';
import type { NavPage, Quiz, QuizAttempt } from '../types/quiz';
import { DEFAULT_CATEGORIES, getCategoryStyle } from '../utils/categories';
import { formatRelativeTime } from '../utils/formatters';
import { TrophyIllustration } from '../components/TrophyIllustration';

interface DashboardPageProps {
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  onNavigate: (page: NavPage) => void;
  onSelectCategory: (category: string) => void;
  onViewAttempt: (attempt: QuizAttempt) => void;
}

export function DashboardPage({
  quizzes,
  attempts,
  onNavigate,
  onSelectCategory,
  onViewAttempt,
}: DashboardPageProps) {
  const totalQuizzes = quizzes.length;
  const completedDistinct = new Set(attempts.map((a) => a.quizId)).size;
  const avgScore =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length
        )
      : 0;
  const highestScore =
    attempts.length > 0
      ? Math.max(...attempts.map((a) => a.percentage))
      : 0;

  // Build category counts preserving the 6 core categories first
  const categoryCounts = new Map<string, number>();
  for (const cat of DEFAULT_CATEGORIES) {
    categoryCounts.set(cat, 0);
  }
  for (const quiz of quizzes) {
    categoryCounts.set(quiz.category, (categoryCounts.get(quiz.category) ?? 0) + 1);
  }
  const categoryList = Array.from(categoryCounts.entries()).slice(0, 6);
  const recentAttempts = [...attempts]
    .sort((a, b) => b.completedAt - a.completedAt)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Mobile Hero Stat Card matching mobile mockup */}
      <div className="sm:hidden rounded-2xl bg-gradient-to-r from-[#5B4CE6] to-[#4338CA] p-4 text-white shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <ClipboardList className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-xs font-medium text-indigo-100">
                Total Quizzes
              </div>
              <div className="text-2xl font-bold">{totalQuizzes}</div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-right">
            <div>
              <div className="text-[11px] text-indigo-100">Completed</div>
              <div className="text-sm font-bold">{completedDistinct}</div>
            </div>
            <div>
              <div className="text-[11px] text-indigo-100">Avg Score</div>
              <div className="text-sm font-bold">{avgScore}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Pastel Stat Cards */}
      <section className="hidden sm:grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Quizzes */}
        <button
          type="button"
          onClick={() => onNavigate('take-quiz')}
          className="flex items-center gap-4 rounded-2xl bg-[#D6E8FF] dark:bg-blue-950/60 dark:border dark:border-blue-800/40 px-5 py-4 text-left shadow-xs hover:shadow-md transition-all group"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#2563EB] text-white shadow-sm group-hover:scale-105 transition-transform">
            <ClipboardList className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-blue-200">
              Total Quizzes
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
              {totalQuizzes}
            </div>
          </div>
        </button>

        {/* Completed */}
        <button
          type="button"
          onClick={() => onNavigate('my-results')}
          className="flex items-center gap-4 rounded-2xl bg-[#B5F2D2] dark:bg-emerald-950/60 dark:border dark:border-emerald-800/40 px-5 py-4 text-left shadow-xs hover:shadow-md transition-all group"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] text-white shadow-sm group-hover:scale-105 transition-transform">
            <Check className="h-6 w-6 stroke-[2.75]" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-emerald-200">
              Completed
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
              {completedDistinct}
            </div>
          </div>
        </button>

        {/* Average Score */}
        <button
          type="button"
          onClick={() => onNavigate('my-results')}
          className="flex items-center gap-4 rounded-2xl bg-[#E1D3FF] dark:bg-violet-950/60 dark:border dark:border-violet-800/40 px-5 py-4 text-left shadow-xs hover:shadow-md transition-all group"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED] text-amber-300 shadow-sm group-hover:scale-105 transition-transform">
            <Trophy className="h-6 w-6 fill-amber-300 text-amber-300" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-violet-200">
              Average Score
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
              {avgScore}%
            </div>
          </div>
        </button>

        {/* Highest Score */}
        <button
          type="button"
          onClick={() => onNavigate('my-results')}
          className="flex items-center gap-4 rounded-2xl bg-[#FCE4B2] dark:bg-amber-950/60 dark:border dark:border-amber-800/40 px-5 py-4 text-left shadow-xs hover:shadow-md transition-all group"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B] text-white shadow-sm group-hover:scale-105 transition-transform">
            <Star className="h-6 w-6 fill-white" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-amber-200">
              Highest Score
            </div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight mt-0.5">
              {highestScore}%
            </div>
          </div>
        </button>
      </section>

      {/* Main Bento Grid: Categories (5) + Recent Activity (4) + Keep Learning (3) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Quiz Categories */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-xs flex flex-col">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Quiz Categories
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Browse by subject
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('take-quiz')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-3 flex-1">
            {categoryList.map(([cat, count]) => {
              const style = getCategoryStyle(cat);
              const Icon = style.icon;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onSelectCategory(cat)}
                  className={`flex flex-col items-center justify-center rounded-2xl p-4 text-center transition-all hover:scale-[1.02] hover:shadow-sm ${style.cardBg} ${style.darkCardBg}`}
                >
                  <Icon className={`h-8 w-8 mb-2.5 ${style.iconColor}`} />
                  <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-white leading-snug">
                    {cat}
                  </span>
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-0.5">
                    {count} {count === 1 ? 'Quiz' : 'Quizzes'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Recent Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('my-results')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {recentAttempts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <Award className="h-10 w-10 text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                No quizzes completed yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('take-quiz')}
                className="mt-3 text-xs font-semibold text-[#2563EB] hover:underline"
              >
                Take your first quiz →
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 flex-1 flex flex-col justify-center">
              {recentAttempts.map((attempt, idx) => {
                const isTrophy = idx === 1 || attempt.percentage === 100;
                return (
                  <button
                    key={attempt.id ?? idx}
                    type="button"
                    onClick={() => onViewAttempt(attempt)}
                    className="flex w-full items-center gap-3.5 py-3 first:pt-1 last:pb-1 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 rounded-xl px-2 -mx-2 transition"
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        isTrophy
                          ? 'bg-[#7C3AED] text-amber-300'
                          : 'bg-[#16A34A] text-white'
                      }`}
                    >
                      {isTrophy ? (
                        <Trophy className="h-5 w-5 fill-amber-300 text-amber-300" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {attempt.quizTitle}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {attempt.percentage}%
                        </span>{' '}
                        • {formatRelativeTime(attempt.completedAt)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Keep Learning Motivational CTA Card */}
        <div className="lg:col-span-3 rounded-2xl bg-gradient-to-b from-[#4338CA] via-[#3B4CE2] to-[#2563EB] p-6 text-white shadow-lg shadow-blue-600/20 flex flex-col items-center justify-between text-center">
          <div className="mt-1">
            <TrophyIllustration size="lg" />
          </div>
          <div className="my-4">
            <h2 className="text-xl font-bold tracking-tight">Keep Learning!</h2>
            <p className="mt-1.5 text-sm text-blue-100 leading-relaxed">
              Small steps make a big difference.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('take-quiz')}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-md hover:bg-blue-50 active:scale-[0.98] transition"
          >
            Start a Quiz <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>
    </div>
  );
}
