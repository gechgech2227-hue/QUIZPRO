import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  FileJson,
  FolderCog,
  Pencil,
  Plus,
  Save,
  Settings,
  SlidersHorizontal,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type {
  Difficulty,
  NavPage,
  Question,
  Quiz,
  QuizExportPayload,
} from '../types/quiz';
import { DEFAULT_CATEGORIES, getCategoryStyle } from '../utils/categories';
import { OPTION_LETTERS } from '../utils/formatters';

interface AdminPanelPageProps {
  quizzes: Quiz[];
  questions: Question[];
  onSaveQuizWithQuestions: (
    quizData: Omit<Quiz, 'id' | 'createdAt' | 'updatedAt'>,
    questionDrafts: Array<Omit<Question, 'id' | 'quizId'>>,
    existingQuizId?: number
  ) => Promise<void>;
  onDeleteQuiz: (quizId: number) => Promise<void>;
  onImportQuizzes: (payload: QuizExportPayload) => Promise<number>;
  onNavigate: (page: NavPage) => void;
}

type AdminTab = 'manage' | 'import-export';

interface QuestionDraft {
  localKey: string;
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

function createEmptyQuestionDraft(): QuestionDraft {
  return {
    localKey: Math.random().toString(36).slice(2),
    text: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
  };
}

export function AdminPanelPage({
  quizzes,
  questions,
  onSaveQuizWithQuestions,
  onDeleteQuiz,
  onImportQuizzes,
  onNavigate,
}: AdminPanelPageProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('manage');
  const [editingQuizId, setEditingQuizId] = useState<number | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Editor form state
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('Mathematics');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState<number>(10);
  const [description, setDescription] = useState('');
  const [questionDrafts, setQuestionDrafts] = useState<QuestionDraft[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Delete confirmation
  const [quizToDelete, setQuizToDelete] = useState<Quiz | null>(null);

  // Import/export feedback
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const questionCountByQuiz = useMemo(() => {
    const map = new Map<number, number>();
    for (const q of questions) {
      map.set(q.quizId, (map.get(q.quizId) ?? 0) + 1);
    }
    return map;
  }, [questions]);

  const openCreateModal = () => {
    setEditingQuizId(null);
    setTitle('');
    setCategory('Mathematics');
    setDifficulty('Medium');
    setTimeLimitMinutes(10);
    setDescription('');
    setQuestionDrafts([createEmptyQuestionDraft()]);
    setFormError(null);
    setIsEditorOpen(true);
  };

  const openEditModal = (quiz: Quiz) => {
    if (!quiz.id) return;
    setEditingQuizId(quiz.id);
    setTitle(quiz.title);
    setCategory(quiz.category);
    setDifficulty(quiz.difficulty);
    setTimeLimitMinutes(quiz.timeLimitMinutes);
    setDescription(quiz.description);

    const quizQs = questions
      .filter((q) => q.quizId === quiz.id)
      .sort((a, b) => a.order - b.order)
      .map((q) => ({
        localKey: String(q.id ?? Math.random()),
        text: q.text,
        options: [...q.options] as [string, string, string, string],
        correctIndex: q.correctIndex,
        explanation: q.explanation ?? '',
      }));

    setQuestionDrafts(quizQs.length > 0 ? quizQs : [createEmptyQuestionDraft()]);
    setFormError(null);
    setIsEditorOpen(true);
  };

  const updateDraft = (index: number, patch: Partial<QuestionDraft>) => {
    setQuestionDrafts((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    );
  };

  const updateDraftOption = (qIdx: number, optIdx: number, value: string) => {
    setQuestionDrafts((prev) =>
      prev.map((item, idx) => {
        if (idx !== qIdx) return item;
        const nextOpts = [...item.options] as [string, string, string, string];
        nextOpts[optIdx] = value;
        return { ...item, options: nextOpts };
      })
    );
  };

  const moveDraft = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= questionDrafts.length) return;
    setQuestionDrafts((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeDraft = (index: number) => {
    if (questionDrafts.length <= 1) return;
    setQuestionDrafts((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError('Please enter a quiz title.');
      return;
    }
    if (!category.trim()) {
      setFormError('Please select or enter a category.');
      return;
    }
    if (questionDrafts.length === 0) {
      setFormError('Add at least one question.');
      return;
    }

    for (let i = 0; i < questionDrafts.length; i++) {
      const q = questionDrafts[i];
      if (!q.text.trim()) {
        setFormError(`Question ${i + 1} is missing its question text.`);
        return;
      }
      if (q.options.some((opt) => !opt.trim())) {
        setFormError(`Question ${i + 1} must have all 4 answer options filled.`);
        return;
      }
    }

    setSaving(true);
    try {
      await onSaveQuizWithQuestions(
        {
          title: title.trim(),
          category: category.trim(),
          difficulty,
          timeLimitMinutes: Math.max(1, Number(timeLimitMinutes) || 10),
          description:
            description.trim() ||
            `Practice questions in ${category.trim()} (${difficulty}).`,
        },
        questionDrafts.map((d, idx) => ({
          text: d.text.trim(),
          options: d.options.map((o) => o.trim()) as [
            string,
            string,
            string,
            string,
          ],
          correctIndex: d.correctIndex,
          explanation: d.explanation.trim() || undefined,
          order: idx + 1,
        })),
        editingQuizId ?? undefined
      );
      setIsEditorOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Failed to save quiz.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExportAll = () => {
    const payload: QuizExportPayload = {
      version: 1,
      exportedAt: Date.now(),
      quizzes: quizzes.map((quiz) => {
        const quizQs = questions
          .filter((q) => q.quizId === quiz.id)
          .sort((a, b) => a.order - b.order)
          .map(({ text, options, correctIndex, explanation, order }) => ({
            text,
            options,
            correctIndex,
            explanation,
            order,
          }));
        return {
          title: quiz.title,
          category: quiz.category,
          difficulty: quiz.difficulty,
          timeLimitMinutes: quiz.timeLimitMinutes,
          description: quiz.description,
          createdAt: quiz.createdAt,
          updatedAt: quiz.updatedAt,
          questions: quizQs,
        };
      }),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quizpro-quizzes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage({
      type: 'success',
      text: `Exported ${quizzes.length} quizzes to JSON successfully.`,
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as QuizExportPayload;
      if (!parsed || !Array.isArray(parsed.quizzes)) {
        throw new Error('Invalid JSON structure: expected { quizzes: [...] }');
      }
      const importedCount = await onImportQuizzes(parsed);
      setStatusMessage({
        type: 'success',
        text: `Imported ${importedCount} ${importedCount === 1 ? 'quiz' : 'quizzes'} into local IndexedDB storage.`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not parse the selected JSON file.',
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xs overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
        {/* Left Admin Sub-Sidebar matching reference */}
        <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 sm:p-5">
          <div className="flex items-center gap-2.5 px-2 pb-4 mb-3 border-b border-slate-200/70 dark:border-slate-800">
            <Settings className="h-5 w-5 text-slate-700 dark:text-slate-200" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Admin Panel
            </h2>
          </div>

          <div className="flex lg:flex-col gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('manage')}
              className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                activeTab === 'manage'
                  ? 'bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FolderCog className="h-4 w-4" />
              Manage Quizzes
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('import-export')}
              className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition ${
                activeTab === 'import-export'
                  ? 'bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <FileJson className="h-4 w-4" />
              Import / Export
            </button>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Settings
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 p-5 sm:p-7">
          {activeTab === 'manage' ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    Manage Quizzes
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {quizzes.length} quizzes • {questions.length} total questions stored locally
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition"
                >
                  <Plus className="h-4 w-4" />
                  Add Quiz
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
                {quizzes.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    No quizzes found. Click &ldquo;Add Quiz&rdquo; to create your first quiz!
                  </div>
                ) : (
                  quizzes.map((quiz) => {
                    const style = getCategoryStyle(quiz.category);
                    const Icon = style.icon;
                    const qCount = quiz.id
                      ? questionCountByQuiz.get(quiz.id) ?? 0
                      : 0;

                    return (
                      <div
                        key={quiz.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${style.cardBg} ${style.darkCardBg}`}
                          >
                            <Icon className={`h-5 w-5 ${style.iconColor}`} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                              {quiz.title}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              {qCount} {qCount === 1 ? 'question' : 'questions'} •{' '}
                              {quiz.difficulty} • {quiz.timeLimitMinutes} min
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          <button
                            type="button"
                            onClick={() => openEditModal(quiz)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setQuizToDelete(quiz)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 px-3.5 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 transition"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Import & Export Quizzes
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Back up your entire quiz library to JSON or import new question sets offline.
                </p>
              </div>

              {statusMessage && (
                <div
                  className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium ${
                    statusMessage.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      : 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                  }`}
                >
                  {statusMessage.type === 'success' ? (
                    <Check className="h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400">
                    <Download className="h-5 w-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white">
                    Export Quiz Library
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Download all {quizzes.length} quizzes and {questions.length}{' '}
                    questions as a portable JSON file.
                  </p>
                  <button
                    type="button"
                    onClick={handleExportAll}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition"
                  >
                    <Download className="h-4 w-4" />
                    Export JSON
                  </button>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                    <Upload className="h-5 w-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white">
                    Import Quizzes from JSON
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Load quizzes from a previously exported QuizPro JSON file directly into IndexedDB.
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => void handleImportFile(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition"
                  >
                    <Upload className="h-4 w-4" />
                    Choose JSON File
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Quiz & Questions Modal */}
      {isEditorOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-3 sm:p-6">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingQuizId ? 'Edit Quiz & Questions' : 'Create New Quiz'}
              </h3>
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => void handleSave(e)}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {formError && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-300">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Quiz Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., World Capitals Quiz"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  >
                    {DEFAULT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Difficulty
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Time (min)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={timeLimitMinutes}
                      onChange={(e) =>
                        setTimeLimitMinutes(Number(e.target.value))
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short description of what this quiz covers..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Questions Builder */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Questions ({questionDrafts.length})
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setQuestionDrafts((prev) => [
                        ...prev,
                        createEmptyQuestionDraft(),
                      ])
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 px-3 py-1.5 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:bg-blue-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Question
                  </button>
                </div>

                {questionDrafts.map((q, qIdx) => (
                  <div
                    key={q.localKey}
                    className="rounded-2xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-800/30 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-lg bg-[#2563EB] px-2.5 py-0.5 text-xs font-bold text-white">
                        Question {qIdx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={qIdx === 0}
                          onClick={() => moveDraft(qIdx, -1)}
                          className="rounded-lg p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={qIdx === questionDrafts.length - 1}
                          onClick={() => moveDraft(qIdx, 1)}
                          className="rounded-lg p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={questionDrafts.length <= 1}
                          onClick={() => removeDraft(qIdx)}
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-100 dark:hover:bg-rose-950/50 disabled:opacity-30"
                          title="Remove question"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={q.text}
                      onChange={(e) =>
                        updateDraft(qIdx, { text: e.target.value })
                      }
                      placeholder="Enter question text..."
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, optIdx) => {
                        const isCorrect = q.correctIndex === optIdx;
                        return (
                          <div
                            key={optIdx}
                            className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 ${
                              isCorrect
                                ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/30'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                            }`}
                          >
                            <input
                              type="radio"
                              name={`correct-${q.localKey}`}
                              checked={isCorrect}
                              onChange={() =>
                                updateDraft(qIdx, { correctIndex: optIdx })
                              }
                              title="Mark as correct answer"
                              className="h-4 w-4 accent-emerald-600 cursor-pointer"
                            />
                            <span className="text-xs font-bold text-slate-500">
                              {OPTION_LETTERS[optIdx]}
                            </span>
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) =>
                                updateDraftOption(qIdx, optIdx, e.target.value)
                              }
                              placeholder={`Option ${OPTION_LETTERS[optIdx]}`}
                              className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white focus:outline-none"
                            />
                          </div>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={q.explanation}
                      onChange={(e) =>
                        updateDraft(qIdx, { explanation: e.target.value })
                      }
                      placeholder="Optional explanation shown after quiz submission..."
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs text-slate-700 dark:text-slate-300 focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {saving ? 'Saving...' : 'Save Quiz'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Quiz Confirmation */}
      {quizToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-6 shadow-2xl">
            <h4 className="text-lg font-bold text-slate-900 dark:text-white">
              Delete Quiz?
            </h4>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to delete{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {quizToDelete.title}
              </span>{' '}
              and all of its questions? This cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setQuizToDelete(null)}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (quizToDelete.id) {
                    await onDeleteQuiz(quizToDelete.id);
                  }
                  setQuizToDelete(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
