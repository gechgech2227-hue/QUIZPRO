import {
  Bookmark as BookmarkIcon,
  Check,
  Eye,
  EyeOff,
  Play,
  Star,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Bookmark, Question, Quiz } from '../types/quiz';
import { getCategoryStyle } from '../utils/categories';
import { OPTION_LETTERS } from '../utils/formatters';

interface BookmarksPageProps {
  bookmarks: Bookmark[];
  questions: Question[];
  quizzes: Quiz[];
  onRemoveBookmark: (bookmarkId: number) => Promise<void>;
  onStartQuiz: (quiz: Quiz) => void;
}

export function BookmarksPage({
  bookmarks,
  questions,
  quizzes,
  onRemoveBookmark,
  onStartQuiz,
}: BookmarksPageProps) {
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [categoryFilter, setCategoryFilter] = useState('All');

  const questionMap = useMemo(
    () => new Map(questions.map((q) => [q.id, q])),
    [questions]
  );
  const quizMap = useMemo(() => new Map(quizzes.map((q) => [q.id, q])), [quizzes]);

  const enriched = useMemo(() => {
    return bookmarks
      .map((bm) => ({
        bookmark: bm,
        question: questionMap.get(bm.questionId),
        quiz: quizMap.get(bm.quizId),
      }))
      .filter((item) => item.question !== undefined)
      .filter(
        (item) =>
          categoryFilter === 'All' || item.bookmark.category === categoryFilter
      )
      .sort((a, b) => b.bookmark.createdAt - a.bookmark.createdAt);
  }, [bookmarks, questionMap, quizMap, categoryFilter]);

  const categories = useMemo(() => {
    const set = new Set<string>(bookmarks.map((b) => b.category));
    return ['All', ...Array.from(set)];
  }, [bookmarks]);

  const toggleReveal = (qId: number) => {
    setRevealedIds((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  return (
    <div className="space-y-5">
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
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {enriched.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-12 text-center shadow-xs">
          <BookmarkIcon className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No bookmarked questions yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tap the &ldquo;Bookmark&rdquo; button while taking a quiz to save tricky questions for later review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {enriched.map(({ bookmark, question, quiz }) => {
            if (!question || !question.id) return null;
            const style = getCategoryStyle(bookmark.category);
            const isRevealed = Boolean(revealedIds[question.id]);

            return (
              <div
                key={bookmark.id}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-5 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${style.cardBg} ${style.darkCardBg} ${style.badgeText}`}
                    >
                      <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                      {bookmark.category}
                    </span>
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {bookmark.quizTitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleReveal(question.id!)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                    >
                      {isRevealed ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" /> Hide Answer
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" /> Show Answer
                        </>
                      )}
                    </button>

                    {quiz && (
                      <button
                        type="button"
                        onClick={() => onStartQuiz(quiz)}
                        className="inline-flex items-center gap-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:bg-blue-100"
                      >
                        <Play className="h-3 w-3" /> Practice Quiz
                      </button>
                    )}

                    {bookmark.id !== undefined && (
                      <button
                        type="button"
                        onClick={() => void onRemoveBookmark(bookmark.id!)}
                        className="rounded-xl p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/50"
                        title="Remove bookmark"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {question.text}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {question.options.map((opt, idx) => {
                    const isRight = isRevealed && idx === question.correctIndex;
                    return (
                      <div
                        key={idx}
                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-sm ${
                          isRight
                            ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="font-bold">{OPTION_LETTERS[idx]}.</span>
                        <span className="flex-1">{opt}</span>
                        {isRight && (
                          <Check className="h-4 w-4 text-emerald-600 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {isRevealed && question.explanation && (
                  <div className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <span className="font-bold text-[#2563EB] dark:text-blue-400">
                      Explanation:{' '}
                    </span>
                    {question.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
