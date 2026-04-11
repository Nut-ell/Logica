export type Lang = 'en' | 'ja';

export interface LangStrings {
  nav: {
    home: string;
    quiz: string;
    visualLab: string;
    review: string;
    settings: string;
  };
  home: {
    badge: string;
    heroTitle1: string;
    heroTitle2: string;
    heroSubtitle: string;
    startQuiz: string;
    exploreVisualLab: string;
    stats: {
      levelPrefix: string;
      levelCardHint: string;
      questions: string;
      visuals: string;
      topicAreas: string;
    };
    topicsHeading: string;
    topicsSubtitle: string;
    topics: Array<{ title: string; description: string; tag: string }>;
  };
  quiz: {
    ui: {
      back: string;
      next: string;
      seeResults: string;
      tryAgain: string;
      correct: string;
      incorrect: string;
      score: string;
      finishTitle: string;
      finishHigh: string;
      finishMid: string;
      finishLow: string;
    };
    panel: {
      badgeActive: string;
      badgeDone: string;
      instructionActive: string;
      instructionDone: string;
      hypothesisSet: string;
      tapToHypothesis: string;
      verdictCorrect: string;
      verdictWrongPre: string;
      verdictWrongPost: string;
      verdictNeutralPre: string;
      verdictNeutralPost: string;
      setDiagram: string;
      allCatsMammals: string;
      oneCatNotMammal: string;
      catLegend: string;
      counterLegend: string;
    };
  };
  visualLab: {
    title: string;
    subtitle: string;
    keyInsight: string;
    vacuousTitle: string;
    notNote: string;
    evaluator: {
      true: string;
      false: string;
    };
    conditional: {
      onlyFailing: string;
      pTrue: string;
      qFalse: string;
      result: string;
    };
    topics: Array<{
      label: string;
      title: string;
      intro: string;
      conceptNoteTitle?: string;
      conceptNote?: string;
    }>;
    condForms: {
      equivQuestion: string;
      formLabel: string;
      original: string;
      converse: string;
      inverse: string;
      contrapositive: string;
      yes: string;
      no: string;
    };
    inferenceRules: {
      valid: string;
      invalid: string;
      fallacy: string;
      premises: string;
      conclusion: string;
      mpFull: string;
      mtFull: string;
      acFull: string;
      daFull: string;
    };
    quantifiers: {
      universalName: string;
      existentialName: string;
      universalRead: string;
      existentialRead: string;
      universalExample: string;
      existentialExample: string;
    };
    negQuantifiers: {
      rule1: string;
      rule1Natural: string;
      rule2: string;
      rule2Natural: string;
    };
  };
  review: {
    title: string;
    subtitle: string;
    noMistakesTitle: string;
    noMistakesBody: string;
    weakAreasTitle: string;
    historyTitle: string;
    yourAnswer: string;
    correctAnswer: string;
    clearAll: string;
    practiceFor: string;
    closePractice: string;
    mistakesCount: string;
    topicsCount: string;
    practiceBtn: string;
    diffEasy: string;
    diffMedium: string;
    diffHard: string;
    practiceCorrect: string;
    practiceIncorrect: string;
    practiceNext: string;
    practiceStreakLabel: string;
    practiceDone: string;
    summaryTitle: string;
  };
  settings: {
    title: string;
    subtitle: string;
    levelHeading: string;
    levelSubtitle: string;
    levelLabel: string;
    levelCurrent: string;
    levelSet: string;
    levelConcepts: string;
  };
}

