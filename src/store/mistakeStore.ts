import type { Lang } from '../i18n/translations';

export type Difficulty = 'easy' | 'medium' | 'hard';

// Maps concept slot → difficulty tier (slots 0–10)
const SLOT_DIFFICULTY: Difficulty[] = [
  'easy',   // 0: Propositions
  'easy',   // 1: AND
  'easy',   // 2: OR
  'medium', // 3: Negation / De Morgan
  'medium', // 4: Conditionals
  'hard',   // 5: Arguments (MP, MT, fallacies)
  'medium', // 6: Conditional Forms (Contrapositive / Converse / Inverse)
  'medium', // 7: Universal Quantifier (∀)
  'medium', // 8: Existential Quantifier (∃)
  'hard',   // 9: Negating Quantifiers / Multi-premise
  'hard',   // 10: Exam-style 8-row truth-table proofs
];
export const slotDifficulty = (slot: number): Difficulty => SLOT_DIFFICULTY[slot] ?? 'medium';

export interface MistakeEntry {
  slot: number;        // concept bucket (0–10)
  lang: Lang;
  questionText: string;
  correctAnswer: string;
  userAnswer: string;
  topic: string;       // category label from question
  timestamp: number;
}

const KEY = 'logica_mistakes_v1';
const MAX_ENTRIES = 60;

export function loadMistakes(): MistakeEntry[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function recordMistake(entry: MistakeEntry): void {
  const all = loadMistakes();
  all.unshift(entry); // newest first
  if (all.length > MAX_ENTRIES) all.length = MAX_ENTRIES;
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function removeMistakesForSlot(slot: number): void {
  const filtered = loadMistakes().filter((m) => m.slot !== slot);
  localStorage.setItem(KEY, JSON.stringify(filtered));
}

export function clearMistakes(): void {
  localStorage.removeItem(KEY);
}

/* ─── Aggregated weakness stats ───────────────────────────── */
export interface WeaknessStat {
  slot: number;
  topic: string;           // most recent category label
  difficulty: Difficulty;
  count: number;           // total mistakes across all entries for this slot
  lastSeen: number;
  recentQuestion: string;
  recentCorrect: string;
  recentUserAnswer: string;
}

export function computeWeakness(mistakes: MistakeEntry[]): WeaknessStat[] {
  const map = new Map<number, WeaknessStat>();

  // Iterate newest-first so "recent*" fields pick up the latest instance
  for (const m of mistakes) {
    if (!map.has(m.slot)) {
      map.set(m.slot, {
        slot: m.slot,
        topic: m.topic,
        difficulty: slotDifficulty(m.slot),
        count: 0,
        lastSeen: 0,
        recentQuestion: m.questionText,
        recentCorrect: m.correctAnswer,
        recentUserAnswer: m.userAnswer,
      });
    }
    const stat = map.get(m.slot)!;
    stat.count += 1;
    if (m.timestamp > stat.lastSeen) {
      stat.lastSeen = m.timestamp;
      stat.topic = m.topic;
      stat.recentQuestion = m.questionText;
      stat.recentCorrect = m.correctAnswer;
      stat.recentUserAnswer = m.userAnswer;
    }
  }

  return Array.from(map.values()).sort((a, b) => b.count - a.count);
}
