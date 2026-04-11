export const NUM_LEVELS = 10;
export { LEVEL_SLOT_CONFIG } from './levelRouting';

const KEY = 'logica_skill_level_v1';

export function loadLevel(): number {
  const n = parseInt(localStorage.getItem(KEY) ?? '1', 10);
  return isNaN(n) || n < 1 || n > NUM_LEVELS ? 1 : n;
}

export function saveLevel(level: number): void {
  localStorage.setItem(KEY, String(level));
}

/* ─── Level metadata (bilingual) ───────────────────────────── */
export interface LevelDef {
  level: number;
  nameEn: string;
  nameJa: string;
  taglineEn: string;
  taglineJa: string;
  conceptsEn: string[];
  conceptsJa: string[];
}

export const LEVELS: LevelDef[] = [
  {
    level: 1,
    nameEn: 'Truth Values',
    nameJa: '真理値',
    taglineEn: 'What is a proposition? What does true and false mean?',
    taglineJa: '命題とは何か？真と偽の意味を理解する。',
    conceptsEn: ['Propositions', 'True / False', 'Simple statements'],
    conceptsJa: ['命題', '真 / 偽', '単純な文'],
  },
  {
    level: 2,
    nameEn: 'Connectives',
    nameJa: '論理結合子',
    taglineEn: 'Build compound statements with AND, OR, and NOT.',
    taglineJa: 'AND・OR・NOTで複合命題を構築する。',
    conceptsEn: ['AND (∧)', 'OR (∨)', 'NOT (¬)', 'Truth tables'],
    conceptsJa: ['AND (∧)', 'OR (∨)', 'NOT (¬)', '真理値表'],
  },
  {
    level: 3,
    nameEn: 'Conditionals',
    nameJa: '条件文',
    taglineEn: '"If–then" reasoning and biconditionals.',
    taglineJa: '「ならば」による推論と双条件文。',
    conceptsEn: ['Conditional (P→Q)', 'Biconditional (P↔Q)', 'Vacuous truth'],
    conceptsJa: ['条件文 (P→Q)', '双条件文 (P↔Q)', '空虚な真'],
  },
  {
    level: 4,
    nameEn: 'Conditional Forms',
    nameJa: '条件文の形式',
    taglineEn: 'Learn the contrapositive, converse, and inverse.',
    taglineJa: '対偶・逆・裏を学ぶ。',
    conceptsEn: ['Contrapositive (¬Q→¬P)', 'Converse (Q→P)', 'Inverse (¬P→¬Q)', 'Equivalence'],
    conceptsJa: ['対偶 (¬Q→¬P)', '逆 (Q→P)', '裏 (¬P→¬Q)', '同値関係'],
  },
  {
    level: 5,
    nameEn: 'Inference Rules',
    nameJa: '推論規則',
    taglineEn: 'Modus Ponens and Modus Tollens — the two core valid argument forms.',
    taglineJa: 'モーダス・ポーネンスとモーダス・トレンス — 二つの基本推論形式。',
    conceptsEn: ['Modus Ponens (P→Q, P ∴ Q)', 'Modus Tollens (P→Q, ¬Q ∴ ¬P)', 'Valid arguments'],
    conceptsJa: ['モーダス・ポーネンス', 'モーダス・トレンス', '妥当な論証'],
  },
  {
    level: 6,
    nameEn: 'Fallacies',
    nameJa: '誤謬',
    taglineEn: 'Recognise the invalid forms that look like valid reasoning.',
    taglineJa: '妥当な推論に見えるが無効な形式を見分ける。',
    conceptsEn: ['Affirming the consequent', 'Denying the antecedent', 'Invalid arguments'],
    conceptsJa: ['後件肯定', '前件否定', '無効な論証'],
  },
  {
    level: 7,
    nameEn: 'Universal Quantifier',
    nameJa: '全称量化子',
    taglineEn: '"For all x…" — making claims about every element.',
    taglineJa: '「すべてのxについて…」— すべての要素についての主張。',
    conceptsEn: ['∀x P(x)', 'Universal statements', 'Counterexamples'],
    conceptsJa: ['∀x P(x)', '全称命題', '反例'],
  },
  {
    level: 8,
    nameEn: 'Existential Quantifier',
    nameJa: '存在量化子',
    taglineEn: '"There exists an x…" — asserting at least one instance.',
    taglineJa: '「xが存在する…」— 少なくとも一つの事例の主張。',
    conceptsEn: ['∃x P(x)', 'Existential statements', 'Witnesses'],
    conceptsJa: ['∃x P(x)', '存在命題', '証拠'],
  },
  {
    level: 9,
    nameEn: 'Negating Quantifiers',
    nameJa: '量化子の否定',
    taglineEn: 'Flip the quantifier, negate the predicate.',
    taglineJa: '量化子を反転し、述語を否定する。',
    conceptsEn: ['¬(∀x P(x)) ≡ ∃x ¬P(x)', '¬(∃x P(x)) ≡ ∀x ¬P(x)', 'De Morgan for quantifiers'],
    conceptsJa: ['¬(∀x P(x)) ≡ ∃x ¬P(x)', '¬(∃x P(x)) ≡ ∀x ¬P(x)', '量化子のド・モルガン'],
  },
  {
    level: 10,
    nameEn: 'Advanced Proofs',
    nameJa: '発展問題',
    taglineEn: 'Advanced 8-row truth-table proof practice with two premises and a tested conclusion.',
    taglineJa: '二つの前提と結論候補を8行真理値表で検証する、発展的な論理問題の対策。',
    conceptsEn: ['8-row truth tables', 'Two-premise proof checks', 'Advanced argument validity'],
    conceptsJa: ['8行の真理値表', '二前提の証明検証', '発展的な論証妥当性'],
  },
];
