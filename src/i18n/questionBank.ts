import type { CellSpec, PanelDef, QuestionData, TVal } from './quizTypes';
import type { SupportOptionKey } from './questionSupport';
import { LEVEL_SLOT_CONFIG } from '../store/levelRouting';

export interface BilingualQuestion {
  slot: number;      // topic category (0–10)
  minLevel: number;  // quiz level at which this question becomes eligible (1–10)
  supportOptionKeys?: SupportOptionKey[];
  en: QuestionData;
  ja: QuestionData;
}

const truthTriples: Array<{ p: boolean; q: boolean; r: boolean }> = [
  { p: true,  q: true,  r: true  },
  { p: true,  q: true,  r: false },
  { p: true,  q: false, r: true  },
  { p: true,  q: false, r: false },
  { p: false, q: true,  r: true  },
  { p: false, q: true,  r: false },
  { p: false, q: false, r: true  },
  { p: false, q: false, r: false },
];

const toTF = (value: boolean): TVal => (value ? 'T' : 'F');
const givenCell = (value: boolean): CellSpec => ({ kind: 'given', val: toTF(value) });
const proofCell = (value: boolean, isFocus: boolean): CellSpec => (
  isFocus ? { kind: 'key', val: toTF(value) } : { kind: 'given', val: toTF(value) }
);
const implies = (a: boolean, b: boolean): boolean => !a || b;

interface ThreeVarArgumentPanelArgs {
  title: string;
  premise1Label: string;
  premise2Label: string;
  proofLabel: string;
  note: string;
  focusRow: number;
  premise1: (p: boolean, q: boolean, r: boolean) => boolean;
  premise2: (p: boolean, q: boolean, r: boolean) => boolean;
  conclusion: (p: boolean, q: boolean, r: boolean) => boolean;
}

function buildThreeVarArgumentPanel(args: ThreeVarArgumentPanelArgs): PanelDef {
  return {
    title: args.title,
    headers: ['P', 'Q', 'R', args.premise1Label, args.premise2Label, args.proofLabel],
    rows: truthTriples.map(({ p, q, r }, index) => {
      const premise1 = args.premise1(p, q, r);
      const premise2 = args.premise2(p, q, r);
      const conclusion = args.conclusion(p, q, r);
      const proof = implies(premise1 && premise2, conclusion);

      return [
        givenCell(p),
        givenCell(q),
        givenCell(r),
        givenCell(premise1),
        givenCell(premise2),
        proofCell(proof, index === args.focusRow),
      ];
    }),
    note: args.note,
  };
}

