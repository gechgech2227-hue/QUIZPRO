import Dexie, { type Table } from 'dexie';
import type {
  AppSettings,
  Bookmark,
  Question,
  Quiz,
  QuizAttempt,
} from '../types/quiz';

class QuizProDB extends Dexie {
  quizzes!: Table<Quiz, number>;
  questions!: Table<Question, number>;
  attempts!: Table<QuizAttempt, number>;
  bookmarks!: Table<Bookmark, number>;
  settings!: Table<AppSettings, number>;

  constructor() {
    super('QuizProDatabase');
    this.version(1).stores({
      quizzes: '++id, title, category, difficulty, createdAt',
      questions: '++id, quizId, order',
      attempts: '++id, quizId, category, completedAt',
      bookmarks: '++id, questionId, quizId, createdAt',
      settings: 'id',
    });
  }
}

export const db = new QuizProDB();
