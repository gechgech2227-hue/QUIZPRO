import {
  Check,
  Clock,
  Home,
  RotateCcw,
  Search,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { Bookmark, Question, Quiz, QuizAttempt } from '../types/quiz';
import { formatMS, OPTION_LETTERS } from '../utils/formatters';

interface QuizResultsPageProps {
  attempt: QuizAttempt;
  quiz?: Quiz;
  questions: Question[];
  bookmarks: Bookmark[];
  confettiEnabled: boolean;
  onToggleBookmark: (question: Question, quiz: Quiz) => Promise<void>;
  onRetakeQuiz: (quizId: number) => void;
  onBackToDashboard: () => void;
}

const CONFETTI_PIECES = [
  { left: '16%', delay: '0s', color: 'bg-amber-400' },
  { left: '26%', delay: '0.4s', color: 'bg-blue-500' },
  { left: '36%', delay: '0.2s', color: 'bg-emerald-500' },
  { left: '62%', delay: '0.3s', color: 'bg-rose-500' },
  { left: '72%', delay: '0.1s', color: 'bg-violet-500' },
  { left: '82%', delay: '0.5s', color: 'bg-sky-400' },
];

export function QuizResultsPage({
  attempt,
  quiz,
  questions,
  bookmarks,
  confettiEnabled,
  onToggleBookmark,
  onRetakeQuiz,
  onBackToDashboard,
}: QuizResultsPageProps) {
  const [showReview, setShowReview] = useState(false);

  const sortedQuestions = [...questions].sort((a, b) => a.order - b.order);
  const incorrectCount = Math.max(0, attempt.totalQuestions - attempt.score);

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.min(100, Math.max(0, attempt.percentage));
  const strokeDashoffset = circumference - (clampedPct / 100) * circumference;

  const ringColor =
    clampedPct >= 75
      ? '#22C55E'
      : clampedPct >= 50
      ? '#3B82F6'
      : '#F59E0B';

  const bookmarkedIds = new Set(bookmarks.map((b) => b.questionId));

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Results Summary Card matching reference bottom-center */}
      <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm px-6 py-8 sm:px-10 text-center">
        {/* Confetti */}
        {confettiEnabled && clampedPct >= 50 && (
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden">
            {CONFETTI_PIECES.map((piece, idx) => (
              <span
                key={idx}
                className={`animate-confetti absolute top-2 h-2.5 w-2 rounded-xs ${piece.color}`}
                style={{ left: piece.left, animationDelay: piece.delay }}
              />
            ))}
          </div>
        )}

        {/* Golden Trophy Header */}
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/40">
          <Trophy className="h-9 w-9 text-amber-500 fill-amber-400" />
        </div>

        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Quiz Completed!
        </h2>
        <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
          {attempt.quizTitle}
        </p>

        {/* Circular Progress Ring + Score Side-by-Side */}
        <div className="my-7 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8">
          <div className="relative flex h-32 w-32 items-center justify-center">
            <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                stroke="currentColor"
                className="text-slate-100 dark:text-slate-800"
                strokeWidth="10"
                fill="none"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                stroke={ringColor}
                strokeWidth="10"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {clampedPct}%
              </span>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
              Your Score
            </div>
            <div className="text-4xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              {attempt.score} / {attempt.totalQuestions}
            </div>
            <div className="mt-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {clampedPct >= 80
                ? 'Outstanding performance!'
                : clampedPct >= 60
                ? 'Great effort! Keep practicing.'
                : 'Good try! Review the answers below.'}
            </div>
          </div>
        </div>

        {/* 3 Stat Pills: Time Spent, Correct, Incorrect */}
        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto">
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60 p-3">
            <div className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5 text-blue-500" />
              Time Spent
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-slate-900 dark:text-white tabular-nums">
              {formatMS(attempt.timeSpentSeconds)}
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 p-3">
            <div className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              Correct
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {attempt.score}
            </div>
          </div>

          <div className="rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 p-3">
            <div className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-300">
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-white">
                <X className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              Incorrect
            </div>
            <div className="mt-1 text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {incorrectCount}
            </div>
          </div>
        </div>

        {/* 3 Action Buttons */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setShowReview((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
          >
            <Search className="h-4 w-4" />
            {showReview ? 'Hide Review' : 'Review Answers'}
          </button>

          <button
            type="button"
            onClick={() => onRetakeQuiz(attempt.quizId)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            <RotateCcw className="h-4 w-4" />
            Retake Quiz
          </button>

          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            <Home className="h-4 w-4" />
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* Detailed Answer Review */}
      {showReview && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white px-1">
            Answer Breakdown ({sortedQuestions.length} Questions)
          </h3>

          {sortedQuestions.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 p-6 text-sm text-slate-500 dark:text-slate-400 border border-slate-100 dark:border-slate-800">
              Question details for this quiz are no longer available.
            </div>
          ) : (
            sortedQuestions.map((q, idx) => {
              const userChoice = q.id !== undefined ? attempt.answers[q.id] : undefined;
              const isCorrect = userChoice === q.correctIndex;
              const isBookmarked = q.id !== undefined && bookmarkedIds.has(q.id);

              return (
                <div
                  key={q.id ?? idx}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-700 dark:text-slate-300">
                        Q{idx + 1}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isCorrect
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <Check className="h-3 w-3" /> Correct
                          </>
                        ) : (
                          <>
                            <X className="h-3 w-3" />{' '}
                            {userChoice === undefined ? 'Unanswered' : 'Incorrect'}
                          </>
                        )}
                      </span>
                    </div>

                    {quiz && (
                      <button
                        type="button"
                        onClick={() => void onToggleBookmark(q, quiz)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            isBookmarked
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-400'
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  <p className="font-semibold text-slate-900 dark:text-white">
                    {q.text}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, optIdx) => {
                      const isRightOption = optIdx === q.correctIndex;
                      const isUserPicked = optIdx === userChoice;

                      let cls =
                        'border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300';
                      if (isRightOption) {
                        cls =
                          'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                      } else if (isUserPicked && !isRightOption) {
                        cls =
                          'border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-sm ${cls}`}
                        >
                          <span className="font-bold">
                            {OPTION_LETTERS[optIdx]}.
                          </span>
                          <span className="flex-1">{opt}</span>
                          {isRightOption && (
                            <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                          )}
                          {isUserPicked && !isRightOption && (
                            <X className="h-4 w-4 text-rose-600 shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <span className="font-bold text-[#2563EB] dark:text-blue-400">
                        Explanation:{' '}
                      </span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
