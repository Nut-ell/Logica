import type { Lang } from './translations';

export type SupportOptionKey =
  | 'conditionals'
  | 'conditional_forms'
  | 'inference_rules'
  | 'proof_trainer'
  | 'quantifiers'
  | 'negating_quantifiers';

export interface SupportOption {
  key: SupportOptionKey;
  title: string;
  description: string;
  topicIndex: number;
}

interface SupportCatalogEntry {
  topicIndex: number;
  en: {
    title: string;
    description: string;
  };
  ja: {
    title: string;
    description: string;
  };
}

const SUPPORT_CATALOG: Record<SupportOptionKey, SupportCatalogEntry> = {
  conditionals: {
    topicIndex: 3,
    en: {
      title: 'Review basic conditionals',
      description: 'Revisit how P → Q works, including the single broken-promise case.',
    },
    ja: {
      title: '条件文の基礎を確認する',
      description: 'P → Q の基本と、False になる唯一のケースを復習します。',
    },
  },
  conditional_forms: {
    topicIndex: 6,
    en: {
      title: 'Compare converse, inverse, and contrapositive',
      description: 'See which forms are equivalent and how they differ row by row.',
    },
    ja: {
      title: '逆・裏・対偶を比較する',
      description: 'どの形式が同値で、どこが違うのかを行ごとに確認します。',
    },
  },
  inference_rules: {
    topicIndex: 7,
    en: {
      title: 'Practice inference rules',
      description: 'Strengthen Modus Ponens, Modus Tollens, and the common look-alike fallacies.',
    },
    ja: {
      title: '推論規則を練習する',
      description: 'モーダス・ポーネンス、モーダス・トレンス、そして似ている誤謬を整理します。',
    },
  },
  proof_trainer: {
    topicIndex: 10,
    en: {
      title: 'Try the 8-row proof trainer',
      description: 'Work through a simpler proof-table drill and build the table step by step.',
    },
    ja: {
      title: '8行証明トレーナーに移る',
      description: 'より段階的な真理値表ドリルで、表を一行ずつ組み立てます。',
    },
  },
  quantifiers: {
    topicIndex: 8,
    en: {
      title: 'Review quantifier basics',
      description: 'Rebuild the meaning of universal and existential statements before the harder problem.',
    },
    ja: {
      title: '量化子の基礎を確認する',
      description: '難しい問題に戻る前に、全称・存在量化子の意味を整理します。',
    },
  },
  negating_quantifiers: {
    topicIndex: 9,
    en: {
      title: 'Practice negating quantified statements',
      description: 'Focus on how ∀ / ∃ flip under negation and how counterexamples work.',
    },
    ja: {
      title: '量化命題の否定を練習する',
      description: '∀ / ∃ の反転と、反例の考え方に集中して復習します。',
    },
  },
};

const DEFAULT_SUPPORT_BY_SLOT: Partial<Record<number, SupportOptionKey[]>> = {
  5: ['conditionals', 'inference_rules'],
  6: ['conditionals', 'conditional_forms'],
  7: ['quantifiers'],
  8: ['quantifiers'],
  9: ['quantifiers', 'negating_quantifiers'],
  10: ['conditionals', 'conditional_forms', 'inference_rules', 'proof_trainer'],
};

export function getQuestionSupportOptions(
  lang: Lang,
  slot: number,
  supportOptionKeys?: SupportOptionKey[],
): SupportOption[] {
  const keys = supportOptionKeys ?? DEFAULT_SUPPORT_BY_SLOT[slot] ?? [];

  return keys.map((key) => {
    const entry = SUPPORT_CATALOG[key];
    const copy = lang === 'ja' ? entry.ja : entry.en;
    return {
      key,
      title: copy.title,
      description: copy.description,
      topicIndex: entry.topicIndex,
    };
  });
}
