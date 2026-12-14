export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type NavPage =
  | 'dashboard'
  | 'take-quiz'
  | 'quiz-player'
  | 'quiz-results'
  | 'my-results'
  | 'bookmarks'
  | 'admin'
  | 'settings'
  | 'about';

export interface Quiz {
  id?: number;
  title: string;
  category: string;
  difficulty: Difficulty;
  timeLimitMinutes: number;
  description: string;
  createdAt: number;
  updatedAt: number;
}

export interface Question {
  id?: number;
  quizId: number;
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation?: string;
  order: number;
}

export interface QuizAttempt {
  id?: number;
  quizId: number;
  quizTitle: string;
  category: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSeconds: number;
  answers: Record<number, number>;
  completedAt: number;
}

export interface Bookmark {
  id?: number;
  questionId: number;
  quizId: number;
  quizTitle: string;
  category: string;
  createdAt: number;
}

export interface AppSettings {
  id: number;
  userName: string;
  theme: 'light' | 'dark';
  showTimer: boolean;
  confirmSubmit: boolean;
  confettiEnabled: boolean;
}

export interface QuizExportPayload {
  version: number;
  exportedAt: number;
  quizzes: Array<
    Omit<Quiz, 'id'> & {
      questions: Array<Omit<Question, 'id' | 'quizId'>>;
    }
  >;
}