export const questionBank: BilingualQuestion[] = [
  /* ── Slot 0 · Propositions ─────────────────────────────── */
  {
    slot: 0,
    minLevel: 1,
    en: {
      id: 1,
      category: 'Propositions',
      question: 'Which of the following is a proposition?',
      options: ['Is it raining?', 'Close the door.', 'The sky is blue.', 'What a beautiful day!'],
      correctIndex: 2,
      explanation:
        'A proposition is a declarative statement that carries a definite truth value — it is either true or false. Questions, commands, and exclamations cannot be true or false in this logical sense, so they do not qualify.',
      panel: {
        title: 'Has a truth value?',
        headers: ['Sentence type', 'Is a proposition?'],
        rows: [
          [{ kind: 'label', text: 'Question' },    { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Command' },      { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Declarative' },  { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'Exclamation' },  { kind: 'given', val: 'F' }],
        ],
        note: "Only declarative sentences can be assigned a truth value. That's the defining property of a proposition.",
      },
    },
    ja: {
      id: 1,
      category: '命題',
      question: '次のうち、命題はどれですか？',
      options: ['雨が降っていますか？', 'ドアを閉めなさい。', '空は青い。', 'なんて美しい日だ！'],
      correctIndex: 2,
      explanation:
        '命題とは、真または偽の真理値を持つ平叙文です。疑問文・命令文・感嘆文は論理的な意味での真偽を問えないため、命題にはなりません。',
      panel: {
        title: '真理値を持つか？',
        headers: ['文の種類', '命題か？'],
        rows: [
          [{ kind: 'label', text: '疑問文' }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '命令文' }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '平叙文' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: '感嘆文' }, { kind: 'given', val: 'F' }],
        ],
        note: '平叙文のみが真理値を持ちます。これが命題の定義的な性質です。',
      },
    },
  },
  {
    slot: 0,
    minLevel: 1,
    en: {
      id: 1,
      category: 'Propositions',
      question: 'Which of the following is NOT a proposition?',
      options: [
        'The Eiffel Tower is in Paris.',
        'Please open the window.',
        '5 is a prime number.',
        'Water freezes at 0°C.',
      ],
      correctIndex: 1,
      explanation:
        '"Please open the window" is a command (imperative), not a declarative statement. Commands direct action rather than asserting something that can be true or false, so they are not propositions.',
      panel: {
        title: 'Has a truth value?',
        headers: ['Sentence', 'Proposition?'],
        rows: [
          [{ kind: 'label', text: 'Eiffel Tower is in Paris'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'Please open the window'    }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: '5 is a prime number'       }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'Water freezes at 0°C'      }, { kind: 'given', val: 'T' }],
        ],
        note: 'All declarative sentences — even false ones like "2 + 2 = 5" — are propositions. Commands are not.',
      },
    },
    ja: {
      id: 1,
      category: '命題',
      question: '次のうち、命題でないものはどれですか？',
      options: [
        'エッフェル塔はパリにある。',
        '窓を開けてください。',
        '5は素数である。',
        '水は0°Cで凍る。',
      ],
      correctIndex: 1,
      explanation:
        '「窓を開けてください」は命令文であり、平叙文ではありません。命令文は行動を指示するものであり、真偽を問えないため命題ではありません。',
      panel: {
        title: '真理値を持つか？',
        headers: ['文', '命題か？'],
        rows: [
          [{ kind: 'label', text: 'エッフェル塔はパリにある'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: '窓を開けてください'        }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: '5は素数である'             }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: '水は0°Cで凍る'            }, { kind: 'given', val: 'T' }],
        ],
        note: '「2+2=5」のような偽の平叙文でも命題です。命令文は命題ではありません。',
      },
    },
  },

  /* ── Slot 1 · Conjunction (AND) ────────────────────────── */
  {
    slot: 1,
    minLevel: 1,
    en: {
      id: 2,
      category: 'Connectives',
      question: 'If P is true and Q is false, what is the truth value of P ∧ Q?',
      options: ['True', 'False', 'Undefined', 'Depends on context'],
      correctIndex: 1,
      explanation:
        'Conjunction (P ∧ Q) is true only when both inputs are true simultaneously. With Q = F, one "gate" is shut — the result is always false, regardless of P.',
      panel: {
        title: 'AND · P ∧ Q',
        headers: ['P', 'Q', 'P ∧ Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
        ],
        note: 'AND requires both inputs to be true. One false input closes the gate entirely.',
      },
    },
    ja: {
      id: 2,
      category: '結合子',
      question: 'PがTrueでQがFalseのとき、P ∧ Qの真理値は？',
      options: ['True', 'False', '未定義', '文脈による'],
      correctIndex: 1,
      explanation:
        '連言（P ∧ Q）は、両方の入力が同時にTrueのときだけTrueになります。Q = Fのとき、一方のゲートが閉じているため、Pの値にかかわらず結果は常にFalseです。',
      panel: {
        title: 'AND · P ∧ Q',
        headers: ['P', 'Q', 'P ∧ Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
        ],
        note: 'ANDは両方の入力がTrueであることを要求します。一方がFalseであれば、ゲートは完全に閉じます。',
      },
    },
  },
  {
    slot: 1,
    minLevel: 1,
    en: {
      id: 2,
      category: 'Connectives',
      question: 'P ∧ Q is true only when:',
      options: [
        'P is true and Q is false.',
        'P is false and Q is true.',
        'Both P and Q are true.',
        'At least one of P or Q is true.',
      ],
      correctIndex: 2,
      explanation:
        'AND is the most demanding connective — it requires both inputs simultaneously. A single false input is enough to bring the whole conjunction down to false.',
      panel: {
        title: 'AND · P ∧ Q',
        headers: ['P', 'Q', 'P ∧ Q'],
        rows: [
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
        ],
        note: 'Only the first row — both true — produces a true conjunction. Every other combination fails.',
      },
    },
    ja: {
      id: 2,
      category: '結合子',
      question: 'P ∧ Q がTrueになるのはいつですか？',
      options: [
        'PがTrueでQがFalse。',
        'PがFalseでQがTrue。',
        'PとQの両方がTrue。',
        'どちらか一方がTrue。',
      ],
      correctIndex: 2,
      explanation:
        'ANDは最も厳格な結合子です — 両方の入力を同時に要求します。一方がFalseであれば、連言全体がFalseになります。',
      panel: {
        title: 'AND · P ∧ Q',
        headers: ['P', 'Q', 'P ∧ Q'],
        rows: [
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
        ],
        note: '最初の行のみ — 両方がTrue — で連言はTrueになります。それ以外はすべてFalseです。',
      },
    },
  },

  /* ── Slot 2 · Disjunction (OR) ─────────────────────────── */
  {
    slot: 2,
    minLevel: 1,
    en: {
      id: 3,
      category: 'Connectives',
      question: 'If P is false and Q is false, what is the truth value of P ∨ Q?',
      options: ['True', 'False', 'True only if P is true', 'Undefined'],
      correctIndex: 1,
      explanation:
        'Disjunction (P ∨ Q) is false only when both P and Q are false. Every other combination produces true — it only needs at least one true input.',
      panel: {
        title: 'OR · P ∨ Q',
        headers: ['P', 'Q', 'P ∨ Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'F' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F' }],
        ],
        note: 'OR fails only when neither input is true — the last row is the only false case.',
      },
    },
    ja: {
      id: 3,
      category: '結合子',
      question: 'PがFalseでQがFalseのとき、P ∨ Qの真理値は？',
      options: ['True', 'False', 'PがTrueのときのみTrue', '未定義'],
      correctIndex: 1,
      explanation:
        '選言（P ∨ Q）がFalseになるのは、PとQの両方がFalseのときだけです。それ以外の組み合わせはすべてTrue — 少なくとも一方がTrueであれば十分です。',
      panel: {
        title: 'OR · P ∨ Q',
        headers: ['P', 'Q', 'P ∨ Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'F' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F' }],
        ],
        note: 'ORは両方の入力がFalseのときのみ失敗します — 最後の行が唯一のFalseのケースです。',
      },
    },
  },
  {
    slot: 2,
    minLevel: 1,
    en: {
      id: 3,
      category: 'Connectives',
      question: 'If P is true and Q is false, what is the truth value of P ∨ Q?',
      options: ['True', 'False', 'Same as Q', 'Undefined'],
      correctIndex: 0,
      explanation:
        'Disjunction only needs one true input. Here P is true, so P ∨ Q is immediately true regardless of Q. OR is much more permissive than AND.',
      panel: {
        title: 'OR · P ∨ Q',
        headers: ['P', 'Q', 'P ∨ Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
        ],
        note: 'P alone being true is enough. OR fails only in the last row — when both inputs are false.',
      },
    },
    ja: {
      id: 3,
      category: '結合子',
      question: 'PがTrueでQがFalseのとき、P ∨ Qの真理値は？',
      options: ['True', 'False', 'Qと同じ', '未定義'],
      correctIndex: 0,
      explanation:
        '選言はどちらか一方がTrueであれば成立します。PがTrueなので、Qの値にかかわらずP ∨ QはTrueです。ORはANDよりもはるかに許容的です。',
      panel: {
        title: 'OR · P ∨ Q',
        headers: ['P', 'Q', 'P ∨ Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
        ],
        note: 'Pだけで十分です。ORは最後の行のみ — 両方がFalseのとき — にFalseになります。',
      },
    },
  },

  /* ── Slot 3 · Negation ──────────────────────────────────── */
  {
    slot: 3,
    minLevel: 3,
    en: {
      id: 4,
      category: 'Negation',
      question: 'What is the negation of "All cats are mammals"?',
      options: [
        'No cats are mammals.',
        'Some cats are not mammals.',
        'All cats are not mammals.',
        'Some cats are mammals.',
      ],
      correctIndex: 1,
      explanation:
        'Negating a universal ("All A are B") only requires one counterexample — so the negation is "Some A are not B." Saying "No A are B" overclaims far beyond what negation requires.',
      panel: {
        title: 'Negation scope',
        headers: ['Statement', 'Correct negation?'],
        rows: [
          [{ kind: 'label', text: 'No cats are mammals'       }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Some cats are not mammals' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'All cats are not mammals'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Some cats are mammals'     }, { kind: 'given', val: 'F' }],
        ],
        note: '¬(∀x P(x)) ≡ ∃x ¬P(x) — one counterexample is enough to disprove a universal claim.',
        visual: 'negation-venn',
      },
    },
    ja: {
      id: 4,
      category: '否定',
      question: '「すべての猫は哺乳類である」の否定は？',
      options: [
        '猫は哺乳類でない。',
        '哺乳類でない猫が存在する。',
        'すべての猫は哺乳類でない。',
        '哺乳類の猫が存在する。',
      ],
      correctIndex: 1,
      explanation:
        '全称命題（「すべてのAはBである」）の否定には反例が一つあれば十分です — つまり否定は「BでないAが存在する」となります。「AはすべてBでない」は否定の範囲をはるかに超えた主張です。',
      panel: {
        title: '否定のスコープ',
        headers: ['命題', '正しい否定？'],
        rows: [
          [{ kind: 'label', text: '猫はすべて哺乳類でない'    }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '哺乳類でない猫が存在する'  }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'すべての猫が哺乳類でない'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '哺乳類の猫が存在する'      }, { kind: 'given', val: 'F' }],
        ],
        note: '¬(∀x P(x)) ≡ ∃x ¬P(x) — 全称命題を否定するには、反例が一つあれば十分です。',
        visual: 'negation-venn',
      },
    },
  },
  {
    slot: 3,
    minLevel: 3,
    en: {
      id: 4,
      category: 'Negation',
      question: 'What is the negation of "Some birds cannot fly"?',
      options: [
        'No birds can fly.',
        'All birds can fly.',
        'Most birds can fly.',
        'Some birds can fly.',
      ],
      correctIndex: 1,
      explanation:
        '"Some birds cannot fly" means ∃x ¬Fly(x). Its negation is ¬(∃x ¬Fly(x)) ≡ ∀x Fly(x) — "All birds can fly." To disprove that even one exception exists, you must show every case holds.',
      panel: {
        title: 'Negation scope',
        headers: ['Statement', 'Correct negation?'],
        rows: [
          [{ kind: 'label', text: 'No birds can fly'    }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'All birds can fly'   }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'Most birds can fly'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Some birds can fly'  }, { kind: 'given', val: 'F' }],
        ],
        note: '¬(∃x ¬P(x)) ≡ ∀x P(x) — to negate "some are not," every case must hold.',
      },
    },
    ja: {
      id: 4,
      category: '否定',
      question: '「一部の鳥は飛べない」の否定は？',
      options: [
        '鳥は飛べない。',
        'すべての鳥は飛べる。',
        'ほとんどの鳥は飛べる。',
        '一部の鳥は飛べる。',
      ],
      correctIndex: 1,
      explanation:
        '「一部の鳥は飛べない」は ∃x ¬Fly(x) を意味します。その否定は ¬(∃x ¬Fly(x)) ≡ ∀x Fly(x) — 「すべての鳥は飛べる」です。例外が一つも存在しないことを示すには、すべての場合が成立する必要があります。',
      panel: {
        title: '否定のスコープ',
        headers: ['命題', '正しい否定？'],
        rows: [
          [{ kind: 'label', text: '鳥は飛べない'          }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'すべての鳥は飛べる'    }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'ほとんどの鳥は飛べる'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '一部の鳥は飛べる'      }, { kind: 'given', val: 'F' }],
        ],
        note: '¬(∃x ¬P(x)) ≡ ∀x P(x) — 「一部が〜でない」を否定するには、すべてが〜である必要があります。',
      },
    },
  },

  /* ── Slot 4 · Conditionals ─────────────────────────────── */
  {
    slot: 4,
    minLevel: 3,
    en: {
      id: 5,
      category: 'Conditionals',
      question: 'The conditional P → Q is false only when:',
      options: [
        'P is true and Q is true.',
        'P is false and Q is true.',
        'P is true and Q is false.',
        'P is false and Q is false.',
      ],
      correctIndex: 2,
      explanation:
        'P → Q is a promise: "if P, then Q." A promise is broken only when P is true but Q is false. When P is false, no promise was made — so the conditional holds vacuously in all remaining rows.',
      panel: {
        title: 'Conditional · P → Q',
        headers: ['P', 'Q', 'P → Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
        ],
        note: 'The highlighted row — P=T, Q=F — is the only case that breaks the conditional.',
      },
    },
    ja: {
      id: 5,
      category: '条件文',
      question: '条件文 P → Q が偽になるのはいつですか？',
      options: [
        'PがTrueでQがTrue。',
        'PがFalseでQがTrue。',
        'PがTrueでQがFalse。',
        'PがFalseでQがFalse。',
      ],
      correctIndex: 2,
      explanation:
        'P → Qは約束です：「PならばQ」。約束が破られるのは、PがTrueなのにQがFalseのときだけです。PがFalseのとき、約束はそもそもされていない — だから残りのすべての行で条件文は成立します。',
      panel: {
        title: '条件文 · P → Q',
        headers: ['P', 'Q', 'P → Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
        ],
        note: 'ハイライトされた行 — P=T、Q=F — が条件文を破る唯一のケースです。',
      },
    },
  },
  {
    slot: 4,
    minLevel: 3,
    en: {
      id: 5,
      category: 'Conditionals',
      question: 'If P is false and Q is true, what is the value of P → Q?',
      options: ['True', 'False', 'Undefined', 'Same as P'],
      correctIndex: 0,
      explanation:
        'When P is false, P → Q is vacuously true. The conditional is a promise "if P then Q." When P is false, no promise was made — so it cannot be broken, and the result is true.',
      panel: {
        title: 'Conditional · P → Q',
        headers: ['P', 'Q', 'P → Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
          [{ kind: 'focus', val: 'F' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
        ],
        note: 'When P is false (rows 3 and 4), the conditional is always true — no promise was made, so none can be broken.',
      },
    },
    ja: {
      id: 5,
      category: '条件文',
      question: 'PがFalseでQがTrueのとき、P → Qの真理値は？',
      options: ['True', 'False', '未定義', 'Pと同じ'],
      correctIndex: 0,
      explanation:
        'PがFalseのとき、P → Qは空虚にTrueになります。条件文は「PならばQ」という約束です。PがFalseのとき、約束はそもそもされていない — 破られることもないため、結果はTrueです。',
      panel: {
        title: '条件文 · P → Q',
        headers: ['P', 'Q', 'P → Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
          [{ kind: 'focus', val: 'F' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
        ],
        note: 'PがFalseのとき（第3行と第4行）、条件文は常にTrue — 約束はされていないので、破られることもありません。',
      },
    },
  },

  /* ── Slot 5 · Arguments ─────────────────────────────────── */
  {
    slot: 5,
    minLevel: 5,
    en: {
      id: 6,
      category: 'Arguments',
      question: 'Which argument form is Modus Ponens?',
      options: ['P → Q, ¬Q ∴ ¬P', 'P → Q, P ∴ Q', 'P → Q, Q ∴ P', 'P ∨ Q, ¬P ∴ Q'],
      correctIndex: 1,
      explanation:
        'Modus Ponens affirms the antecedent: given P → Q and P, we conclude Q. "P → Q, Q ∴ P" is the fallacy of affirming the consequent — it looks similar but is deductively invalid.',
      panel: {
        title: 'Argument validity',
        headers: ['Argument form', 'Valid?'],
        rows: [
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  Q ∴ P'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'given', val: 'T' }],
        ],
        note: 'Row 1 = Modus Tollens. Row 2 = Modus Ponens. Row 3 = affirming the consequent (fallacy). Row 4 = disjunctive syllogism.',
      },
    },
    ja: {
      id: 6,
      category: '論証',
      question: 'モーダス・ポーネンスはどの論証形式ですか？',
      options: ['P → Q, ¬Q ∴ ¬P', 'P → Q, P ∴ Q', 'P → Q, Q ∴ P', 'P ∨ Q, ¬P ∴ Q'],
      correctIndex: 1,
      explanation:
        'モーダス・ポーネンスは前件肯定です：P → QとPが与えられたとき、Qを結論します。「P → Q, Q ∴ P」は後件肯定の誤謬で、似ていますが演繹的に無効です。',
      panel: {
        title: '論証の妥当性',
        headers: ['論証形式', '妥当？'],
        rows: [
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  Q ∴ P'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'given', val: 'T' }],
        ],
        note: '第1行 = モーダス・トレンス。第2行 = モーダス・ポーネンス。第3行 = 後件肯定（誤謬）。第4行 = 選言的三段論法。',
      },
    },
  },
  {
    slot: 5,
    minLevel: 5,
    en: {
      id: 6,
      category: 'Arguments',
      question: 'Which argument form is Modus Tollens?',
      options: ['P → Q, P ∴ Q', 'P → Q, ¬Q ∴ ¬P', 'P ∨ Q, ¬P ∴ Q', 'P → Q, Q ∴ P'],
      correctIndex: 1,
      explanation:
        'Modus Tollens denies the consequent: given P → Q and ¬Q, we conclude ¬P. If the promise holds and the conclusion is false, the premise must be false too. This is the contrapositive in action.',
      panel: {
        title: 'Argument validity',
        headers: ['Argument form', 'Valid?'],
        rows: [
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  Q ∴ P'  }, { kind: 'given', val: 'F' }],
        ],
        note: 'Row 1 = Modus Ponens. Row 2 = Modus Tollens. Row 3 = disjunctive syllogism. Row 4 = affirming the consequent (fallacy).',
      },
    },
    ja: {
      id: 6,
      category: '論証',
      question: 'モーダス・トレンスはどの論証形式ですか？',
      options: ['P → Q, P ∴ Q', 'P → Q, ¬Q ∴ ¬P', 'P ∨ Q, ¬P ∴ Q', 'P → Q, Q ∴ P'],
      correctIndex: 1,
      explanation:
        'モーダス・トレンスは後件否定です：P → QとQがFalseであれば、PもFalseでなければなりません。約束が成立しているのに帰結がFalseなら、前提もFalseであるはずです。',
      panel: {
        title: '論証の妥当性',
        headers: ['論証形式', '妥当？'],
        rows: [
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  Q ∴ P'  }, { kind: 'given', val: 'F' }],
        ],
        note: '第1行 = モーダス・ポーネンス。第2行 = モーダス・トレンス。第3行 = 選言的三段論法。第4行 = 後件肯定（誤謬）。',
      },
    },
  },

  /* ── Slot 0 · Propositions (3rd variant) ───────────────── */
  {
    slot: 0,
    minLevel: 1,
    en: {
      id: 1,
      category: 'Propositions',
      question: 'A proposition must always have a definite:',
      options: ['Subject and verb', 'Truth value', 'Logical connective', 'Mathematical symbol'],
      correctIndex: 1,
      explanation:
        'A proposition is defined entirely by its possession of a truth value. It must be either true or false — no middle ground. Grammatical structure, symbols, or connectives are irrelevant to whether something qualifies as a proposition.',
      panel: {
        title: 'Defining properties',
        headers: ['Property', 'Defines a proposition?'],
        rows: [
          [{ kind: 'label', text: 'Has a truth value'     }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'Has a verb'            }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Is interesting'        }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Contains a connective' }, { kind: 'given', val: 'F' }],
        ],
        note: 'Truth value is the only required property. Even a boring false sentence like "2+2=5" is a valid proposition.',
      },
    },
    ja: {
      id: 1,
      category: '命題',
      question: '命題は必ず〜を持たなければなりません：',
      options: ['主語と述語', '真理値', '論理結合子', '数学記号'],
      correctIndex: 1,
      explanation:
        '命題は真理値を持つことによって定義されます。必ず真または偽のどちらかでなければなりません。文法的な構造、記号、結合子があるかどうかは、命題かどうかの判断には関係ありません。',
      panel: {
        title: '定義的な性質',
        headers: ['性質', '命題を定義するか？'],
        rows: [
          [{ kind: 'label', text: '真理値を持つ'       }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: '動詞がある'          }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '面白い'              }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '結合子を含む'        }, { kind: 'given', val: 'F' }],
        ],
        note: '真理値だけが必須の性質です。「2+2=5」のような退屈な偽の文でも、立派な命題です。',
      },
    },
  },

  /* ── Slot 1 · Conjunction / AND (3rd variant) ───────────── */
  {
    slot: 1,
    minLevel: 1,
    en: {
      id: 2,
      category: 'Connectives',
      question: 'If both P and Q are true, what is P ∧ Q?',
      options: ['True', 'False', 'Same as ¬P', 'Undefined'],
      correctIndex: 0,
      explanation:
        'When both inputs are true, conjunction succeeds — this is its one and only true case. AND is the strictest connective: it demands both P and Q to hold simultaneously, and this is the only combination where it does.',
      panel: {
        title: 'AND · P ∧ Q',
        headers: ['P', 'Q', 'P ∧ Q'],
        rows: [
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
        ],
        note: 'The first row is the only true case — all other combinations fail. AND demands both inputs.',
      },
    },
    ja: {
      id: 2,
      category: '結合子',
      question: 'PとQの両方がTrueのとき、P ∧ Qの真理値は？',
      options: ['True', 'False', '¬Pと同じ', '未定義'],
      correctIndex: 0,
      explanation:
        '両方の入力がTrueのとき、連言は成立します — これが唯一のTrueのケースです。ANDは最も厳格な結合子であり、PとQの両方が同時に成立することを要求します。',
      panel: {
        title: 'AND · P ∧ Q',
        headers: ['P', 'Q', 'P ∧ Q'],
        rows: [
          [{ kind: 'focus', val: 'T' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
        ],
        note: '最初の行のみがTrueのケースです — 他のすべての組み合わせは失敗します。',
      },
    },
  },

  /* ── Slot 2 · Disjunction / OR (3rd variant) ────────────── */
  {
    slot: 2,
    minLevel: 1,
    en: {
      id: 3,
      category: 'Connectives',
      question: 'P ∨ Q is false only when:',
      options: [
        'P is true and Q is false.',
        'P is false and Q is true.',
        'Both P and Q are false.',
        'P and Q have the same value.',
      ],
      correctIndex: 2,
      explanation:
        'Disjunction needs just one true input to succeed. It fails only when both inputs are false — making the FF row the single failure case out of four. All other combinations, including P=T and Q=T, produce true.',
      panel: {
        title: 'OR · P ∨ Q',
        headers: ['P', 'Q', 'P ∨ Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'F' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F' }],
        ],
        note: 'Only the last row fails. OR is generous — it only gives up when both inputs are false.',
      },
    },
    ja: {
      id: 3,
      category: '結合子',
      question: 'P ∨ Q が偽になるのは：',
      options: [
        'PがTrueでQがFalse。',
        'PがFalseでQがTrue。',
        'PとQの両方がFalse。',
        'PとQが同じ値。',
      ],
      correctIndex: 2,
      explanation:
        '選言は一方がTrueであれば成立します。失敗するのは両方がFalseのときだけ — 4行のうちFF行が唯一の失敗ケースです。P=TとQ=Tの場合も含め、他のすべての組み合わせはTrueになります。',
      panel: {
        title: 'OR · P ∨ Q',
        headers: ['P', 'Q', 'P ∨ Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'focus', val: 'F' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F' }],
        ],
        note: '最後の行のみが失敗します。ORは寛大な結合子 — 両方がFalseのときだけ諦めます。',
      },
    },
  },

  /* ── Slot 3 · Negation (3rd variant — De Morgan) ─────────── */
  {
    slot: 3,
    minLevel: 3,
    en: {
      id: 4,
      category: 'Negation',
      question: '¬(P ∧ Q) is logically equivalent to:',
      options: ['¬P ∧ ¬Q', '¬P ∨ ¬Q', 'P ∨ Q', '¬P → Q'],
      correctIndex: 1,
      explanation:
        "De Morgan's Law: the negation of a conjunction distributes as a disjunction of negations. ¬(P ∧ Q) ≡ ¬P ∨ ¬Q. Think: NOT(both true) means at least one is false, i.e., NOT-P OR NOT-Q.",
      panel: {
        title: 'De Morgan equivalence',
        headers: ['Expression', 'Equivalent to ¬(P∧Q)?'],
        rows: [
          [{ kind: 'label', text: '¬P ∧ ¬Q'       }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬P ∨ ¬Q'       }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P ∨ Q'          }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬P → Q'         }, { kind: 'given', val: 'F' }],
        ],
        note: "De Morgan's Laws: ¬(P∧Q) ≡ ¬P∨¬Q and ¬(P∨Q) ≡ ¬P∧¬Q. The connective flips when negation distributes.",
      },
    },
    ja: {
      id: 4,
      category: '否定',
      question: '¬(P ∧ Q) と論理的に同値なのは：',
      options: ['¬P ∧ ¬Q', '¬P ∨ ¬Q', 'P ∨ Q', '¬P → Q'],
      correctIndex: 1,
      explanation:
        'ド・モルガンの法則：連言の否定は、否定の選言として分配されます。¬(P ∧ Q) ≡ ¬P ∨ ¬Q。「両方がTrueでない」は「少なくとも一方がFalse」、つまり「¬PまたはQ¬」を意味します。',
      panel: {
        title: 'ド・モルガンの同値',
        headers: ['式', '¬(P∧Q)と同値？'],
        rows: [
          [{ kind: 'label', text: '¬P ∧ ¬Q'       }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬P ∨ ¬Q'       }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P ∨ Q'          }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬P → Q'         }, { kind: 'given', val: 'F' }],
        ],
        note: 'ド・モルガンの法則：¬(P∧Q) ≡ ¬P∨¬Q、¬(P∨Q) ≡ ¬P∧¬Q。否定が分配されると結合子が入れ替わります。',
      },
    },
  },

  /* ── Slot 4 · Conditionals (3rd variant — vacuous truth) ─── */
  {
    slot: 4,
    minLevel: 3,
    en: {
      id: 5,
      category: 'Conditionals',
      question: 'P → Q is vacuously true when:',
      options: [
        'P is true and Q is true.',
        'P is true and Q is false.',
        'P is false (regardless of Q).',
        'Q is true (regardless of P).',
      ],
      correctIndex: 2,
      explanation:
        'Vacuous truth: when P is false, P → Q is automatically true because no promise was made. The conditional "if P then Q" cannot be broken if P never holds. This accounts for rows 3 and 4 in the truth table.',
      panel: {
        title: 'Conditional · P → Q',
        headers: ['P', 'Q', 'P → Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
          [{ kind: 'focus', val: 'F' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
        ],
        note: 'Rows 3 and 4 both have P=F and both produce true — vacuous truth in action.',
      },
    },
    ja: {
      id: 5,
      category: '条件文',
      question: 'P → Q が空虚にTrueになるのは：',
      options: [
        'PがTrueでQがTrue。',
        'PがTrueでQがFalse。',
        'PがFalse（Qの値に関係なく）。',
        'QがTrue（Pの値に関係なく）。',
      ],
      correctIndex: 2,
      explanation:
        '空虚な真：PがFalseのとき、P → Qは自動的にTrueになります。約束はそもそもされていないからです。「PならばQ」という条件文はPが成立しなければ破られることもありません。',
      panel: {
        title: '条件文 · P → Q',
        headers: ['P', 'Q', 'P → Q'],
        rows: [
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }, { kind: 'given', val: 'T' }],
          [{ kind: 'given', val: 'T' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }],
          [{ kind: 'focus', val: 'F' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'given', val: 'F' }, { kind: 'given', val: 'F' }, { kind: 'given', val: 'T' }],
        ],
        note: '第3行と第4行はどちらもP=Falseで、どちらもTrue — 空虚な真の実例です。',
      },
    },
  },

  /* ── Slot 5 · Arguments (3rd variant — identify fallacy) ─── */
  {
    slot: 5,
    minLevel: 5,
    en: {
      id: 6,
      category: 'Arguments',
      question: 'Which argument commits the fallacy of affirming the consequent?',
      options: ['P → Q, ¬Q ∴ ¬P', 'P → Q, P ∴ Q', 'P → Q, Q ∴ P', 'P ∨ Q, ¬P ∴ Q'],
      correctIndex: 2,
      explanation:
        '"P → Q, Q ∴ P" is the fallacy of affirming the consequent. Knowing Q is true does not let you conclude P — there may be other reasons Q is true. This confuses P→Q with Q→P, which are not equivalent.',
      panel: {
        title: 'Argument validity',
        headers: ['Argument form', 'Valid?'],
        rows: [
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  Q ∴ P'  }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'given', val: 'T' }],
        ],
        note: 'Row 1 = Modus Tollens (valid). Row 2 = Modus Ponens (valid). Row 3 = affirming the consequent (INVALID). Row 4 = disjunctive syllogism (valid).',
      },
    },
    ja: {
      id: 6,
      category: '論証',
      question: '後件肯定の誤謬を犯しているのはどれですか？',
      options: ['P → Q, ¬Q ∴ ¬P', 'P → Q, P ∴ Q', 'P → Q, Q ∴ P', 'P ∨ Q, ¬P ∴ Q'],
      correctIndex: 2,
      explanation:
        '「P → Q, Q ∴ P」は後件肯定の誤謬です。Qが真であることがわかっても、Pを結論することはできません — 他の理由でQがTrueになり得ます。この誤謬はP→QとQ→Pを混同しています。',
      panel: {
        title: '論証の妥当性',
        headers: ['論証形式', '妥当？'],
        rows: [
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  Q ∴ P'  }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'given', val: 'T' }],
        ],
        note: '第1行 = モーダス・トレンス（妥当）。第2行 = モーダス・ポーネンス（妥当）。第3行 = 後件肯定（無効）。第4行 = 選言的三段論法（妥当）。',
      },
    },
  },
  {
    slot: 5,
    minLevel: 5,
    en: {
      id: 6,
      category: 'Arguments',
      question: 'Which argument form is Disjunctive Syllogism?',
      options: ['P → Q, P ∴ Q', 'P ∨ Q, ¬P ∴ Q', 'P → Q, Q ∴ P', 'P → Q, ¬Q ∴ ¬P'],
      correctIndex: 1,
      explanation:
        'Disjunctive Syllogism starts from an OR statement and removes one option. If P ∨ Q is true and P is false, Q must be true. This is valid because one side of the disjunction has been ruled out.',
      panel: {
        title: 'Argument validity',
        headers: ['Argument form', 'Valid?'],
        rows: [
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  Q ∴ P'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'given', val: 'T' }],
        ],
        note: 'Disjunctive Syllogism is valid: once one branch is ruled out, the other branch must hold.',
      },
    },
    ja: {
      id: 6,
      category: '論証',
      question: '選言的三段論法はどの論証形式ですか？',
      options: ['P → Q, P ∴ Q', 'P ∨ Q, ¬P ∴ Q', 'P → Q, Q ∴ P', 'P → Q, ¬Q ∴ ¬P'],
      correctIndex: 1,
      explanation:
        '選言的三段論法は OR の命題から始まり、一方の選択肢を排除します。P ∨ Q が真で、P が偽なら、Q は真でなければなりません。一方が消えたので、残りが成立します。',
      panel: {
        title: '論証の妥当性',
        headers: ['論証形式', '妥当？'],
        rows: [
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P→Q,  Q ∴ P'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'given', val: 'T' }],
        ],
        note: '選言的三段論法は妥当です。一方の分岐が否定されると、もう一方が残ります。',
      },
    },
  },
  {
    slot: 5,
    minLevel: 6,
    en: {
      id: 6,
      category: 'Fallacies',
      question: 'Which argument commits the fallacy of denying the antecedent?',
      options: ['P → Q, ¬P ∴ ¬Q', 'P → Q, P ∴ Q', 'P → Q, ¬Q ∴ ¬P', 'P ∨ Q, ¬P ∴ Q'],
      correctIndex: 0,
      explanation:
        'Denying the antecedent has the invalid form P → Q, ¬P, therefore ¬Q. Even if P is false, Q could still be true for some other reason. This fallacy wrongly treats the conditional as if it worked both ways.',
      panel: {
        title: 'Argument validity',
        headers: ['Argument form', 'Valid?'],
        rows: [
          [{ kind: 'label', text: 'P→Q, ¬P ∴ ¬Q' }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'given', val: 'T' }],
        ],
        note: 'Invalid fallacy: from "if P then Q" and "not P" you cannot conclude "not Q".',
      },
    },
    ja: {
      id: 6,
      category: '誤謬',
      question: '前件否定の誤謬を犯しているのはどれですか？',
      options: ['P → Q, ¬P ∴ ¬Q', 'P → Q, P ∴ Q', 'P → Q, ¬Q ∴ ¬P', 'P ∨ Q, ¬P ∴ Q'],
      correctIndex: 0,
      explanation:
        '前件否定の誤謬は P → Q, ¬P, ゆえに ¬Q という無効な形式です。P が偽でも、別の理由で Q が真である可能性があります。この誤謬は条件文を両方向の関係だと誤解しています。',
      panel: {
        title: '論証の妥当性',
        headers: ['論証形式', '妥当？'],
        rows: [
          [{ kind: 'label', text: 'P→Q, ¬P ∴ ¬Q' }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: 'P→Q,  P ∴ Q'  }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P→Q, ¬Q ∴ ¬P' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'P∨Q, ¬P ∴ Q'  }, { kind: 'given', val: 'T' }],
        ],
        note: '「もしPならQ」と「Pではない」から「Qではない」は導けません。',
      },
    },
  },

  /* ── Slot 9 · Negating Quantifiers (variant A — negate ∀) ── */
  {
    slot: 9,
    minLevel: 9,
    en: {
      id: 4,
      category: 'Negation',
      question: 'Which correctly expresses ¬(∀x P(x))?',
      options: ['∀x ¬P(x)', '∃x ¬P(x)', '¬∃x P(x)', '∀x P(x)'],
      correctIndex: 1,
      explanation:
        'By De Morgan\'s rule for quantifiers: ¬(∀x P(x)) ≡ ∃x ¬P(x). "It is not the case that all x satisfy P" is logically the same as "there exists at least one x that does not satisfy P." To deny a universal claim, you only need one counterexample.',
      panel: {
        title: 'Negating the universal quantifier',
        headers: ['Expression', 'Equivalent to ¬(∀x P(x))?'],
        rows: [
          [{ kind: 'label', text: '∀x ¬P(x)' }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '∃x ¬P(x)' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: '¬∃x P(x)' }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '∀x P(x)'  }, { kind: 'given', val: 'F' }],
        ],
        note: 'Quantifier negation flips ∀ to ∃ and negates the predicate: ¬∀ = ∃¬. Similarly, ¬∃ = ∀¬.',
      },
    },
    ja: {
      id: 4,
      category: '否定',
      question: '¬(∀x P(x)) を正しく表しているのはどれですか？',
      options: ['∀x ¬P(x)', '∃x ¬P(x)', '¬∃x P(x)', '∀x P(x)'],
      correctIndex: 1,
      explanation:
        '量化子のド・モルガン則により：¬(∀x P(x)) ≡ ∃x ¬P(x)。「すべてのxがPを満たすわけではない」は「Pを満たさないxが少なくとも一つ存在する」と論理的に同値です。全称命題を否定するには、反例が一つあれば十分です。',
      panel: {
        title: '全称量化子の否定',
        headers: ['式', '¬(∀x P(x))と同値？'],
        rows: [
          [{ kind: 'label', text: '∀x ¬P(x)' }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '∃x ¬P(x)' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: '¬∃x P(x)' }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '∀x P(x)'  }, { kind: 'given', val: 'F' }],
        ],
        note: '量化子の否定：¬∀ = ∃¬、¬∃ = ∀¬。量化子が反転し述語が否定されます。',
      },
    },
  },

  /* ── Slot 6 · Conditional Forms (variant A — identify equiv) ─ */
  {
    slot: 6,
    minLevel: 4,
    en: {
      id: 5,
      category: 'Conditionals',
      question: 'Which form is logically equivalent to P → Q?',
      options: ['Q → P  (Converse)', '¬P → ¬Q  (Inverse)', '¬Q → ¬P  (Contrapositive)', 'P ∧ ¬Q'],
      correctIndex: 2,
      explanation:
        'The contrapositive (¬Q → ¬P) is always logically equivalent to P → Q — they share the same truth table. The converse (Q → P) and inverse (¬P → ¬Q) are equivalent to each other, but NOT to the original conditional. This is one of the most important equivalences in logic.',
      panel: {
        title: 'Conditional equivalences',
        headers: ['Form', 'Equiv to P→Q?'],
        rows: [
          [{ kind: 'label', text: 'Q → P  (Converse)'       }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬P → ¬Q  (Inverse)'      }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬Q → ¬P  (Contrapositive)'}, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P ∧ ¬Q'                  }, { kind: 'given', val: 'F' }],
        ],
        note: 'Only the contrapositive is equivalent to P→Q. Converse and Inverse are equivalent to each other, but not to P→Q.',
      },
    },
    ja: {
      id: 5,
      category: '条件文',
      question: 'P → Q と論理的に同値なのはどれですか？',
      options: ['Q → P（逆）', '¬P → ¬Q（裏）', '¬Q → ¬P（対偶）', 'P ∧ ¬Q'],
      correctIndex: 2,
      explanation:
        '対偶（¬Q → ¬P）は常にP → Qと論理的に同値です — 同じ真理値表を持ちます。逆（Q → P）と裏（¬P → ¬Q）はお互いに同値ですが、元の条件文とは同値ではありません。これは論理学で最も重要な同値関係の一つです。',
      panel: {
        title: '条件文の同値関係',
        headers: ['形式', 'P→Qと同値？'],
        rows: [
          [{ kind: 'label', text: 'Q → P（逆）'    }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬P → ¬Q（裏）'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬Q → ¬P（対偶）'}, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P ∧ ¬Q'          }, { kind: 'given', val: 'F' }],
        ],
        note: '対偶だけがP→Qと同値です。逆と裏はお互いに同値ですが、P→Qとは同値ではありません。',
      },
    },
  },

  /* ── Slot 6 · Conditional Forms (variant B — identify converse) */
  {
    slot: 6,
    minLevel: 4,
    en: {
      id: 6,
      category: 'Conditional Forms',
      question: 'Which form is the CONVERSE of P → Q?',
      options: ['¬Q → ¬P', 'Q → P', '¬P → ¬Q', 'P ∧ ¬Q'],
      correctIndex: 1,
      explanation:
        'The converse swaps the antecedent and consequent: Q → P. It is NOT logically equivalent to P → Q. A common error is treating the converse as equivalent to the original — they can differ in truth value.',
      panel: {
        title: 'Forms of P → Q',
        headers: ['Form', 'Name', 'Equiv to P→Q?'],
        rows: [
          [{ kind: 'label', text: '¬Q → ¬P' }, { kind: 'label', text: 'Contrapositive' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'Q → P'   }, { kind: 'label', text: 'Converse'       }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: '¬P → ¬Q' }, { kind: 'label', text: 'Inverse'        }, { kind: 'given', val: 'F' }],
        ],
        note: 'Converse (Q→P) and Inverse (¬P→¬Q) are equivalent to each other but not to P→Q.',
      },
    },
    ja: {
      id: 6,
      category: '条件文の形式',
      question: 'P → Q の「逆」はどれですか？',
      options: ['¬Q → ¬P', 'Q → P', '¬P → ¬Q', 'P ∧ ¬Q'],
      correctIndex: 1,
      explanation:
        '逆は前件と後件を入れ替えます：Q → P。P → Qと論理的に同値ではありません。逆を元の命題と同値と思い込むのはよくある誤りです — 真理値が異なる場合があります。',
      panel: {
        title: 'P → Q の形式',
        headers: ['形式', '名前', 'P→Qと同値？'],
        rows: [
          [{ kind: 'label', text: '¬Q → ¬P' }, { kind: 'label', text: '対偶' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: 'Q → P'   }, { kind: 'label', text: '逆'   }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: '¬P → ¬Q' }, { kind: 'label', text: '裏'   }, { kind: 'given', val: 'F' }],
        ],
        note: '逆（Q→P）と裏（¬P→¬Q）はお互いに同値ですが、P→Qとは同値ではありません。',
      },
    },
  },

  /* ── Slot 6 · Conditional Forms (variant C — natural language) */
  {
    slot: 6,
    minLevel: 4,
    en: {
      id: 6,
      category: 'Conditional Forms',
      question: 'The contrapositive of "If it rains, the street gets wet" is:',
      options: [
        'If the street is wet, it rained.',
        'If it does not rain, the street stays dry.',
        'If the street is not wet, it did not rain.',
        'If the street is wet, it does not rain.',
      ],
      correctIndex: 2,
      explanation:
        'P = "it rains", Q = "street gets wet". Contrapositive = ¬Q → ¬P = "If the street is not wet, it did not rain." This is logically equivalent to the original. The converse (option A) and inverse (option B) are NOT equivalent.',
      panel: {
        title: 'Conditional → Contrapositive',
        headers: ['Original', 'Contrapositive'],
        rows: [
          [{ kind: 'label', text: 'P → Q' }, { kind: 'label', text: '¬Q → ¬P' }],
          [{ kind: 'label', text: 'It rains → wet' }, { kind: 'key', val: 'T' }],
        ],
        note: 'Contrapositive (¬Q→¬P) ≡ Original (P→Q). Both must have the same truth value.',
      },
    },
    ja: {
      id: 6,
      category: '条件文の形式',
      question: '「雨が降れば、道が濡れる」の対偶は：',
      options: [
        '道が濡れていれば、雨が降った。',
        '雨が降らなければ、道は乾いたままだ。',
        '道が濡れていなければ、雨は降らなかった。',
        '道が濡れていれば、雨は降らない。',
      ],
      correctIndex: 2,
      explanation:
        'P =「雨が降る」、Q =「道が濡れる」。対偶は¬Q → ¬P =「道が濡れていなければ、雨は降らなかった」。これは元の命題と論理的に同値です。逆（選択肢A）と裏（選択肢B）は同値ではありません。',
      panel: {
        title: '条件文 → 対偶',
        headers: ['元の命題', '対偶'],
        rows: [
          [{ kind: 'label', text: 'P → Q' }, { kind: 'label', text: '¬Q → ¬P' }],
          [{ kind: 'label', text: '雨→濡れる' }, { kind: 'key', val: 'T' }],
        ],
        note: '対偶（¬Q→¬P）≡ 元の命題（P→Q）。両者は常に同じ真理値を持ちます。',
      },
    },
  },
  {
    slot: 6,
    minLevel: 4,
    en: {
      id: 6,
      category: 'Conditional Forms',
      question: 'Which form is the INVERSE of P → Q?',
      options: ['Q → P', '¬P → ¬Q', '¬Q → ¬P', 'P ↔ Q'],
      correctIndex: 1,
      explanation:
        'The inverse negates both parts without swapping them: ¬P → ¬Q. It is not equivalent to the original conditional. Instead, it matches the converse Q → P in truth value.',
      panel: {
        title: 'Forms of P → Q',
        headers: ['Form', 'Name', 'Equiv to P→Q?'],
        rows: [
          [{ kind: 'label', text: 'Q → P'   }, { kind: 'label', text: 'Converse'       }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬P → ¬Q' }, { kind: 'label', text: 'Inverse'        }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: '¬Q → ¬P' }, { kind: 'label', text: 'Contrapositive' }, { kind: 'given', val: 'T' }],
        ],
        note: 'Inverse and converse go together; contrapositive is the one equivalent to the original.',
      },
    },
    ja: {
      id: 6,
      category: '条件文の形式',
      question: 'P → Q の「裏」はどれですか？',
      options: ['Q → P', '¬P → ¬Q', '¬Q → ¬P', 'P ↔ Q'],
      correctIndex: 1,
      explanation:
        '裏は前件と後件を入れ替えず、両方を否定します：¬P → ¬Q。これは元の条件文とは同値ではありません。真理値の上では逆 Q → P と一致します。',
      panel: {
        title: 'P → Q の形式',
        headers: ['形式', '名前', 'P→Qと同値？'],
        rows: [
          [{ kind: 'label', text: 'Q → P'   }, { kind: 'label', text: '逆'   }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '¬P → ¬Q' }, { kind: 'label', text: '裏'   }, { kind: 'key',   val: 'F' }],
          [{ kind: 'label', text: '¬Q → ¬P' }, { kind: 'label', text: '対偶' }, { kind: 'given', val: 'T' }],
        ],
        note: '裏と逆は同じ側のペアで、対偶だけが元の条件文と同値です。',
      },
    },
  },
  {
    slot: 6,
    minLevel: 4,
    en: {
      id: 6,
      category: 'Conditional Forms',
      question: 'Which pair is logically equivalent?',
      options: [
        'P → Q and Q → P',
        'P → Q and ¬P → ¬Q',
        'Q → P and ¬P → ¬Q',
        'P → Q and P ∧ Q',
      ],
      correctIndex: 2,
      explanation:
        'The converse and inverse share the same truth table, so Q → P and ¬P → ¬Q are equivalent. This is a classic source of confusion because neither is equivalent to the original conditional.',
      panel: {
        title: 'Conditional equivalence pairs',
        headers: ['Pair', 'Equivalent?'],
        rows: [
          [{ kind: 'label', text: 'P→Q and Q→P'       }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'P→Q and ¬P→¬Q'     }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Q→P and ¬P→¬Q'     }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P→Q and P∧Q'       }, { kind: 'given', val: 'F' }],
        ],
        note: 'Equivalence pairs: original with contrapositive, and converse with inverse.',
      },
    },
    ja: {
      id: 6,
      category: '条件文の形式',
      question: '論理的に同値な組み合わせはどれですか？',
      options: [
        'P → Q と Q → P',
        'P → Q と ¬P → ¬Q',
        'Q → P と ¬P → ¬Q',
        'P → Q と P ∧ Q',
      ],
      correctIndex: 2,
      explanation:
        '逆と裏は同じ真理値表を持つため、Q → P と ¬P → ¬Q は同値です。ここはとても混乱しやすい点で、どちらも元の条件文とは同値ではありません。',
      panel: {
        title: '条件文の同値ペア',
        headers: ['組み合わせ', '同値？'],
        rows: [
          [{ kind: 'label', text: 'P→Q と Q→P'       }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'P→Q と ¬P→¬Q'     }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Q→P と ¬P→¬Q'     }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'P→Q と P∧Q'       }, { kind: 'given', val: 'F' }],
        ],
        note: '同値ペアは「元の条件文と対偶」「逆と裏」です。',
      },
    },
  },

  /* ── Slot 7 · Universal Quantifier (∀) ─────────────────── */
  {
    slot: 7,
    minLevel: 7,
    en: {
      id: 7,
      category: 'Quantifiers',
      question: '∀x P(x) is true when:',
      options: [
        'At least one x satisfies P.',
        'Every x in the domain satisfies P.',
        'No x satisfies P.',
        'P has no free variables.',
      ],
      correctIndex: 1,
      explanation:
        '∀x P(x) means "for all x in the domain, P(x) holds." Every single member must satisfy P. If even one member fails, ∀x P(x) is false. This makes universal statements easy to refute but hard to fully prove.',
      panel: {
        title: 'Universal quantifier ∀',
        headers: ['x', 'P(x)', '∀x P(x)?'],
        rows: [
          [{ kind: 'label', text: 'a' }, { kind: 'given', val: 'T' }, { kind: 'label', text: '...' }],
          [{ kind: 'label', text: 'b' }, { kind: 'given', val: 'T' }, { kind: 'label', text: '...' }],
          [{ kind: 'label', text: 'c' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F'   }],
        ],
        note: 'One counter-example (c) makes the whole universal statement false.',
      },
    },
    ja: {
      id: 7,
      category: '量化子',
      question: '∀x P(x) がTrueになるのは：',
      options: [
        '少なくとも一つのxがPを満たすとき。',
        '領域内のすべてのxがPを満たすとき。',
        'どのxもPを満たさないとき。',
        'Pが自由変数を持たないとき。',
      ],
      correctIndex: 1,
      explanation:
        '∀x P(x) は「領域内のすべてのxについてP(x)が成立する」という意味です。すべての要素がPを満たさなければなりません。一つでも満たさない要素があると、∀x P(x) はFalseになります。',
      panel: {
        title: '全称量化子 ∀',
        headers: ['x', 'P(x)', '∀x P(x)?'],
        rows: [
          [{ kind: 'label', text: 'a' }, { kind: 'given', val: 'T' }, { kind: 'label', text: '...' }],
          [{ kind: 'label', text: 'b' }, { kind: 'given', val: 'T' }, { kind: 'label', text: '...' }],
          [{ kind: 'label', text: 'c' }, { kind: 'focus', val: 'F' }, { kind: 'key',   val: 'F'   }],
        ],
        note: '反例が一つ（c）あると、全称命題全体がFalseになります。',
      },
    },
  },
  {
    slot: 7,
    minLevel: 7,
    en: {
      id: 7,
      category: 'Quantifiers',
      question: 'Which statement is best expressed by ∀x(Dog(x) → Mammal(x))?',
      options: [
        'Some dogs are mammals.',
        'All dogs are mammals.',
        'No dog is a mammal.',
        'At least one mammal is a dog.',
      ],
      correctIndex: 1,
      explanation:
        '∀x(Dog(x) → Mammal(x)) reads "For every x, if x is a dog then x is a mammal." This is the standard pattern for "All A are B" in predicate logic — a universal conditional.',
      panel: {
        title: '"All A are B" in predicate logic',
        headers: ['English', 'Logic form'],
        rows: [
          [{ kind: 'label', text: 'All dogs are mammals' }, { kind: 'key', val: 'T' }],
          [{ kind: 'label', text: 'Some dogs are mammals' }, { kind: 'given', val: 'F' }],
        ],
        note: '∀x(A(x) → B(x)) is the standard way to express "All A are B."',
      },
    },
    ja: {
      id: 7,
      category: '量化子',
      question: '∀x(Dog(x) → Mammal(x)) を最もよく表す自然言語文は：',
      options: [
        'いくつかの犬は哺乳類だ。',
        'すべての犬は哺乳類だ。',
        'どの犬も哺乳類ではない。',
        '少なくとも一匹の哺乳類は犬だ。',
      ],
      correctIndex: 1,
      explanation:
        '∀x(Dog(x) → Mammal(x)) は「すべてのxについて、xが犬ならばxは哺乳類である」と読みます。これは述語論理で「すべてのAはBである」を表す標準パターンです。',
      panel: {
        title: '述語論理での「すべてのAはBである」',
        headers: ['日本語', '論理形式'],
        rows: [
          [{ kind: 'label', text: 'すべての犬は哺乳類' }, { kind: 'key', val: 'T' }],
          [{ kind: 'label', text: 'いくつかの犬は哺乳類' }, { kind: 'given', val: 'F' }],
        ],
        note: '∀x(A(x) → B(x)) が「すべてのAはBである」を表す標準形式です。',
      },
    },
  },
  {
    slot: 7,
    minLevel: 7,
    en: {
      id: 7,
      category: 'Quantifiers',
      question: 'How many counterexamples are needed to prove ∀x P(x) is FALSE?',
      options: [
        'Zero — it cannot be disproved.',
        'You must check every element.',
        'Exactly one.',
        'At least half the domain.',
      ],
      correctIndex: 2,
      explanation:
        'A single counterexample — one x for which P(x) is false — is sufficient to refute a universal claim. This is why one black swan is enough to disprove "All swans are white." Universal claims are strong and therefore fragile.',
      panel: {
        title: 'Disproving ∀x P(x)',
        headers: ['Evidence needed', 'Sufficient?'],
        rows: [
          [{ kind: 'label', text: '1 counterexample' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'All elements'      }, { kind: 'given', val: 'F' }],
        ],
        note: 'To PROVE ∀x P(x) you need all elements. To DISPROVE it, one is enough.',
      },
    },
    ja: {
      id: 7,
      category: '量化子',
      question: '∀x P(x) がFalseであることを示すには、反例がいくつ必要ですか？',
      options: [
        'ゼロ — 反証できない。',
        'すべての要素を確認する必要がある。',
        'ちょうど一つ。',
        '領域の半分以上。',
      ],
      correctIndex: 2,
      explanation:
        '全称命題を反証するには、P(x) がFalseとなるxが一つあれば十分です。「すべての白鳥は白い」を否定するには、黒い白鳥が一羽いればよいのです。全称命題は強い主張であるがゆえに、もろいです。',
      panel: {
        title: '∀x P(x) の反証',
        headers: ['証拠', '十分？'],
        rows: [
          [{ kind: 'label', text: '反例1つ'     }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'すべての要素' }, { kind: 'given', val: 'F' }],
        ],
        note: '∀x P(x) の「証明」にはすべての要素が必要。「反証」には一つで十分。',
      },
    },
  },

  /* ── Slot 8 · Existential Quantifier (∃) ────────────────── */
  {
    slot: 8,
    minLevel: 8,
    en: {
      id: 8,
      category: 'Quantifiers',
      question: '∃x P(x) is true when:',
      options: [
        'Every x satisfies P.',
        'No x satisfies P.',
        'At least one x satisfies P.',
        'P(x) is always false.',
      ],
      correctIndex: 2,
      explanation:
        '∃x P(x) means "there exists at least one x for which P(x) is true." You only need a single witness — one element that satisfies P — to make the existential statement true.',
      panel: {
        title: 'Existential quantifier ∃',
        headers: ['x', 'P(x)', '∃x P(x)?'],
        rows: [
          [{ kind: 'label', text: 'a' }, { kind: 'given', val: 'F' }, { kind: 'label', text: '...' }],
          [{ kind: 'label', text: 'b' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T'   }],
          [{ kind: 'label', text: 'c' }, { kind: 'given', val: 'F' }, { kind: 'label', text: '...' }],
        ],
        note: 'b satisfies P — one witness is enough to make ∃x P(x) true.',
      },
    },
    ja: {
      id: 8,
      category: '量化子',
      question: '∃x P(x) がTrueになるのは：',
      options: [
        'すべてのxがPを満たすとき。',
        'どのxもPを満たさないとき。',
        '少なくとも一つのxがPを満たすとき。',
        'P(x) が常にFalseのとき。',
      ],
      correctIndex: 2,
      explanation:
        '∃x P(x) は「P(x) が成立するxが少なくとも一つ存在する」という意味です。存在命題をTrueにするには、Pを満たす要素が一つあれば十分です。',
      panel: {
        title: '存在量化子 ∃',
        headers: ['x', 'P(x)', '∃x P(x)?'],
        rows: [
          [{ kind: 'label', text: 'a' }, { kind: 'given', val: 'F' }, { kind: 'label', text: '...' }],
          [{ kind: 'label', text: 'b' }, { kind: 'focus', val: 'T' }, { kind: 'key',   val: 'T'   }],
          [{ kind: 'label', text: 'c' }, { kind: 'given', val: 'F' }, { kind: 'label', text: '...' }],
        ],
        note: 'bがPを満たす — 証拠が一つあれば∃x P(x) はTrueになります。',
      },
    },
  },
  {
    slot: 8,
    minLevel: 8,
    en: {
      id: 8,
      category: 'Quantifiers',
      question: 'Which correctly expresses "Some birds cannot fly" in predicate logic?',
      options: [
        '∀x(Bird(x) → ¬Flies(x))',
        '∃x(Bird(x) ∧ ¬Flies(x))',
        '∃x(Bird(x) → ¬Flies(x))',
        '¬∀x(Bird(x) → Flies(x)) only',
      ],
      correctIndex: 1,
      explanation:
        '∃x(Bird(x) ∧ Flies(x)) says "there exists an x that is both a bird AND cannot fly." For existential statements about properties, use conjunction (∧). Using implication (→) in an existential is usually wrong.',
      panel: {
        title: '"Some A are B" in predicate logic',
        headers: ['Form', 'Correct?'],
        rows: [
          [{ kind: 'label', text: '∃x(A(x) ∧ B(x))' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: '∃x(A(x) → B(x))' }, { kind: 'given', val: 'F' }],
        ],
        note: 'Existentials use ∧ (and). Universals use → (if-then).',
      },
    },
    ja: {
      id: 8,
      category: '量化子',
      question: '「飛べない鳥が存在する」を述語論理で正しく表すのは：',
      options: [
        '∀x(Bird(x) → ¬Flies(x))',
        '∃x(Bird(x) ∧ ¬Flies(x))',
        '∃x(Bird(x) → ¬Flies(x))',
        '¬∀x(Bird(x) → Flies(x)) のみ',
      ],
      correctIndex: 1,
      explanation:
        '∃x(Bird(x) ∧ ¬Flies(x)) は「鳥であり、かつ飛べないxが存在する」という意味です。存在命題では連言（∧）を使います。存在量化子で含意（→）を使うのは通常誤りです。',
      panel: {
        title: '述語論理での「いくつかのAはBだ」',
        headers: ['形式', '正しい？'],
        rows: [
          [{ kind: 'label', text: '∃x(A(x) ∧ B(x))' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: '∃x(A(x) → B(x))' }, { kind: 'given', val: 'F' }],
        ],
        note: '存在命題には∧（かつ）を使用。全称命題には→（ならば）を使用。',
      },
    },
  },
  {
    slot: 8,
    minLevel: 8,
    en: {
      id: 8,
      category: 'Quantifiers',
      question: 'To prove ∃x P(x) is TRUE, you must:',
      options: [
        'Show P(x) holds for all x.',
        'Provide one specific x for which P(x) holds.',
        'Show that ¬P(x) has no solution.',
        'Check that P is a tautology.',
      ],
      correctIndex: 1,
      explanation:
        'To prove an existential statement, provide a witness: one concrete x that satisfies P. For example, to prove "Some prime number is even," simply exhibit 2. Existential proofs are often short — one example suffices.',
      panel: {
        title: 'Proving ∃x P(x)',
        headers: ['Strategy', 'Works?'],
        rows: [
          [{ kind: 'label', text: 'Find one witness x' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'Check all x'         }, { kind: 'given', val: 'F' }],
        ],
        note: 'One witness proves ∃. All elements must be checked to prove ∀.',
      },
    },
    ja: {
      id: 8,
      category: '量化子',
      question: '∃x P(x) がTrueであることを証明するには：',
      options: [
        'すべてのxでP(x) が成立することを示す。',
        'P(x) が成立する具体的なxを一つ提示する。',
        '¬P(x) が解を持たないことを示す。',
        'Pがトートロジーであることを確認する。',
      ],
      correctIndex: 1,
      explanation:
        '存在命題を証明するには、証拠（witness）を提示します：Pを満たす具体的なxを一つ示せば十分です。例えば「偶数の素数が存在する」を証明するには、2を示すだけでよいです。',
      panel: {
        title: '∃x P(x) の証明',
        headers: ['戦略', '有効？'],
        rows: [
          [{ kind: 'label', text: '証拠xを一つ見つける' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'すべてのxを確認する'  }, { kind: 'given', val: 'F' }],
        ],
        note: '∃の証明には証拠が一つあれば十分。∀の証明にはすべての要素が必要。',
      },
    },
  },
  {
    slot: 8,
    minLevel: 8,
    en: {
      id: 8,
      category: 'Quantifiers',
      question: 'Which statement shows that ∃x P(x) is FALSE?',
      options: [
        'At least one x satisfies P.',
        'Exactly one x satisfies P.',
        'No x satisfies P.',
        'Some x do not satisfy P.',
      ],
      correctIndex: 2,
      explanation:
        'An existential statement is false only when there is no witness at all. If no x satisfies P, then ∃x P(x) fails. Even one satisfying case would make it true.',
      panel: {
        title: 'When ∃x P(x) fails',
        headers: ['Situation', 'Makes ∃x P(x) false?'],
        rows: [
          [{ kind: 'label', text: 'One witness exists' }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'No witness exists'  }, { kind: 'key',   val: 'T' }],
        ],
        note: 'Existential claims are easy to prove but hard to refute: to refute them, every candidate must fail.',
      },
    },
    ja: {
      id: 8,
      category: '量化子',
      question: '∃x P(x) がFalseであることを示すのはどれですか？',
      options: [
        '少なくとも一つのxがPを満たす。',
        'ちょうど一つのxがPを満たす。',
        'どのxもPを満たさない。',
        'いくつかのxはPを満たさない。',
      ],
      correctIndex: 2,
      explanation:
        '存在命題が偽になるのは、証拠が一つもないときだけです。どの x も P を満たさなければ、∃x P(x) は失敗します。一つでも満たす例があれば真になります。',
      panel: {
        title: '∃x P(x) が失敗する条件',
        headers: ['状況', '∃x P(x) を偽にする？'],
        rows: [
          [{ kind: 'label', text: '証拠が一つある'   }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '証拠が一つもない' }, { kind: 'key',   val: 'T' }],
        ],
        note: '存在命題は証明しやすい一方で、反証には候補がすべて失敗する必要があります。',
      },
    },
  },
  {
    slot: 8,
    minLevel: 8,
    en: {
      id: 8,
      category: 'Quantifiers',
      question: 'Which sentence is best expressed by ∃x(Student(x) ∧ PlaysPiano(x))?',
      options: [
        'Every student plays piano.',
        'Some student plays piano.',
        'No student plays piano.',
        'If someone is a student, they play piano.',
      ],
      correctIndex: 1,
      explanation:
        'This existential conjunction says there is at least one x who is both a student and a piano player. That is exactly what "Some student plays piano" means.',
      panel: {
        title: '"Some A are B" mapping',
        headers: ['Sentence', 'Matches ∃x(A(x) ∧ B(x))?'],
        rows: [
          [{ kind: 'label', text: 'Some student plays piano' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'Every student plays piano' }, { kind: 'given', val: 'F' }],
        ],
        note: 'Existential natural-language mapping should feel like "there is at least one...".',
      },
    },
    ja: {
      id: 8,
      category: '量化子',
      question: '∃x(Student(x) ∧ PlaysPiano(x)) を最もよく表す自然言語文は：',
      options: [
        'すべての学生はピアノを弾く。',
        'ピアノを弾く学生が存在する。',
        'どの学生もピアノを弾かない。',
        '学生ならばピアノを弾く。',
      ],
      correctIndex: 1,
      explanation:
        'この存在連言は、学生であり、かつピアノを弾く x が少なくとも一人いることを表します。つまり「ピアノを弾く学生が存在する」です。',
      panel: {
        title: '「いくつかのAはBだ」の対応',
        headers: ['文', '∃x(A(x) ∧ B(x)) に一致？'],
        rows: [
          [{ kind: 'label', text: 'ピアノを弾く学生が存在する' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'すべての学生はピアノを弾く' }, { kind: 'given', val: 'F' }],
        ],
        note: '存在命題の自然言語は「少なくとも一つ存在する」という感覚で読むのが大切です。',
      },
    },
  },

  /* ── Slot 9 · Negating Quantifiers (variant B — negate ∃) ── */
  {
    slot: 9,
    minLevel: 9,
    en: {
      id: 9,
      category: 'Negating Quantifiers',
      question: '¬(∃x P(x)) is logically equivalent to:',
      options: ['∃x P(x)', '∀x P(x)', '∀x ¬P(x)', '∃x ¬P(x)'],
      correctIndex: 2,
      explanation:
        '¬(∃x P(x)) means "it is not the case that any x satisfies P" — equivalently, every x fails to satisfy P. So ¬(∃x P(x)) ≡ ∀x ¬P(x). Example: "It is false that some bird flies" = "Every bird does not fly."',
      panel: {
        title: 'Negating the existential quantifier',
        headers: ['Expression', 'Equivalent to ¬(∃x P(x))?'],
        rows: [
          [{ kind: 'label', text: '∃x P(x)'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '∀x P(x)'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '∀x ¬P(x)' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: '∃x ¬P(x)' }, { kind: 'given', val: 'F' }],
        ],
        note: '¬∃ = ∀¬: flip the quantifier, negate the predicate.',
      },
    },
    ja: {
      id: 9,
      category: '量化子の否定',
      question: '¬(∃x P(x)) と論理的に同値なのは：',
      options: ['∃x P(x)', '∀x P(x)', '∀x ¬P(x)', '∃x ¬P(x)'],
      correctIndex: 2,
      explanation:
        '¬(∃x P(x)) は「Pを満たすxが存在しない」という意味で、すなわちすべてのxがPを満たさないことです。¬(∃x P(x)) ≡ ∀x ¬P(x)。例：「飛ぶ鳥は存在しないことがFalseである」＝「すべての鳥は飛ばない」。',
      panel: {
        title: '存在量化子の否定',
        headers: ['式', '¬(∃x P(x))と同値？'],
        rows: [
          [{ kind: 'label', text: '∃x P(x)'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '∀x P(x)'  }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '∀x ¬P(x)' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: '∃x ¬P(x)' }, { kind: 'given', val: 'F' }],
        ],
        note: '¬∃ = ∀¬：量化子を反転し、述語を否定します。',
      },
    },
  },
  {
    slot: 9,
    minLevel: 9,
    en: {
      id: 9,
      category: 'Negating Quantifiers',
      question: 'Which correctly negates "Some students passed the test"?',
      options: [
        'Some students did not pass the test.',
        'All students passed the test.',
        'No student passed the test.',
        'Exactly one student passed the test.',
      ],
      correctIndex: 2,
      explanation:
        '“Some students passed” means ∃x(Student(x) ∧ Passed(x)). Its negation is that no such student exists, equivalently ∀x(Student(x) → ¬Passed(x)).',
      panel: {
        title: 'Negating an existential claim',
        headers: ['Statement', 'Correct negation?'],
        rows: [
          [{ kind: 'label', text: 'Some students did not pass' }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'No student passed'          }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'All students passed'        }, { kind: 'given', val: 'F' }],
        ],
        note: 'Negating “some” means ruling out every witness, not merely changing the quality of some cases.',
      },
    },
    ja: {
      id: 9,
      category: '量化子の否定',
      question: '「テストに合格した学生がいる」の正しい否定はどれですか？',
      options: [
        '合格しなかった学生がいる。',
        'すべての学生が合格した。',
        '合格した学生は一人もいない。',
        'ちょうど一人だけ合格した。',
      ],
      correctIndex: 2,
      explanation:
        '「合格した学生がいる」は ∃x(Student(x) ∧ Passed(x)) です。その否定は、そのような学生が存在しないこと、すなわち ∀x(Student(x) → ¬Passed(x)) です。',
      panel: {
        title: '存在命題の否定',
        headers: ['命題', '正しい否定？'],
        rows: [
          [{ kind: 'label', text: '合格しなかった学生がいる' }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '合格した学生は一人もいない' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'すべての学生が合格した' }, { kind: 'given', val: 'F' }],
        ],
        note: '「some」を否定するときは、証拠が一つも存在しないことを表します。',
      },
    },
  },
  {
    slot: 9,
    minLevel: 9,
    en: {
      id: 9,
      category: 'Negating Quantifiers',
      question: '“Not every artist smiles” is logically equivalent to:',
      options: ['Every artist smiles.', 'Some artist does not smile.', 'No artist smiles.', 'Some artist smiles.'],
      correctIndex: 1,
      explanation:
        '“Not every artist smiles” means ¬∀x(Artist(x) → Smiles(x)), which becomes ∃x(Artist(x) ∧ ¬Smiles(x)). One counterexample artist is enough.',
      panel: {
        title: 'Negating a universal claim',
        headers: ['Statement', 'Equivalent?'],
        rows: [
          [{ kind: 'label', text: 'Some artist does not smile' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'No artist smiles'            }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: 'Some artist smiles'          }, { kind: 'given', val: 'F' }],
        ],
        note: 'Negating “every” does not mean “none”; it means at least one exception exists.',
      },
    },
    ja: {
      id: 9,
      category: '量化子の否定',
      question: '「すべての芸術家が笑うわけではない」と論理的に同値なのは：',
      options: ['すべての芸術家が笑う。', '笑わない芸術家が存在する。', 'どの芸術家も笑わない。', '笑う芸術家が存在する。'],
      correctIndex: 1,
      explanation:
        '「すべての芸術家が笑うわけではない」は ¬∀x(Artist(x) → Smiles(x)) を意味し、∃x(Artist(x) ∧ ¬Smiles(x)) に変形されます。反例となる芸術家が一人いれば十分です。',
      panel: {
        title: '全称命題の否定',
        headers: ['命題', '同値？'],
        rows: [
          [{ kind: 'label', text: '笑わない芸術家が存在する' }, { kind: 'key',   val: 'T' }],
          [{ kind: 'label', text: 'どの芸術家も笑わない'     }, { kind: 'given', val: 'F' }],
          [{ kind: 'label', text: '笑う芸術家が存在する'     }, { kind: 'given', val: 'F' }],
        ],
        note: '「every」の否定は「none」ではなく、「少なくとも一つの例外がある」です。',
      },
    },
  },

  /* ── Slot 9 · Negating Quantifiers (variant C — multi-premise) */
  {
    slot: 9,
    minLevel: 10,
    en: {
      id: 9,
      category: 'Negating Quantifiers',
      question: 'Given: all logicians are careful thinkers, and all careful thinkers notice details. What follows?',
      options: [
        'All detail-noticers are logicians.',
        'Some logicians are not detail-noticers.',
        'All logicians notice details.',
        'No logician is a careful thinker.',
      ],
      correctIndex: 2,
      explanation:
        'This is transitive reasoning with universal conditionals: ∀x(L(x)→C(x)) and ∀x(C(x)→D(x)) together give ∀x(L(x)→D(x)). "All logicians notice details" follows by chaining the two implications — a form of Modus Ponens applied universally.',
      panel: {
        title: 'Chained universals',
        headers: ['Premise', 'Holds?'],
        rows: [
          [{ kind: 'label', text: '∀x(L(x)→C(x))' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: '∀x(C(x)→D(x))' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: '∴ ∀x(L(x)→D(x))' }, { kind: 'key',   val: 'T' }],
        ],
        note: 'Transitive chaining: if L→C and C→D, then L→D universally.',
      },
    },
    ja: {
      id: 9,
      category: '量化子の否定',
      question: '「すべての論理学者は注意深い思考者であり、すべての注意深い思考者は細部に気づく」から何が導かれますか？',
      options: [
        'すべての細部に気づく人は論理学者だ。',
        '一部の論理学者は細部に気づかない。',
        'すべての論理学者は細部に気づく。',
        'どの論理学者も注意深い思考者ではない。',
      ],
      correctIndex: 2,
      explanation:
        '全称条件文の推移的推論：∀x(L(x)→C(x)) と ∀x(C(x)→D(x)) から ∀x(L(x)→D(x)) が導かれます。「すべての論理学者は細部に気づく」は、二つの含意を連鎖させることで得られます。',
      panel: {
        title: '全称命題の連鎖',
        headers: ['前提', '成立？'],
        rows: [
          [{ kind: 'label', text: '∀x(L(x)→C(x))' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: '∀x(C(x)→D(x))' }, { kind: 'given', val: 'T' }],
          [{ kind: 'label', text: '∴ ∀x(L(x)→D(x))' }, { kind: 'key',   val: 'T' }],
        ],
        note: '推移的連鎖：L→CかつC→DならばL→Dが全称的に成立します。',
      },
    },
  },

  /* ── Slot 10 · Exam Truth-Table Proofs (Keio-style) ───── */
  {
    slot: 10,
    minLevel: 10,
    supportOptionKeys: ['conditionals', 'conditional_forms', 'inference_rules', 'proof_trainer'],
    en: {
      id: 10,
      category: 'Exam Truth Tables',
      question: 'Premises: (P → Q) and (Q → R). Does (P → R) follow?',
      options: [
        'The argument is valid.',
        'The argument is invalid.',
        'The premises can never both be true.',
        'The conclusion is unrelated to the premises.',
      ],
      correctIndex: 0,
      explanation:
        'This is the standard transitive conditional pattern. In the 8-row proof table, every row of ((P→Q) ∧ (Q→R)) → (P→R) comes out true, so there is no counterexample row.',
      panel: buildThreeVarArgumentPanel({
        title: '8-row proof table',
        premise1Label: 'P→Q',
        premise2Label: 'Q→R',
        proofLabel: '((P→Q)∧(Q→R))→(P→R)',
        note: 'For validity, the proof column must be T in all 8 rows.',
        focusRow: 0,
        premise1: (p, q) => implies(p, q),
        premise2: (_, q, r) => implies(q, r),
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
    ja: {
      id: 10,
      category: '試験向け真理値表',
      question: '前提：(P → Q) と (Q → R)。結論 (P → R) は導かれますか？',
      options: [
        'この論証は妥当である。',
        'この論証は無効である。',
        '前提は同時に真になりえない。',
        '結論は前提と無関係である。',
      ],
      correctIndex: 0,
      explanation:
        'これは条件文の推移律の形です。8行の証明列 ((P→Q) ∧ (Q→R)) → (P→R) を見ると、すべての行が真になるため、反例行は存在しません。',
      panel: buildThreeVarArgumentPanel({
        title: '8行の証明用真理値表',
        premise1Label: 'P→Q',
        premise2Label: 'Q→R',
        proofLabel: '((P→Q)∧(Q→R))→(P→R)',
        note: '論証が妥当であるためには、証明列が8行すべてでTでなければなりません。',
        focusRow: 0,
        premise1: (p, q) => implies(p, q),
        premise2: (_, q, r) => implies(q, r),
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
  },
  {
    slot: 10,
    minLevel: 10,
    supportOptionKeys: ['conditionals', 'conditional_forms', 'inference_rules', 'proof_trainer'],
    en: {
      id: 10,
      category: 'Exam Truth Tables',
      question: 'Premises: (P → Q) and (R → Q). Does (P → R) follow?',
      options: [
        'The argument is valid.',
        'The argument is invalid.',
        'The premises can never both be true.',
        'The conclusion is unrelated to the premises.',
      ],
      correctIndex: 1,
      explanation:
        'This argument is invalid. In the row P = T, Q = T, R = F, both premises are true, but P → R is false. That single false proof-row is a counterexample.',
      panel: buildThreeVarArgumentPanel({
        title: '8-row proof table',
        premise1Label: 'P→Q',
        premise2Label: 'R→Q',
        proofLabel: '((P→Q)∧(R→Q))→(P→R)',
        note: 'A single F in the proof column is enough to show the argument is invalid.',
        focusRow: 1,
        premise1: (p, q) => implies(p, q),
        premise2: (_, q, r) => implies(r, q),
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
    ja: {
      id: 10,
      category: '試験向け真理値表',
      question: '前提：(P → Q) と (R → Q)。結論 (P → R) は導かれますか？',
      options: [
        'この論証は妥当である。',
        'この論証は無効である。',
        '前提は同時に真になりえない。',
        '結論は前提と無関係である。',
      ],
      correctIndex: 1,
      explanation:
        'この論証は無効です。P = T, Q = T, R = F の行では、二つの前提は真ですが、P → R は偽になります。この一つの偽の証明行が反例です。',
      panel: buildThreeVarArgumentPanel({
        title: '8行の証明用真理値表',
        premise1Label: 'P→Q',
        premise2Label: 'R→Q',
        proofLabel: '((P→Q)∧(R→Q))→(P→R)',
        note: '証明列にFが一つでもあれば、その論証は無効です。',
        focusRow: 1,
        premise1: (p, q) => implies(p, q),
        premise2: (_, q, r) => implies(r, q),
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
  },
  {
    slot: 10,
    minLevel: 10,
    supportOptionKeys: ['conditionals', 'conditional_forms', 'inference_rules', 'proof_trainer'],
    en: {
      id: 10,
      category: 'Exam Truth Tables',
      question: 'Premises: (P → Q) and (P → R). Does P → (Q ∧ R) follow?',
      options: [
        'The argument is valid.',
        'The argument is invalid.',
        'The premises can never both be true.',
        'The conclusion is unrelated to the premises.',
      ],
      correctIndex: 0,
      explanation:
        'Yes. Whenever P is true, both premises force Q and R to be true, so Q ∧ R must also be true. The proof column stays true in every row.',
      panel: buildThreeVarArgumentPanel({
        title: '8-row proof table',
        premise1Label: 'P→Q',
        premise2Label: 'P→R',
        proofLabel: '((P→Q)∧(P→R))→(P→(Q∧R))',
        note: 'Here the conclusion combines two premise-consequences into one conjunction.',
        focusRow: 2,
        premise1: (p, q) => implies(p, q),
        premise2: (p, _, r) => implies(p, r),
        conclusion: (p, q, r) => implies(p, q && r),
      }),
    },
    ja: {
      id: 10,
      category: '試験向け真理値表',
      question: '前提：(P → Q) と (P → R)。結論 P → (Q ∧ R) は導かれますか？',
      options: [
        'この論証は妥当である。',
        'この論証は無効である。',
        '前提は同時に真になりえない。',
        '結論は前提と無関係である。',
      ],
      correctIndex: 0,
      explanation:
        'はい。P が真なら、二つの前提によって Q と R の両方が真になります。したがって Q ∧ R も真になり、証明列はすべての行で真のままです。',
      panel: buildThreeVarArgumentPanel({
        title: '8行の証明用真理値表',
        premise1Label: 'P→Q',
        premise2Label: 'P→R',
        proofLabel: '((P→Q)∧(P→R))→(P→(Q∧R))',
        note: 'この型では、二つの前提から得られる結果を一つの連言としてまとめます。',
        focusRow: 2,
        premise1: (p, q) => implies(p, q),
        premise2: (p, _, r) => implies(p, r),
        conclusion: (p, q, r) => implies(p, q && r),
      }),
    },
  },
  {
    slot: 10,
    minLevel: 10,
    supportOptionKeys: ['conditionals', 'conditional_forms', 'inference_rules', 'proof_trainer'],
    en: {
      id: 10,
      category: 'Exam Truth Tables',
      question: 'Premises: (P ↔ Q) and (Q → R). Does (P → R) follow?',
      options: [
        'The argument is valid.',
        'The argument is invalid.',
        'The premises can never both be true.',
        'The conclusion is unrelated to the premises.',
      ],
      correctIndex: 0,
      explanation:
        'Because P ↔ Q includes the direction P → Q, any row with P true also has Q true. Then Q → R forces R. The proof column therefore stays true throughout the 8-row table.',
      panel: buildThreeVarArgumentPanel({
        title: '8-row proof table',
        premise1Label: 'P↔Q',
        premise2Label: 'Q→R',
        proofLabel: '((P↔Q)∧(Q→R))→(P→R)',
        note: 'Treat a biconditional as two directions; here the P→Q direction is the crucial one.',
        focusRow: 4,
        premise1: (p, q) => p === q,
        premise2: (_, q, r) => implies(q, r),
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
    ja: {
      id: 10,
      category: '試験向け真理値表',
      question: '前提：(P ↔ Q) と (Q → R)。結論 (P → R) は導かれますか？',
      options: [
        'この論証は妥当である。',
        'この論証は無効である。',
        '前提は同時に真になりえない。',
        '結論は前提と無関係である。',
      ],
      correctIndex: 0,
      explanation:
        'P ↔ Q には P → Q の方向が含まれています。したがって P が真の行では Q も真になり、さらに Q → R によって R が強制されます。そのため証明列は8行すべてで真になります。',
      panel: buildThreeVarArgumentPanel({
        title: '8行の証明用真理値表',
        premise1Label: 'P↔Q',
        premise2Label: 'Q→R',
        proofLabel: '((P↔Q)∧(Q→R))→(P→R)',
        note: '双条件文は二方向の条件文として扱えます。ここでは P→Q の方向が決定的です。',
        focusRow: 4,
        premise1: (p, q) => p === q,
        premise2: (_, q, r) => implies(q, r),
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
  },
  {
    slot: 10,
    minLevel: 10,
    supportOptionKeys: ['conditionals', 'conditional_forms', 'inference_rules', 'proof_trainer'],
    en: {
      id: 10,
      category: 'Exam Truth Tables',
      question: 'Premises: (P ∨ Q) and (¬P ∨ R). Does (Q ∨ R) follow?',
      options: [
        'The argument is valid.',
        'The argument is invalid.',
        'The premises can never both be true.',
        'The conclusion is unrelated to the premises.',
      ],
      correctIndex: 0,
      explanation:
        'Yes. If Q ∨ R were false, then both Q and R would be false. That would force P true from P ∨ Q, but also force ¬P true from ¬P ∨ R, which is impossible. So the proof column never fails.',
      panel: buildThreeVarArgumentPanel({
        title: '8-row proof table',
        premise1Label: 'P∨Q',
        premise2Label: '¬P∨R',
        proofLabel: '((P∨Q)∧(¬P∨R))→(Q∨R)',
        note: 'This is a good exam-style example where a seeming case split still produces a tautological proof column.',
        focusRow: 3,
        premise1: (p, q) => p || q,
        premise2: (p, _, r) => !p || r,
        conclusion: (_, q, r) => q || r,
      }),
    },
    ja: {
      id: 10,
      category: '試験向け真理値表',
      question: '前提：(P ∨ Q) と (¬P ∨ R)。結論 (Q ∨ R) は導かれますか？',
      options: [
        'この論証は妥当である。',
        'この論証は無効である。',
        '前提は同時に真になりえない。',
        '結論は前提と無関係である。',
      ],
      correctIndex: 0,
      explanation:
        'はい。もし Q ∨ R が偽なら、Q と R はどちらも偽です。すると P ∨ Q から P が真でなければならず、同時に ¬P ∨ R から ¬P も真でなければならず矛盾します。したがって証明列は失敗しません。',
      panel: buildThreeVarArgumentPanel({
        title: '8行の証明用真理値表',
        premise1Label: 'P∨Q',
        premise2Label: '¬P∨R',
        proofLabel: '((P∨Q)∧(¬P∨R))→(Q∨R)',
        note: '場合分けに見えても、証明列全体が恒真になる典型的な試験型問題です。',
        focusRow: 3,
        premise1: (p, q) => p || q,
        premise2: (p, _, r) => !p || r,
        conclusion: (_, q, r) => q || r,
      }),
    },
  },
  {
    slot: 10,
    minLevel: 10,
    supportOptionKeys: ['conditionals', 'conditional_forms', 'inference_rules', 'proof_trainer'],
    en: {
      id: 10,
      category: 'Exam Truth Tables',
      question: 'Premises: (P → Q) and (P → R). Does (Q → R) follow?',
      options: [
        'The argument is valid.',
        'The argument is invalid.',
        'The premises can never both be true.',
        'The conclusion is unrelated to the premises.',
      ],
      correctIndex: 1,
      explanation:
        'This argument is invalid. In the row P = F, Q = T, R = F, both premises are true vacuously, but Q → R is false. That row makes the proof column false.',
      panel: buildThreeVarArgumentPanel({
        title: '8-row proof table',
        premise1Label: 'P→Q',
        premise2Label: 'P→R',
        proofLabel: '((P→Q)∧(P→R))→(Q→R)',
        note: 'When P is false, conditional premises may both be true while the proposed conclusion still fails.',
        focusRow: 5,
        premise1: (p, q) => implies(p, q),
        premise2: (p, _, r) => implies(p, r),
        conclusion: (_, q, r) => implies(q, r),
      }),
    },
    ja: {
      id: 10,
      category: '試験向け真理値表',
      question: '前提：(P → Q) と (P → R)。結論 (Q → R) は導かれますか？',
      options: [
        'この論証は妥当である。',
        'この論証は無効である。',
        '前提は同時に真になりえない。',
        '結論は前提と無関係である。',
      ],
      correctIndex: 1,
      explanation:
        'この論証は無効です。P = F, Q = T, R = F の行では、前提の条件文はどちらも空虚に真ですが、Q → R は偽になります。その行で証明列が偽になります。',
      panel: buildThreeVarArgumentPanel({
        title: '8行の証明用真理値表',
        premise1Label: 'P→Q',
        premise2Label: 'P→R',
        proofLabel: '((P→Q)∧(P→R))→(Q→R)',
        note: 'P が偽のとき、前提の条件文がどちらも真でも、提案された結論が失敗することがあります。',
        focusRow: 5,
        premise1: (p, q) => implies(p, q),
        premise2: (p, _, r) => implies(p, r),
        conclusion: (_, q, r) => implies(q, r),
      }),
    },
  },
  {
    slot: 10,
    minLevel: 10,
    supportOptionKeys: ['conditionals', 'conditional_forms', 'inference_rules', 'proof_trainer'],
    en: {
      id: 10,
      category: 'Exam Truth Tables',
      question: 'Premises: (P → Q) and (¬Q ∨ R). Does (P → R) follow?',
      options: [
        'The argument is valid.',
        'The argument is invalid.',
        'The premises can never both be true.',
        'The conclusion is unrelated to the premises.',
      ],
      correctIndex: 0,
      explanation:
        'Yes. The second premise ¬Q ∨ R is equivalent to Q → R. So the premises effectively give P → Q and Q → R, which do imply P → R. The full proof column stays true in all 8 rows.',
      panel: buildThreeVarArgumentPanel({
        title: '8-row proof table',
        premise1Label: 'P→Q',
        premise2Label: '¬Q∨R',
        proofLabel: '((P→Q)∧(¬Q∨R))→(P→R)',
        note: 'A disjunctive premise can hide a conditional pattern: ¬Q∨R behaves like Q→R.',
        focusRow: 6,
        premise1: (p, q) => implies(p, q),
        premise2: (_, q, r) => !q || r,
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
    ja: {
      id: 10,
      category: '試験向け真理値表',
      question: '前提：(P → Q) と (¬Q ∨ R)。結論 (P → R) は導かれますか？',
      options: [
        'この論証は妥当である。',
        'この論証は無効である。',
        '前提は同時に真になりえない。',
        '結論は前提と無関係である。',
      ],
      correctIndex: 0,
      explanation:
        'はい。二つ目の前提 ¬Q ∨ R は Q → R と同値です。したがって前提は実質的に P → Q と Q → R であり、P → R が導かれます。証明列は8行すべてで真になります。',
      panel: buildThreeVarArgumentPanel({
        title: '8行の証明用真理値表',
        premise1Label: 'P→Q',
        premise2Label: '¬Q∨R',
        proofLabel: '((P→Q)∧(¬Q∨R))→(P→R)',
        note: '選言の前提の中に条件文パターンが隠れている例です。¬Q∨R は Q→R として読めます。',
        focusRow: 6,
        premise1: (p, q) => implies(p, q),
        premise2: (_, q, r) => !q || r,
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
  },
  {
    slot: 10,
    minLevel: 10,
    supportOptionKeys: ['conditionals', 'conditional_forms', 'inference_rules', 'proof_trainer'],
    en: {
      id: 10,
      category: 'Exam Truth Tables',
      question: 'Premises: (P → Q) and (Q ∨ R). Does (P → R) follow?',
      options: [
        'The argument is valid.',
        'The argument is invalid.',
        'The premises can never both be true.',
        'The conclusion is unrelated to the premises.',
      ],
      correctIndex: 1,
      explanation:
        'This is invalid. When P = T, Q = T, and R = F, the premises are both true, but P → R is false. So the proof column has a counterexample row and the argument fails.',
      panel: buildThreeVarArgumentPanel({
        title: '8-row proof table',
        premise1Label: 'P→Q',
        premise2Label: 'Q∨R',
        proofLabel: '((P→Q)∧(Q∨R))→(P→R)',
        note: 'A true disjunction Q∨R is too weak to force R, so the proof column can fail.',
        focusRow: 1,
        premise1: (p, q) => implies(p, q),
        premise2: (_, q, r) => q || r,
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
    ja: {
      id: 10,
      category: '試験向け真理値表',
      question: '前提：(P → Q) と (Q ∨ R)。結論 (P → R) は導かれますか？',
      options: [
        'この論証は妥当である。',
        'この論証は無効である。',
        '前提は同時に真になりえない。',
        '結論は前提と無関係である。',
      ],
      correctIndex: 1,
      explanation:
        'この論証は無効です。P = T, Q = T, R = F の行では、前提はどちらも真ですが、P → R は偽になります。したがって証明列に反例行が存在します。',
      panel: buildThreeVarArgumentPanel({
        title: '8行の証明用真理値表',
        premise1Label: 'P→Q',
        premise2Label: 'Q∨R',
        proofLabel: '((P→Q)∧(Q∨R))→(P→R)',
        note: 'Q∨R は R を強制するには弱すぎるため、証明列が失敗する行が生まれます。',
        focusRow: 1,
        premise1: (p, q) => implies(p, q),
        premise2: (_, q, r) => q || r,
        conclusion: (p, _, r) => implies(p, r),
      }),
    },
  },
];

/** Picks 6 question indices suited to the given skill level (1–10).
 *  Uses the LEVEL_SLOT_CONFIG from levelStore to determine which topic
 *  slots appear in each quiz, then samples randomly within each slot,
 *  avoiding repeating the same question when a slot appears twice. */
export function pickQuestionsForLevel(level: number): number[] {
  const safeLevel = Math.max(1, Math.min(10, level));
  const slotConfig = LEVEL_SLOT_CONFIG[safeLevel];

  // Build per-slot eligible question indices
  const bySlot = new Map<number, number[]>();
  questionBank.forEach((q, i) => {
    if (q.minLevel <= safeLevel) {
      const arr = bySlot.get(q.slot) ?? [];
      arr.push(i);
      bySlot.set(q.slot, arr);
    }
  });

  const result: number[] = [];
  const usedBySlot = new Map<number, Set<number>>();

  for (const slot of slotConfig) {
    const pool = bySlot.get(slot) ?? [];
    if (pool.length === 0) continue;

    const used = usedBySlot.get(slot) ?? new Set<number>();
    const available = pool.filter((i) => !used.has(i));
    const pick = available.length > 0
      ? available[Math.floor(Math.random() * available.length)]
      : pool[Math.floor(Math.random() * pool.length)];

    used.add(pick);
    usedBySlot.set(slot, used);
    result.push(pick);
  }

  // Safety: pad to 6 if somehow fewer (shouldn't happen with valid configs)
  while (result.length < 6 && result.length > 0) {
    result.push(result[Math.floor(Math.random() * result.length)]);
  }
  return result;
}

/** Kept for backward compatibility — defaults to level 5 behaviour. */
export function pickSlots(): number[] {
  return pickQuestionsForLevel(5);
}
