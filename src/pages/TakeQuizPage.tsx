import {
  ArrowRight,
  Clock,
  HelpCircle,
  Play,
  Search,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Difficulty, Question, Quiz, QuizAttempt } from '../types/quiz';
import { getCategoryStyle } from '../utils/categories';

interface TakeQuizPageProps {
  quizzes: Quiz[];
  questions: Question[];
  attempts: QuizAttempt[];
  initialCategory?: string;
  onStartQuiz: (quiz: Quiz) => void;
}

const DIFFICULTY_BADGE: Record<Difficulty, string> = {
  Easy: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
  Medium: 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
  Hard: 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
};

export function TakeQuizPage({
  quizzes,
  questions,
  attempts,
  initialCategory = 'All',
  onStartQuiz,
}: TakeQuizPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>(quizzes.map((q) => q.category));
    return ['All', ...Array.from(set)];
  }, [quizzes]);

  const questionCountByQuiz = useMemo(() => {
    const map = new Map<number, number>();
    for (const q of questions) {
      map.set(q.quizId, (map.get(q.quizId) ?? 0) + 1);
    }
    return map;
  }, [questions]);

  const bestScoreByQuiz = useMemo(() => {
    const map = new Map<number, number>();
    for (const a of attempts) {
      const prev = map.get(a.quizId) ?? -1;
      if (a.percentage > prev) map.set(a.quizId, a.percentage);
    }
    return map;
  }, [attempts]);

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((quiz) => {
      if (selectedCategory !== 'All' && quiz.category !== selectedCategory) {
        return false;
      }
      if (difficultyFilter !== 'All' && quiz.difficulty !== difficultyFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          quiz.title.toLowerCase().includes(q) ||
          quiz.category.toLowerCase().includes(q) ||
          quiz.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [quizzes, selectedCategory, difficultyFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Search & Filters Card */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search quizzes by title, subject, or topic..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 rounded-xl p-1 self-start md:self-auto">
            {(['All', 'Easy', 'Medium', 'Hard'] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficultyFilter(level)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  difficultyFilter === level
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quizzes Grid */}
      {filteredQuizzes.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 text-center shadow-xs">
          <HelpCircle className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No quizzes match your filter
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Try clearing your search or selecting a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setDifficultyFilter('All');
              setSearchQuery('');
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredQuizzes.map((quiz) => {
            const style = getCategoryStyle(quiz.category);
            const Icon = style.icon;
            const qCount = quiz.id ? questionCountByQuiz.get(quiz.id) ?? 0 : 0;
            const bestScore = quiz.id ? bestScoreByQuiz.get(quiz.id) : undefined;

            return (
              <div
                key={quiz.id}
                className="flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-xs hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${style.cardBg} ${style.darkCardBg}`}
                    >
                      <Icon className={`h-6 w-6 ${style.iconColor}`} />
                    </div>
                    <div className="flex items-center gap-2">
                      {bestScore !== undefined && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 dark:bg-violet-950/70 px-2.5 py-1 text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                          <Trophy className="h-3 w-3" />
                          Best: {bestScore}%
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          DIFFICULTY_BADGE[quiz.difficulty]
                        }`}
                      >
                        {quiz.difficulty}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 mb-1">
                    {quiz.category}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {quiz.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                    {quiz.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <HelpCircle className="h-3.5 w-3.5" />
                      {qCount} {qCount === 1 ? 'Question' : 'Questions'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {quiz.timeLimitMinutes} min
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={qCount === 0}
                    onClick={() => onStartQuiz(quiz)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <Play className="h-3.5 w-3.5 fill-white" />
                    Start
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