export const translations: Record<Lang, LangStrings> = {
  en: {
    nav: {
      home: 'Home',
      quiz: 'Quiz Mode',
      visualLab: 'Visual Lab',
      review: 'Review',
      settings: 'Settings',
    },
    home: {
      badge: 'Logic · Reasoning · Clarity',
      heroTitle1: 'Think sharper.',
      heroTitle2: 'Reason better.',
      heroSubtitle:
        'Logica is a focused learning environment for propositional and predicate logic. Work through structured quizzes, explore interactive visuals, and build lasting intuition.',
      startQuiz: 'Start Quiz',
      exploreVisualLab: 'Explore Visual Lab',
      stats: {
        levelPrefix: 'Level',
        levelCardHint: 'Change level',
        questions: 'Questions in Bank',
        visuals: 'Visual Lab Topics',
        topicAreas: 'Topic Areas',
      },
      topicsHeading: "What you'll learn",
      topicsSubtitle: 'Six topic areas across 10 skill levels, from truth values to advanced argument reasoning.',
      topics: [
        {
          title: 'Propositions & Truth Values',
          description: 'Understand statements that are either true or false, and how truth tables work.',
          tag: 'Foundations',
        },
        {
          title: 'Logical Connectives',
          description: 'Master AND, OR, NOT, and their roles in combining logical statements.',
          tag: 'Core Concepts',
        },
        {
          title: 'Conditionals & Biconditionals',
          description: 'Master "if–then" reasoning. Learn the Contrapositive, Converse, and Inverse of a conditional and why only the contrapositive is equivalent.',
          tag: 'Intermediate',
        },
        {
          title: 'Arguments & Validity',
          description: 'Apply Modus Ponens and Modus Tollens. Distinguish valid argument forms from the fallacies of affirming the consequent and denying the antecedent.',
          tag: 'Reasoning',
        },
        {
          title: 'Syllogisms',
          description: 'Work through classical deductive reasoning with structured argument forms.',
          tag: 'Classic Logic',
        },
        {
          title: 'Predicate Logic',
          description: 'Use universal (∀) and existential (∃) quantifiers. Master how to negate quantified statements: ¬(∀x P(x)) ≡ ∃x ¬P(x) and ¬(∃x P(x)) ≡ ∀x ¬P(x).',
          tag: 'Advanced',
        },
      ],
    },
    quiz: {
      ui: {
        back: 'Back',
        next: 'Next question',
        seeResults: 'See results',
        tryAgain: 'Try again',
        correct: 'Correct',
        incorrect: 'Incorrect',
        score: 'Score:',
        finishTitle: 'Quiz Complete',
        finishHigh: 'Excellent work — you have a solid grasp of the material.',
        finishMid: 'Good effort. A bit more practice will sharpen your reasoning.',
        finishLow: 'Keep going — every mistake is a step toward mastery.',
      },
      panel: {
        badgeActive: 'Reason first',
        badgeDone: 'Result',
        instructionActive: 'Fill in the missing cell, then choose your answer.',
        instructionDone: 'See how your reasoning compares.',
        hypothesisSet: 'Hypothesis set — now choose your answer.',
        tapToHypothesis: 'Tap T or F to form a hypothesis.',
        verdictCorrect: 'Your reasoning was correct.',
        verdictWrongPre: 'The answer is',
        verdictWrongPost: '.',
        verdictNeutralPre: 'The answer in the table is',
        verdictNeutralPost: '.',
        setDiagram: 'Set diagram',
        allCatsMammals: 'All cats are mammals',
        oneCatNotMammal: 'One cat is not a mammal',
        catLegend: '= a cat',
        counterLegend: '= counterexample',
      },
    },
    visualLab: {
      title: 'Visual Lab',
      subtitle: 'Explore logic connectives through truth tables, diagrams, and live evaluation.',
      keyInsight: 'Key insight:',
      vacuousTitle: 'Vacuous truth:',
      notNote: 'The shaded region represents ¬P — everything outside P.',
      evaluator: { true: 'True', false: 'False' },
      conditional: {
        onlyFailing: 'Only failing case',
        pTrue: 'P = True',
        qFalse: 'Q = False',
        result: '✗ False',
      },
      topics: [
        {
          label: 'AND (∧)',
          title: 'Conjunction — P ∧ Q',
          intro: 'The conjunction of two propositions is true only when both are true simultaneously. Think of it as a locked gate that requires two keys.',
          conceptNoteTitle: 'Key insight:',
          conceptNote: 'A single false input makes the whole conjunction false. This makes AND a very strict connective — both conditions must hold.',
        },
        {
          label: 'OR (∨)',
          title: 'Disjunction — P ∨ Q',
          intro: 'The disjunction is true when at least one proposition is true. It only fails when both inputs are false.',
          conceptNoteTitle: 'Key insight:',
          conceptNote: 'Logical OR is inclusive — it is true even when both P and Q are true. This differs from everyday "or" which is sometimes exclusive.',
        },
        {
          label: 'NOT (¬)',
          title: 'Negation — ¬P',
          intro: 'Negation simply flips the truth value of a proposition. If P is true, ¬P is false, and vice versa.',
          conceptNoteTitle: 'Key insight:',
          conceptNote: 'Negating a complex statement requires care. The negation of "All A are B" is not "All A are not B" — it is "Some A are not B."',
        },
        {
          label: 'IF → THEN',
          title: 'Conditional — P → Q',
          intro: 'Read as "if P then Q." The conditional is false only when the hypothesis (P) is true but the conclusion (Q) is false — a broken promise.',
          conceptNoteTitle: 'Vacuous truth:',
          conceptNote: 'When P is false, P → Q is automatically true. A conditional with a false premise makes no broken promise — so it counts as true.',
        },
        {
          label: 'IF AND ONLY IF (↔)',
          title: 'Biconditional — P ↔ Q',
          intro: 'True when P and Q have the same truth value — both true or both false. It captures "exactly when."',
          conceptNoteTitle: 'Key insight:',
          conceptNote: 'P ↔ Q is equivalent to (P → Q) ∧ (Q → P). Both directions of implication must hold. Think of it as mutual dependency.',
        },
        {
          label: 'Live Evaluator',
          title: 'Interactive Evaluator',
          intro: 'Toggle P and Q to instantly see how every connective responds. Build intuition by exploring all four combinations.',
        },
        {
          label: 'Conditional Forms',
          title: 'Converse, Inverse & Contrapositive',
          intro: 'Every conditional P → Q has three related forms. Their truth values differ — and only the contrapositive is logically equivalent to the original.',
          conceptNoteTitle: 'Key insight:',
          conceptNote: 'The contrapositive (¬Q → ¬P) always matches P → Q. The converse (Q → P) and inverse (¬P → ¬Q) are equivalent to each other — but not to the original. Confusing these is one of the most common reasoning errors.',
        },
        {
          label: 'Inference Rules',
          title: 'Modus Ponens & Modus Tollens',
          intro: 'These are the two fundamental valid argument forms built from the conditional. Every careful reasoner should know them by name — and recognise their invalid look-alikes.',
          conceptNoteTitle: 'Key insight:',
          conceptNote: 'Affirming the consequent (P→Q, Q ∴ P) and denying the antecedent (P→Q, ¬P ∴ ¬Q) look similar to valid rules but are deductively invalid. A conclusion may happen to be true, yet the reasoning itself is flawed.',
        },
        {
          label: 'Quantifiers (∀ ∃)',
          title: 'Universal & Existential Quantifiers',
          intro: 'Quantifiers extend logic from single propositions to statements about entire collections. ∀ (for all) asserts something holds universally; ∃ (there exists) asserts at least one instance satisfies the predicate.',
          conceptNoteTitle: 'Key insight:',
          conceptNote: 'To disprove a universal claim, you need just one counterexample. To disprove an existential claim, you must rule out every possible case. This asymmetry drives much of mathematical reasoning.',
        },
        {
          label: 'Negating ∀ and ∃',
          title: 'Negation of Quantified Statements',
          intro: 'Negating a quantified statement flips the quantifier and negates the predicate. These rules follow directly from the meaning of ∀ and ∃ and are essential for constructing counterexamples.',
          conceptNoteTitle: 'Key insight:',
          conceptNote: 'These rules reflect real reasoning. If it is false that all cats are black, then at least one cat is not black. If no bird flies, then every bird does not fly. The quantifier and the predicate both change.',
        },
        {
          label: '8-Row Proof Trainer',
          title: '8-Row Truth-Table Proof Practice',
          intro: 'Practice full exam-style truth tables with three variables. Add premise, target, and proof columns, fill every row yourself, and check whether the entire table is correct.',
          conceptNoteTitle: 'Exam focus:',
          conceptNote: 'This trainer is designed for repeated 8-row proof work. Complete the base A/B/C rows first, then build the derived columns carefully and verify the whole structure at once.',
        },
      ],
      condForms: {
        equivQuestion: 'Equivalent to P → Q?',
        formLabel: 'Form',
        original: 'Original',
        converse: 'Converse',
        inverse: 'Inverse',
        contrapositive: 'Contrapositive',
        yes: '✓ Yes',
        no: '✗ No',
      },
      inferenceRules: {
        valid: 'Valid',
        invalid: 'Invalid',
        fallacy: 'Fallacy',
        premises: 'Premises',
        conclusion: 'Conclusion',
        mpFull: 'Modus Ponens',
        mtFull: 'Modus Tollens',
        acFull: 'Affirming the Consequent',
        daFull: 'Denying the Antecedent',
      },
      quantifiers: {
        universalName: 'Universal Quantifier',
        existentialName: 'Existential Quantifier',
        universalRead: '"For all x, P(x) holds."',
        existentialRead: '"There exists an x such that P(x) holds."',
        universalExample: 'All mammals breathe air.',
        existentialExample: 'Some birds cannot fly.',
      },
      negQuantifiers: {
        rule1: 'Not everyone satisfies P — so at least one fails.',
        rule1Natural: '"Not all birds fly" = "Some bird does not fly."',
        rule2: 'No one satisfies P — so everyone fails.',
        rule2Natural: '"No bird flies" = "Every bird does not fly."',
      },
    },
    review: {
      title: 'Review',
      subtitle: 'Track your weak areas and practice what you missed.',
      noMistakesTitle: 'No mistakes yet',
      noMistakesBody: 'Complete a quiz and any incorrect answers will appear here for review.',
      weakAreasTitle: 'Weak areas',
      historyTitle: 'Recent mistakes',
      yourAnswer: 'Your answer',
      correctAnswer: 'Correct answer',
      clearAll: 'Clear all',
      practiceFor: 'Practice',
      closePractice: 'Close',
      mistakesCount: 'mistakes recorded',
      topicsCount: 'topics with errors',
      practiceBtn: 'Practice',
      diffEasy: 'Easy',
      diffMedium: 'Medium',
      diffHard: 'Hard',
      practiceCorrect: 'Correct!',
      practiceIncorrect: 'Incorrect',
      practiceNext: 'Next',
      practiceStreakLabel: 'Streak',
      practiceDone: 'Practice complete',
      summaryTitle: 'Summary',
    },
    settings: {
      title: 'Settings',
      subtitle: 'Customize your learning experience.',
      levelHeading: 'Skill Level',
      levelSubtitle: 'Choose your level. The quiz will focus on topics up to your selection. Start at 1 and work your way up.',
      levelLabel: 'Level',
      levelCurrent: 'Current level',
      levelSet: 'Set this level',
      levelConcepts: 'Covers',
    },
  },

  ja: {
    nav: {
      home: 'ホーム',
      quiz: 'クイズ',
      visualLab: 'ビジュアルラボ',
      review: 'レビュー',
      settings: '設定',
    },
    home: {
      badge: '論理 · 推論 · 明晰',
      heroTitle1: '思考を鋭く。',
      heroTitle2: '推論を深く。',
      heroSubtitle:
        'Logicaは命題論理と述語論理のための学習環境です。構造化されたクイズに挑戦し、インタラクティブなビジュアルで概念を探索し、確かな直感を養いましょう。',
      startQuiz: 'クイズを始める',
      exploreVisualLab: 'ビジュアルラボを見る',
      stats: {
        levelPrefix: 'レベル',
        levelCardHint: 'レベルを変更',
        questions: '問題数',
        visuals: 'ビジュアルトピック',
        topicAreas: 'トピック数',
      },
      topicsHeading: '学習内容',
      topicsSubtitle: '10のスキルレベルにわたる6つのトピック分野。真理値から慶応スタイルの試験推論まで。',
      topics: [
        {
          title: '命題と真理値',
          description: '真または偽の値を持つ文（命題）と、真理値表の仕組みを学びます。',
          tag: '基礎',
        },
        {
          title: '論理結合子',
          description: 'AND・OR・NOTの働きと、命題を組み合わせる方法を理解します。',
          tag: '核心概念',
        },
        {
          title: '条件文と双条件文',
          description: '「ならば」による推論をマスターします。対偶・逆・裏を学び、対偶だけが元の命題と同値である理由を理解します。',
          tag: '中級',
        },
        {
          title: '論証と妥当性',
          description: 'モーダス・ポーネンスとモーダス・トレンスを適用します。妥当な論証形式と後件肯定・前件否定の誤謬を見分けます。',
          tag: '推論',
        },
        {
          title: '三段論法',
          description: '古典的な演繹推論の形式を、構造化された論証で練習します。',
          tag: '古典論理',
        },
        {
          title: '述語論理',
          description: '全称量化子（∀）と存在量化子（∃）を使います。¬(∀x P(x)) ≡ ∃x ¬P(x) および ¬(∃x P(x)) ≡ ∀x ¬P(x) の量化命題の否定をマスターします。',
          tag: '上級',
        },
      ],
    },
    quiz: {
      ui: {
        back: '前の問題へ',
        next: '次の問題',
        seeResults: '結果を見る',
        tryAgain: 'もう一度',
        correct: '正解',
        incorrect: '不正解',
        score: 'スコア：',
        finishTitle: 'クイズ終了',
        finishHigh: '素晴らしい成績です — 内容をしっかり理解しています。',
        finishMid: 'よく頑張りました。もう少し練習すると推論力が向上します。',
        finishLow: '続けましょう — 間違いはすべて上達への一歩です。',
      },
      panel: {
        badgeActive: '考えてみよう',
        badgeDone: '結果',
        instructionActive: '空欄を埋めてから、答えを選んでください。',
        instructionDone: 'あなたの推論と比較してみましょう。',
        hypothesisSet: '仮説が設定されました — 答えを選んでください。',
        tapToHypothesis: 'TまたはFをタップして仮説を立てましょう。',
        verdictCorrect: '推論は正しいです。',
        verdictWrongPre: '答えは',
        verdictWrongPost: 'です。',
        verdictNeutralPre: '表の答えは',
        verdictNeutralPost: 'です。',
        setDiagram: '集合図',
        allCatsMammals: 'すべての猫は哺乳類',
        oneCatNotMammal: '哺乳類でない猫が存在する',
        catLegend: '= 猫',
        counterLegend: '= 反例',
      },
    },
    visualLab: {
      title: 'ビジュアルラボ',
      subtitle: '真理値表・図解・ライブ評価で論理結合子を探索しましょう。',
      keyInsight: 'ポイント：',
      vacuousTitle: '空虚な真：',
      notNote: '網掛け領域は¬P — つまりPの外側のすべてを表します。',
      evaluator: { true: 'True', false: 'False' },
      conditional: {
        onlyFailing: '唯一の失敗ケース',
        pTrue: 'P = True',
        qFalse: 'Q = False',
        result: '✗ False',
      },
      topics: [
        {
          label: 'AND (∧)',
          title: '連言 — P ∧ Q',
          intro: '二つの命題の連言は、両方が同時にTrueのときだけTrueになります。両方の鍵が必要な錠前のようなものです。',
          conceptNoteTitle: 'ポイント：',
          conceptNote: '一方の入力がFalseになると、連言全体がFalseになります。これがANDを非常に厳密な結合子にしています — 両方の条件が成立しなければなりません。',
        },
        {
          label: 'OR (∨)',
          title: '選言 — P ∨ Q',
          intro: '選言は、少なくとも一方の命題がTrueのときにTrueになります。両方がFalseのときだけ失敗します。',
          conceptNoteTitle: 'ポイント：',
          conceptNote: '論理ORは包含的です — PとQの両方がTrueでもTrueになります。これは排他的に使われることもある日常語の「または」とは異なります。',
        },
        {
          label: 'NOT (¬)',
          title: '否定 — ¬P',
          intro: '否定は命題の真理値を単純に反転させます。PがTrueなら¬PはFalse、その逆も同様です。',
          conceptNoteTitle: 'ポイント：',
          conceptNote: '複雑な命題の否定には注意が必要です。「すべてのAはBである」の否定は「すべてのAはBでない」ではなく、「BでないAが存在する」です。',
        },
        {
          label: 'IF → THEN',
          title: '条件文 — P → Q',
          intro: '「PならばQ」と読みます。前件（P）がTrueなのに帰結（Q）がFalseのときだけ条件文はFalseになります — 約束違反です。',
          conceptNoteTitle: '空虚な真：',
          conceptNote: 'PがFalseのとき、P → Qは自動的にTrueになります。前提が偽の条件文は約束違反を起こさないため、Trueとみなされます。',
        },
        {
          label: 'IF AND ONLY IF (↔)',
          title: '双条件文 — P ↔ Q',
          intro: 'PとQが同じ真理値を持つとき — 両方TrueまたはFalse — にTrueになります。「ちょうどそのとき」を表します。',
          conceptNoteTitle: 'ポイント：',
          conceptNote: 'P ↔ Q は (P → Q) ∧ (Q → P) と同値です。含意の両方向が成立しなければなりません。相互依存関係として考えましょう。',
        },
        {
          label: 'ライブ評価器',
          title: 'インタラクティブ評価器',
          intro: 'PとQを切り替えて、すべての結合子がどう反応するかを即座に確認できます。四つの組み合わせを探索して直感を養いましょう。',
        },
        {
          label: '条件文の形式',
          title: '逆・裏・対偶',
          intro: 'P → Q には三つの関連形式があります。真理値はそれぞれ異なり — 対偶だけが元の命題と論理的に同値です。',
          conceptNoteTitle: 'ポイント：',
          conceptNote: '対偶（¬Q → ¬P）は常にP → Qと同じ真理値を持ちます。逆（Q → P）と裏（¬P → ¬Q）はお互いに同値ですが、元の命題とは同値ではありません。この混同は最もよくある推論エラーの一つです。',
        },
        {
          label: '推論規則',
          title: 'モーダス・ポーネンスとモーダス・トレンス',
          intro: 'これらは条件文から構築される二つの基本的な妥当な論証形式です。論理的推論者はその名前を知り、無効な類似形式を見分けられる必要があります。',
          conceptNoteTitle: 'ポイント：',
          conceptNote: '後件肯定（P→Q, Q ∴ P）と前件否定（P→Q, ¬P ∴ ¬Q）は妥当な規則と似ていますが演繹的に無効です。結論がたまたま真であっても、推論自体が誤っています。',
        },
        {
          label: '量化子（∀ ∃）',
          title: '全称量化子と存在量化子',
          intro: '量化子は論理を個別の命題から集合についての命題へと拡張します。∀（すべての）は普遍的に成立することを主張し、∃（存在する）は少なくとも一つの事例があることを主張します。',
          conceptNoteTitle: 'ポイント：',
          conceptNote: '全称命題を反証するには、反例が一つあれば十分です。存在命題を反証するには、すべての可能な場合を否定しなければなりません。この非対称性が数学的推論の多くを支えています。',
        },
        {
          label: '∀と∃の否定',
          title: '量化命題の否定',
          intro: '量化命題を否定すると、量化子が反転し述語が否定されます。これらの規則は∀と∃の意味から直接導かれ、反例を構成するために不可欠です。',
          conceptNoteTitle: 'ポイント：',
          conceptNote: 'これは単なる記号操作ではなく、実際の推論を反映しています。「すべての猫が黒いわけではない」ならば「黒くない猫が少なくとも一匹いる」ことになります。量化子と述語が両方変わります。',
        },
        {
          label: '8行証明トレーナー',
          title: '8行真理値表の証明演習',
          intro: '三つの変項を使った試験型の真理値表を練習します。前提列・結論列・証明列を追加し、全行を自分で埋めてから表全体を検証しましょう。',
          conceptNoteTitle: '試験対策：',
          conceptNote: 'このトレーナーは8行の証明練習を繰り返すためのものです。まず A/B/C の基礎行を完成させ、そのうえで派生列を丁寧に構成し、最後に表全体をまとめて確かめてください。',
        },
      ],
      condForms: {
        equivQuestion: 'P → Q と同値？',
        formLabel: '形式',
        original: '元の命題',
        converse: '逆',
        inverse: '裏',
        contrapositive: '対偶',
        yes: '✓ はい',
        no: '✗ いいえ',
      },
      inferenceRules: {
        valid: '妥当',
        invalid: '無効',
        fallacy: '誤謬',
        premises: '前提',
        conclusion: '結論',
        mpFull: 'モーダス・ポーネンス',
        mtFull: 'モーダス・トレンス',
        acFull: '後件肯定',
        daFull: '前件否定',
      },
      quantifiers: {
        universalName: '全称量化子',
        existentialName: '存在量化子',
        universalRead: '「すべてのxについて、P(x)が成立する。」',
        existentialRead: '「P(x)が成立するxが少なくとも一つ存在する。」',
        universalExample: 'すべての哺乳類は空気を呼吸する。',
        existentialExample: '飛べない鳥が存在する。',
      },
      negQuantifiers: {
        rule1: '全員がPを満たすわけではない — 少なくとも一つは失敗する。',
        rule1Natural: '「すべての鳥が飛ぶわけではない」＝「飛ばない鳥が存在する。」',
        rule2: '誰もPを満たさない — すべてが失敗する。',
        rule2Natural: '「飛ぶ鳥は一羽もいない」＝「すべての鳥は飛ばない。」',
      },
    },
    review: {
      title: 'レビュー',
      subtitle: '苦手分野を確認し、間違えた問題を練習しましょう。',
      noMistakesTitle: 'まだ間違いはありません',
      noMistakesBody: 'クイズを完了すると、間違えた問題がここに表示されます。',
      weakAreasTitle: '苦手分野',
      historyTitle: '最近の間違い',
      yourAnswer: 'あなたの回答',
      correctAnswer: '正解',
      clearAll: 'すべて消去',
      practiceFor: '練習する',
      closePractice: '閉じる',
      mistakesCount: '件の間違い',
      topicsCount: '個のトピックでエラー',
      practiceBtn: '練習',
      diffEasy: '易しい',
      diffMedium: '普通',
      diffHard: '難しい',
      practiceCorrect: '正解！',
      practiceIncorrect: '不正解',
      practiceNext: '次へ',
      practiceStreakLabel: '連続正解',
      practiceDone: '練習完了',
      summaryTitle: 'サマリー',
    },
    settings: {
      title: '設定',
      subtitle: '学習体験をカスタマイズしましょう。',
      levelHeading: 'スキルレベル',
      levelSubtitle: 'レベルを選んでください。クイズは選択したレベルまでのトピックに集中します。レベル1から始めて少しずつ上げましょう。',
      levelLabel: 'レベル',
      levelCurrent: '現在のレベル',
      levelSet: 'このレベルに設定',
      levelConcepts: '対象範囲',
    },
  },
};
