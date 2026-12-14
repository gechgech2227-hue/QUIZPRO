import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Star,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Bookmark, Question, Quiz } from '../types/quiz';
import { formatHMS, OPTION_LETTERS } from '../utils/formatters';

interface QuizPlayerPageProps {
  quiz: Quiz;
  questions: Question[];
  bookmarks: Bookmark[];
  showTimer: boolean;
  confirmSubmit: boolean;
  onToggleBookmark: (question: Question, quiz: Quiz) => Promise<void>;
  onCompleteQuiz: (result: {
    quiz: Quiz;
    answers: Record<number, number>;
    timeSpentSeconds: number;
  }) => Promise<void>;
  onExit: () => void;
}

export function QuizPlayerPage({
  quiz,
  questions,
  bookmarks,
  showTimer,
  confirmSubmit,
  onToggleBookmark,
  onCompleteQuiz,
  onExit,
}: QuizPlayerPageProps) {
  const sortedQuestions = useMemo(
    () => [...questions].sort((a, b) => a.order - b.order),
    [questions]
  );

  const totalTimeSeconds = Math.max(60, quiz.timeLimitMinutes * 60);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(totalTimeSeconds);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const startTimeRef = useRef<number>(0);
  const submittedRef = useRef<boolean>(false);

  useEffect(() => {
    startTimeRef.current = Date.now();
  }, []);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => b.questionId)),
    [bookmarks]
  );

  const handleFinish = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    const elapsed = Math.min(
      totalTimeSeconds,
      Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
    );
    await onCompleteQuiz({
      quiz,
      answers,
      timeSpentSeconds: elapsed,
    });
  }, [answers, onCompleteQuiz, quiz, totalTimeSeconds]);

  // Countdown timer
  useEffect(() => {
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          void handleFinish();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [handleFinish]);

  const currentQuestion = sortedQuestions[currentIndex];
  const totalCount = sortedQuestions.length;
  const answeredCount = Object.keys(answers).length;
  const progressPercent =
    totalCount > 0 ? Math.round(((currentIndex + 1) / totalCount) * 100) : 0;

  const selectOption = (optionIndex: number) => {
    if (!currentQuestion?.id) return;
    const qId = currentQuestion.id;
    setAnswers((prev) => ({ ...prev, [qId]: optionIndex }));
  };

  // Keyboard shortcuts (1-4, Left/Right)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showConfirmModal) return;
      if (e.key >= '1' && e.key <= '4') {
        selectOption(Number(e.key) - 1);
      } else if (e.key === 'ArrowRight' && currentIndex < totalCount - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!currentQuestion) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl bg-white dark:bg-slate-900 p-8 text-center shadow-sm border border-slate-100 dark:border-slate-800">
        <p className="text-slate-600 dark:text-slate-300">
          This quiz does not have any questions yet.
        </p>
        <button
          type="button"
          onClick={onExit}
          className="mt-4 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white"
        >
          Back to Quizzes
        </button>
      </div>
    );
  }

  const selectedOption =
    currentQuestion.id !== undefined ? answers[currentQuestion.id] : undefined;
  const isBookmarked =
    currentQuestion.id !== undefined && bookmarkedIds.has(currentQuestion.id);
  const isLast = currentIndex === totalCount - 1;
  const isTimeLow = remainingSeconds <= 60;

  const handleRequestSubmit = () => {
    if (confirmSubmit) {
      setShowConfirmModal(true);
    } else {
      void handleFinish();
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Main Quiz Card matching reference bottom-left */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm p-5 sm:p-8">
        {/* Top Row: Back + Title + Timer */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-2.5 text-slate-800 dark:text-white hover:text-[#2563EB] dark:hover:text-blue-400 font-bold text-base sm:text-lg transition"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="truncate">{quiz.title}</span>
          </button>

          {showTimer && (
            <div
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-bold tabular-nums ${
                isTimeLow
                  ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 animate-pulse'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formatHMS(remainingSeconds)}</span>
            </div>
          )}
        </div>

        {/* Progress Bar + Counter (e.g. 3 / 10) */}
        <div className="mt-5 flex items-center gap-4">
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
            {currentIndex + 1} / {totalCount}
          </span>
        </div>

        {/* Question Prompt */}
        <div className="mt-7 mb-6">
          <h2 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
            {currentQuestion.text}
          </h2>
        </div>

        {/* Answer Options A, B, C, D */}
        <div className="space-y-3">
          {currentQuestion.options.map((optText, idx) => {
            const isSelected = selectedOption === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => selectOption(idx)}
                className={`flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all ${
                  isSelected
                    ? 'border-[#3B82F6] bg-[#EFF6FF] dark:bg-blue-950/50 dark:border-blue-500 shadow-xs'
                    : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-100/70 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                    isSelected
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span
                  className={`text-sm sm:text-base font-medium ${
                    isSelected
                      ? 'text-slate-900 dark:text-white font-semibold'
                      : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {optText}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Actions: Bookmark + Previous / Next */}
        <div className="mt-8 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => void onToggleBookmark(currentQuestion, quiz)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              isBookmarked
                ? 'border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
            }`}
          >
            <Star
              className={`h-4 w-4 ${
                isBookmarked ? 'fill-amber-400 text-amber-500' : 'text-slate-500'
              }`}
            />
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </button>

          <div className="flex items-center gap-2.5 ml-auto">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            {!isLast ? (
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((i) => Math.min(totalCount - 1, i + 1))
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleRequestSubmit}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 transition"
              >
                <CheckCircle2 className="h-4 w-4" />
                Submit Quiz
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Navigator Strip */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 shadow-xs">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
          <span>Question Navigator</span>
          <span>
            {answeredCount} of {totalCount} answered
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {sortedQuestions.map((q, idx) => {
            const isCurrent = idx === currentIndex;
            const isAnswered = q.id !== undefined && answers[q.id] !== undefined;
            return (
              <button
                key={q.id ?? idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`h-8 w-8 rounded-lg text-xs font-bold transition ${
                  isCurrent
                    ? 'bg-[#2563EB] text-white ring-2 ring-blue-300 dark:ring-blue-700'
                    : isAnswered
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
          {answeredCount === totalCount && !isLast && (
            <button
              type="button"
              onClick={handleRequestSubmit}
              className="ml-auto rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              Finish & Submit
            </button>
          )}
        </div>
      </div>

      {/* Submit Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Submit Quiz?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              You have answered{' '}
              <span className="font-bold text-slate-900 dark:text-white">
                {answeredCount} of {totalCount}
              </span>{' '}
              questions.
              {answeredCount < totalCount && (
                <span className="text-amber-600 dark:text-amber-400 font-medium">
                  {' '}
                  {totalCount - answeredCount}{' '}
                  {totalCount - answeredCount === 1
                    ? 'question is'
                    : 'questions are'}{' '}
                  still unanswered.
                </span>
              )}
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  void handleFinish();
                }}
                className="rounded-xl bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Yes, Submit Quiz
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
