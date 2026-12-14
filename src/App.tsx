import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { db } from './db/database';
import { ensureSeeded, resetSampleData } from './db/seed';
import { AboutPage } from './pages/AboutPage';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { DashboardPage } from './pages/DashboardPage';
import { MyResultsPage } from './pages/MyResultsPage';
import { QuizPlayerPage } from './pages/QuizPlayerPage';
import { QuizResultsPage } from './pages/QuizResultsPage';
import { SettingsPage } from './pages/SettingsPage';
import { TakeQuizPage } from './pages/TakeQuizPage';
import {
  hideNativeSplash,
  registerAndroidBackHandler,
  syncNativeStatusBar,
} from './native';
import { subscribeInstallPrompt } from './pwa';
import type {
  AppSettings,
  NavPage,
  Question,
  Quiz,
  QuizAttempt,
  QuizExportPayload,
} from './types/quiz';

const DEFAULT_SETTINGS: AppSettings = {
  id: 1,
  userName: 'Demu',
  theme: 'light',
  showTimer: true,
  confirmSubmit: true,
  confettiEnabled: true,
};

export function App() {
  const [seeded, setSeeded] = useState(false);
  const [currentPage, setCurrentPage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeQuizId, setActiveQuizId] = useState<number | null>(null);
  const [quizSessionNonce, setQuizSessionNonce] = useState(0);
  const [activeAttempt, setActiveAttempt] = useState<QuizAttempt | null>(null);
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [canInstallPWA, setCanInstallPWA] = useState(false);

  useEffect(() => {
    void ensureSeeded().then(() => {
      setSeeded(true);
      void hideNativeSplash();
    });
  }, []);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    const unsubInstall = subscribeInstallPrompt(setCanInstallPWA);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      unsubInstall();
    };
  }, []);

  const quizzes = useLiveQuery(() => db.quizzes.toArray(), [], []);
  const questions = useLiveQuery(() => db.questions.toArray(), [], []);
  const attempts = useLiveQuery(() => db.attempts.toArray(), [], []);
  const bookmarks = useLiveQuery(() => db.bookmarks.toArray(), [], []);
  const storedSettings = useLiveQuery(() => db.settings.get(1), [], undefined);

  const settings = storedSettings ?? DEFAULT_SETTINGS;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.theme === 'dark');
    void syncNativeStatusBar(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    return registerAndroidBackHandler(() => {
      if (mobileMenuOpen) {
        setMobileMenuOpen(false);
        return true;
      }
      if (currentPage === 'quiz-results') {
        setCurrentPage('dashboard');
        return true;
      }
      if (currentPage === 'quiz-player') {
        setCurrentPage('take-quiz');
        return true;
      }
      if (currentPage !== 'dashboard') {
        setCurrentPage('dashboard');
        return true;
      }
      return false;
    });
  }, [mobileMenuOpen, currentPage]);

  const activeQuiz = useMemo(
    () => quizzes.find((q) => q.id === activeQuizId),
    [quizzes, activeQuizId]
  );

  const activeQuizQuestions = useMemo(
    () =>
      activeQuizId !== null
        ? questions.filter((q) => q.quizId === activeQuizId)
        : [],
    [questions, activeQuizId]
  );

  const resultQuiz = useMemo(
    () =>
      activeAttempt
        ? quizzes.find((q) => q.id === activeAttempt.quizId)
        : undefined,
    [quizzes, activeAttempt]
  );

  const resultQuizQuestions = useMemo(
    () =>
      activeAttempt
        ? questions.filter((q) => q.quizId === activeAttempt.quizId)
        : [],
    [questions, activeAttempt]
  );

  const handleNavigate = (page: NavPage) => {
    if (page === 'take-quiz') {
      setSelectedCategory('All');
    }
    setCurrentPage(page);
  };

  const handleSelectCategory = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage('take-quiz');
  };

  const handleStartQuiz = (quiz: Quiz) => {
    if (!quiz.id) return;
    setActiveQuizId(quiz.id);
    setQuizSessionNonce((n) => n + 1);
    setCurrentPage('quiz-player');
  };

  const handleRetakeQuiz = (quizId: number) => {
    setActiveQuizId(quizId);
    setQuizSessionNonce((n) => n + 1);
    setCurrentPage('quiz-player');
  };

  const handleViewAttempt = (attempt: QuizAttempt) => {
    setActiveAttempt(attempt);
    setCurrentPage('quiz-results');
  };

  const handleToggleTheme = async () => {
    const nextTheme = settings.theme === 'light' ? 'dark' : 'light';
    await db.settings.put({ ...settings, theme: nextTheme });
  };

  const handleUpdateSettings = async (patch: Partial<AppSettings>) => {
    await db.settings.put({ ...settings, ...patch, id: 1 });
  };

  const handleToggleBookmark = async (question: Question, quiz: Quiz) => {
    if (!question.id || !quiz.id) return;
    const existing = await db.bookmarks
      .where('questionId')
      .equals(question.id)
      .first();

    if (existing?.id !== undefined) {
      await db.bookmarks.delete(existing.id);
    } else {
      await db.bookmarks.add({
        questionId: question.id,
        quizId: quiz.id,
        quizTitle: quiz.title,
        category: quiz.category,
        createdAt: Date.now(),
      });
    }
  };

  const handleCompleteQuiz = async ({
    quiz,
    answers,
    timeSpentSeconds,
  }: {
    quiz: Quiz;
    answers: Record<number, number>;
    timeSpentSeconds: number;
  }) => {
    if (!quiz.id) return;
    const quizQuestions = await db.questions
      .where('quizId')
      .equals(quiz.id)
      .toArray();
    const totalQuestions = quizQuestions.length;
    let correct = 0;
    for (const q of quizQuestions) {
      if (q.id !== undefined && answers[q.id] === q.correctIndex) {
        correct += 1;
      }
    }
    const percentage =
      totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;

    const attempt: QuizAttempt = {
      quizId: quiz.id,
      quizTitle: quiz.title,
      category: quiz.category,
      score: correct,
      totalQuestions,
      percentage,
      timeSpentSeconds,
      answers,
      completedAt: Date.now(),
    };

    const newId = await db.attempts.add(attempt);
    setActiveAttempt({ ...attempt, id: newId });
    setCurrentPage('quiz-results');
  };

  const handleSaveQuizWithQuestions = async (
    quizData: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>,
    questionDrafts: Array<Omit<Question, 'id' | 'quizId'>>,
    existingQuizId?: number
  ) => {
    const now = Date.now();
    await db.transaction('rw', [db.quizzes, db.questions], async () => {
      let targetQuizId = existingQuizId;
      if (targetQuizId !== undefined) {
        const prev = await db.quizzes.get(targetQuizId);
        await db.quizzes.put({
          ...quizData,
          id: targetQuizId,
          createdAt: prev?.createdAt ?? now,
          updatedAt: now,
        });
        await db.questions.where('quizId').equals(targetQuizId).delete();
      } else {
        targetQuizId = await db.quizzes.add({
          ...quizData,
          createdAt: now,
          updatedAt: now,
        });
      }

      await db.questions.bulkAdd(
        questionDrafts.map((q, idx) => ({
          ...q,
          quizId: targetQuizId!,
          order: idx + 1,
        }))
      );
    });
  };

  const handleDeleteQuiz = async (quizId: number) => {
    await db.transaction(
      'rw',
      [db.quizzes, db.questions, db.bookmarks],
      async () => {
        await db.quizzes.delete(quizId);
        await db.questions.where('quizId').equals(quizId).delete();
        await db.bookmarks.where('quizId').equals(quizId).delete();
      }
    );
  };

  const handleImportQuizzes = async (
    payload: QuizExportPayload
  ): Promise<number> => {
    let count = 0;
    const now = Date.now();
    await db.transaction('rw', [db.quizzes, db.questions], async () => {
      for (const item of payload.quizzes) {
        if (!item.title || !Array.isArray(item.questions)) continue;
        const quizId = await db.quizzes.add({
          title: String(item.title),
          category: String(item.category || 'General Knowledge'),
          difficulty:
            item.difficulty === 'Easy' ||
            item.difficulty === 'Medium' ||
            item.difficulty === 'Hard'
              ? item.difficulty
              : 'Medium',
          timeLimitMinutes: Math.max(1, Number(item.timeLimitMinutes) || 10),
          description: String(item.description || ''),
          createdAt: now,
          updatedAt: now,
        });

        const validQs = item.questions
          .filter(
            (q) =>
              q.text &&
              Array.isArray(q.options) &&
              q.options.length === 4
          )
          .map((q, idx) => ({
            quizId,
            text: String(q.text),
            options: q.options.map(String) as [string, string, string, string],
            correctIndex:
              typeof q.correctIndex === 'number' &&
              q.correctIndex >= 0 &&
              q.correctIndex <= 3
                ? q.correctIndex
                : 0,
            explanation: q.explanation ? String(q.explanation) : undefined,
            order: idx + 1,
          }));

        if (validQs.length > 0) {
          await db.questions.bulkAdd(validQs);
        }
        count += 1;
      }
    });
    return count;
  };

  if (!seeded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F7FE] dark:bg-[#0B1120]">
        <div className="text-center space-y-3">
          <div className="h-10 w-10 mx-auto rounded-full border-4 border-blue-200 border-t-[#2563EB] animate-spin" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            Loading QuizPro Offline Library...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F4F7FE] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      <Sidebar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        isOnline={isOnline}
        bookmarkCount={bookmarks.length}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          userName={settings.userName}
          theme={settings.theme}
          onToggleTheme={() => void handleToggleTheme()}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onNavigate={handleNavigate}
          currentPage={currentPage}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-safe px-safe max-w-7xl w-full mx-auto">
          {currentPage === 'dashboard' && (
            <DashboardPage
              quizzes={quizzes}
              attempts={attempts}
              onNavigate={handleNavigate}
              onSelectCategory={handleSelectCategory}
              onViewAttempt={handleViewAttempt}
            />
          )}

          {currentPage === 'take-quiz' && (
            <TakeQuizPage
              key={selectedCategory}
              quizzes={quizzes}
              questions={questions}
              attempts={attempts}
              initialCategory={selectedCategory}
              onStartQuiz={handleStartQuiz}
            />
          )}

          {currentPage === 'quiz-player' && activeQuiz && (
            <QuizPlayerPage
              key={`${activeQuiz.id}-${quizSessionNonce}`}
              quiz={activeQuiz}
              questions={activeQuizQuestions}
              bookmarks={bookmarks}
              showTimer={settings.showTimer}
              confirmSubmit={settings.confirmSubmit}
              onToggleBookmark={handleToggleBookmark}
              onCompleteQuiz={handleCompleteQuiz}
              onExit={() => setCurrentPage('take-quiz')}
            />
          )}

          {currentPage === 'quiz-results' && activeAttempt && (
            <QuizResultsPage
              attempt={activeAttempt}
              quiz={resultQuiz}
              questions={resultQuizQuestions}
              bookmarks={bookmarks}
              confettiEnabled={settings.confettiEnabled}
              onToggleBookmark={handleToggleBookmark}
              onRetakeQuiz={handleRetakeQuiz}
              onBackToDashboard={() => setCurrentPage('dashboard')}
            />
          )}

          {currentPage === 'my-results' && (
            <MyResultsPage
              attempts={attempts}
              onViewAttempt={handleViewAttempt}
              onDeleteAttempt={async (id) => {
                await db.attempts.delete(id);
              }}
              onStartQuizPage={() => handleNavigate('take-quiz')}
            />
          )}

          {currentPage === 'bookmarks' && (
            <BookmarksPage
              bookmarks={bookmarks}
              questions={questions}
              quizzes={quizzes}
              onRemoveBookmark={async (id) => {
                await db.bookmarks.delete(id);
              }}
              onStartQuiz={handleStartQuiz}
            />
          )}

          {currentPage === 'admin' && (
            <AdminPanelPage
              quizzes={quizzes}
              questions={questions}
              onSaveQuizWithQuestions={handleSaveQuizWithQuestions}
              onDeleteQuiz={handleDeleteQuiz}
              onImportQuizzes={handleImportQuizzes}
              onNavigate={handleNavigate}
            />
          )}

          {currentPage === 'settings' && (
            <SettingsPage
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onResetSampleData={resetSampleData}
              onClearHistory={async () => {
                await db.attempts.clear();
              }}
            />
          )}

          {currentPage === 'about' && (
            <AboutPage
              quizCount={quizzes.length}
              questionCount={questions.length}
              attemptCount={attempts.length}
              bookmarkCount={bookmarks.length}
              isOnline={isOnline}
              canInstallPWA={canInstallPWA}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
