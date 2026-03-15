import { questionBank } from '../i18n/questionBank';
import type { Lang } from '../i18n/translations';
import { recordMistake } from './mistakeStore';

export interface PersistedQRecord {
  selected: number | null;
  keyAnswer: 'T' | 'F' | null;
}

export interface QuizSessionSnapshot {
  version: 1;
  status: 'in_progress';
  lang: Lang;
  level: number;
  current: number;
  score: number;
  questionIndices: number[];
  records: PersistedQRecord[];
  updatedAt: number;
}

const KEY = 'logica_quiz_session_v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPersistedQRecord(value: unknown): value is PersistedQRecord {
  if (!isRecord(value)) return false;
  const selected = value.selected;
  const keyAnswer = value.keyAnswer;
  const selectedOk = selected === null || Number.isInteger(selected);
  const keyOk = keyAnswer === null || keyAnswer === 'T' || keyAnswer === 'F';
  return selectedOk && keyOk;
}

export function loadQuizSession(): QuizSessionSnapshot | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    if (parsed.version !== 1 || parsed.status !== 'in_progress') return null;
    if (parsed.lang !== 'en' && parsed.lang !== 'ja') return null;
    if (!Number.isInteger(parsed.level) || !Number.isInteger(parsed.current) || !Number.isInteger(parsed.score)) {
      return null;
    }
    if (!Array.isArray(parsed.questionIndices) || !parsed.questionIndices.every(Number.isInteger)) {
      return null;
    }
    if (!Array.isArray(parsed.records) || !parsed.records.every(isPersistedQRecord)) {
      return null;
    }
    if (parsed.records.length !== parsed.questionIndices.length) {
      return null;
    }

    return {
      version: 1,
      status: 'in_progress',
      lang: parsed.lang as Lang,
      level: parsed.level as number,
      current: parsed.current as number,
      score: parsed.score as number,
      questionIndices: parsed.questionIndices as number[],
      records: parsed.records as PersistedQRecord[],
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveQuizSession(snapshot: QuizSessionSnapshot): void {
  localStorage.setItem(KEY, JSON.stringify(snapshot));
}

export function clearQuizSession(): void {
  localStorage.removeItem(KEY);
}

export function hasResumableQuizSession(): boolean {
  return loadQuizSession() !== null;
}

function commitSessionMistakes(session: QuizSessionSnapshot): void {
  const timestampBase = Date.now();

  session.records.forEach((record, index) => {
    if (record.selected === null) return;

    const questionRef = questionBank[session.questionIndices[index]];
    const question = questionRef?.[session.lang];
    if (!question || record.selected === question.correctIndex) return;

    recordMistake({
      slot: questionRef.slot,
      lang: session.lang,
      questionText: question.question,
      correctAnswer: question.options[question.correctIndex],
      userAnswer: question.options[record.selected],
      topic: question.category,
      timestamp: timestampBase + index,
    });
  });
}

export function quitQuizSession(): void {
  const session = loadQuizSession();
  if (!session) return;

  commitSessionMistakes(session);
  clearQuizSession();
}

export function finalizeAbandonedQuizSession(): void {
  quitQuizSession();
}
