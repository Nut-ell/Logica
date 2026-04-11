import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import type { Lang } from '../i18n/translations';
import { recordMistake } from '../store/mistakeStore';
import useCompactLayout from '../hooks/useCompactLayout';

type BoolVal = 0 | 1;
type CondFormKey = 'original' | 'converse' | 'inverse' | 'contrapositive';
type TrainerCellValue = BoolVal | null;
type TrainerBaseColumn = 'A' | 'B' | 'C';
type TrainerFormulaKey =
  | 'notA'
  | 'notB'
  | 'notC'
  | 'andAB'
  | 'andAC'
  | 'andBC'
  | 'orAB'
  | 'orAC'
  | 'orBC'
  | 'impAB'
  | 'impAC'
  | 'impBC'
  | 'bicondAB'
  | 'bicondAC'
  | 'bicondBC'
  | 'proofPremise'
  | 'proofTarget'
  | 'proofTrans';

interface TrainerRow {
  A: BoolVal;
  B: BoolVal;
  C: BoolVal;
}

interface TrainerFormulaDef {
  key: TrainerFormulaKey;
  label: string;
  tableLabel?: string;
  inputs: TrainerBaseColumn[];
  group: 'negation' | 'conjunction' | 'disjunction' | 'implication' | 'biconditional' | 'exam';
  evaluate: (row: TrainerRow) => BoolVal;
}

const trainerRows: TrainerRow[] = [
  { A: 1, B: 1, C: 1 },
  { A: 1, B: 1, C: 0 },
  { A: 1, B: 0, C: 1 },
  { A: 1, B: 0, C: 0 },
  { A: 0, B: 1, C: 1 },
  { A: 0, B: 1, C: 0 },
  { A: 0, B: 0, C: 1 },
  { A: 0, B: 0, C: 0 },
];

const TRAINER_MAX_COLUMNS = 4;
const TRAINER_PRESET: TrainerFormulaKey[] = ['impAB', 'impBC', 'proofTarget', 'proofTrans'];
const createBlankTrainerColumn = (): TrainerCellValue[] => Array.from({ length: trainerRows.length }, () => null);

interface TruthTableProps {
  headers: string[];
  rows: (BoolVal | string)[][];
  highlightCol?: number;
  matchCols?: number[];
}

const TruthTable: React.FC<TruthTableProps> = ({ headers, rows, highlightCol, matchCols }) => (
  <div className="truth-table-wrapper">
    <table className="truth-table">
      <thead>
        <tr>
          {headers.map((h, i) => (
            <th
              key={i}
              className={[
                i === highlightCol ? 'col-highlight' : '',
                matchCols?.includes(i) ? 'col-match' : '',
              ].filter(Boolean).join(' ')}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr key={ri}>
            {row.map((cell, ci) => (
              <td
                key={ci}
                className={[
                  ci === highlightCol ? 'col-highlight' : '',
                  matchCols?.includes(ci) ? 'col-match' : '',
                  cell === 1 ? 'cell-true' : cell === 0 ? 'cell-false' : '',
                ].filter(Boolean).join(' ')}
              >
                {cell === 1 ? 'T' : cell === 0 ? 'F' : cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

interface VennProps {
  mode: 'and' | 'or' | 'not';
  notNote: string;
}

const VennDiagram: React.FC<VennProps> = ({ mode, notNote }) => {
  const shadeLeft = mode === 'not' || mode === 'or';
  const shadeRight = mode === 'or';
  const shadeCenter = mode === 'and' || mode === 'or';

  return (
    <div className="venn-wrapper">
      <svg viewBox="0 0 220 130" className="venn-svg">
        <circle cx="80" cy="65" r="50" className={`venn-circle ${shadeLeft && !shadeCenter ? 'venn-shaded' : ''}`} />
        <circle cx="140" cy="65" r="50" className={`venn-circle ${shadeRight && !shadeCenter ? 'venn-shaded' : ''}`} />
        {shadeCenter && (
          <path
            d="M110,18 A50,50 0 0,1 110,112 A50,50 0 0,1 110,18"
            className="venn-intersection"
          />
        )}
        <text x="55" y="68" className="venn-label">P</text>
        <text x="155" y="68" className="venn-label">Q</text>
        <text x="105" y="68" className="venn-label-center">
          {mode === 'and' ? '∧' : mode === 'or' ? '∨' : ''}
        </text>
      </svg>

      {mode === 'not' && <div className="venn-not-note">{notNote}</div>}
    </div>
  );
};

const boolLabel = (value: BoolVal, trueLabel: string, falseLabel: string) => (
  value === 1 ? trueLabel : falseLabel
);

const boolValueClass = (value: BoolVal) => (
  value === 1 ? 'logic-result-pill--true' : 'logic-result-pill--false'
);

const evalConditional = (p: BoolVal, q: BoolVal): BoolVal => (p === 0 || q === 1 ? 1 : 0);
const evalBiconditional = (p: BoolVal, q: BoolVal): BoolVal => (p === q ? 1 : 0);

const trainerFormulaDefs: TrainerFormulaDef[] = [
  { key: 'notA', label: '¬A', inputs: ['A'], group: 'negation', evaluate: ({ A }) => (A === 1 ? 0 : 1) },
  { key: 'notB', label: '¬B', inputs: ['B'], group: 'negation', evaluate: ({ B }) => (B === 1 ? 0 : 1) },
  { key: 'notC', label: '¬C', inputs: ['C'], group: 'negation', evaluate: ({ C }) => (C === 1 ? 0 : 1) },
  { key: 'andAB', label: 'A ∧ B', tableLabel: 'A∧B', inputs: ['A', 'B'], group: 'conjunction', evaluate: ({ A, B }) => (A === 1 && B === 1 ? 1 : 0) },
  { key: 'andAC', label: 'A ∧ C', tableLabel: 'A∧C', inputs: ['A', 'C'], group: 'conjunction', evaluate: ({ A, C }) => (A === 1 && C === 1 ? 1 : 0) },
  { key: 'andBC', label: 'B ∧ C', tableLabel: 'B∧C', inputs: ['B', 'C'], group: 'conjunction', evaluate: ({ B, C }) => (B === 1 && C === 1 ? 1 : 0) },
  { key: 'orAB', label: 'A ∨ B', tableLabel: 'A∨B', inputs: ['A', 'B'], group: 'disjunction', evaluate: ({ A, B }) => (A === 1 || B === 1 ? 1 : 0) },
  { key: 'orAC', label: 'A ∨ C', tableLabel: 'A∨C', inputs: ['A', 'C'], group: 'disjunction', evaluate: ({ A, C }) => (A === 1 || C === 1 ? 1 : 0) },
  { key: 'orBC', label: 'B ∨ C', tableLabel: 'B∨C', inputs: ['B', 'C'], group: 'disjunction', evaluate: ({ B, C }) => (B === 1 || C === 1 ? 1 : 0) },
  { key: 'impAB', label: 'A → B', tableLabel: 'A→B', inputs: ['A', 'B'], group: 'implication', evaluate: ({ A, B }) => evalConditional(A, B) },
  { key: 'impAC', label: 'A → C', tableLabel: 'A→C', inputs: ['A', 'C'], group: 'implication', evaluate: ({ A, C }) => evalConditional(A, C) },
  { key: 'impBC', label: 'B → C', tableLabel: 'B→C', inputs: ['B', 'C'], group: 'implication', evaluate: ({ B, C }) => evalConditional(B, C) },
  { key: 'bicondAB', label: 'A ↔ B', tableLabel: 'A↔B', inputs: ['A', 'B'], group: 'biconditional', evaluate: ({ A, B }) => evalBiconditional(A, B) },
  { key: 'bicondAC', label: 'A ↔ C', tableLabel: 'A↔C', inputs: ['A', 'C'], group: 'biconditional', evaluate: ({ A, C }) => evalBiconditional(A, C) },
  { key: 'bicondBC', label: 'B ↔ C', tableLabel: 'B↔C', inputs: ['B', 'C'], group: 'biconditional', evaluate: ({ B, C }) => evalBiconditional(B, C) },
  {
    key: 'proofPremise',
    label: '(A→B) ∧ (B→C)',
    tableLabel: '(A→B)∧(B→C)',
    inputs: ['A', 'B', 'C'],
    group: 'exam',
    evaluate: ({ A, B, C }) => (evalConditional(A, B) === 1 && evalConditional(B, C) === 1 ? 1 : 0),
  },
  {
    key: 'proofTarget',
    label: 'A → C',
    tableLabel: 'A→C',
    inputs: ['A', 'C'],
    group: 'exam',
    evaluate: ({ A, C }) => evalConditional(A, C),
  },
  {
    key: 'proofTrans',
    label: 'Proof: ((A→B)∧(B→C)) → (A→C)',
    tableLabel: '[(A→B)∧(B→C)]→(A→C)',
    inputs: ['A', 'B', 'C'],
    group: 'exam',
    evaluate: ({ A, B, C }) => {
      const premises = evalConditional(A, B) === 1 && evalConditional(B, C) === 1;
      const target = evalConditional(A, C) === 1;
      return evalConditional(premises ? 1 : 0, target ? 1 : 0);
    },
  },
];

const trainerFormulaMap = new Map(trainerFormulaDefs.map((def) => [def.key, def] as const));

const cycleTrainerValue = (value: TrainerCellValue): BoolVal => {
  if (value === null) return 1;
  return value === 1 ? 0 : 1;
};

const trainerCopy = (lang: Lang) => {
  const isJa = lang === 'ja';
  return {
    overview: isJa
      ? 'A・B・C の8行表を自分で完成させ、さらに派生列まで含めて全体を検証します。試験対策として、前提列・結論列・証明列をまとめて練習できます。'
      : 'Complete the full 8-row A/B/C table yourself, then build and verify the derived columns as well. This is designed for exam-style proof practice with premise, target, and proof columns.',
    controlsLabel: isJa ? '派生列を追加' : 'Add derived columns',
    presetLabel: isJa ? '推奨プリセット' : 'Recommended preset',
    presetAction: isJa ? '推移律の証明ドリルを読み込む' : 'Load transitivity proof drill',
    resetCells: isJa ? '入力をリセット' : 'Reset fills',
    clearColumns: isJa ? '派生列をクリア' : 'Clear derived columns',
    submit: isJa ? '真理値表をチェック' : 'Submit truth table',
    baseLabel: isJa ? '基礎列' : 'Base columns',
    derivedLabel: isJa ? '派生列' : 'Derived columns',
    maxColumns: isJa
      ? `読みやすさのため、同時に追加できる派生列は${TRAINER_MAX_COLUMNS}個までです。`
      : `To keep the full 8-row table readable, you can work with up to ${TRAINER_MAX_COLUMNS} derived columns at once.`,
    clickHint: isJa
      ? 'A・B・C を含むすべてのセルをクリックして T / F を切り替えてください。'
      : 'Click any fillable cell, including A / B / C, to toggle its T / F value.',
    noColumns: isJa
      ? '練習を始めるには派生列を少なくとも1つ追加してください。'
      : 'Add at least one derived column to begin checking the table.',
    progress: isJa ? '入力済みセル' : 'Filled cells',
    resultIdle: isJa ? '途中の状態でも提出できます。入力済みのうち採点可能なセルだけを確認します。' : 'You can submit partial work. The trainer will only grade cells that are currently checkable.',
    resultPerfect: isJa ? '全セル正解です。8行全体を正しく構成できています。' : 'Every cell is correct. You built the full 8-row table accurately.',
    resultWrong: isJa ? '採点可能なセルの中に誤りがあります。前提列・結論列・証明列を見直して再提出しましょう。' : 'Some of the gradable cells are incorrect. Recheck your premise, target, and proof columns, then submit again.',
    resultPartial: isJa ? '途中まで進んでいます。未入力セルと、前提不足でまだ採点できないセルがあります。' : 'You have partial progress. Some cells are still blank, and others are waiting for prerequisite values before they can be graded.',
    resultBlocked: isJa ? 'まず A / B / C の基礎列を埋めると、派生列も採点できるようになります。' : 'Fill the A / B / C base columns first so the dependent derived cells become gradable.',
    correctCells: isJa ? '正解セル' : 'Correct cells',
    wrongCells: isJa ? '誤りのセル' : 'Incorrect cells',
    unfilledCells: isJa ? '未入力セル' : 'Unfilled cells',
    notGradableCells: isJa ? '未採点セル' : 'Not gradable yet',
    removeColumn: isJa ? '列を削除' : 'Remove column',
    emptyCell: isJa ? 'タップ' : 'Tap',
    trainerTopic: isJa ? '8行証明トレーナー' : '8-Row Proof Trainer',
    mistakeQuestion: isJa ? '8行真理値表の全セルを完成させる' : 'Complete the full 8-row truth table',
    mistakeCorrect: isJa ? 'A/B/C と派生列の全セルを正しいT/Fで埋める' : 'Fill every A/B/C and derived cell with the correct T/F value',
    mistakeAnswer: (wrong: number, total: number) => isJa
      ? `${total}セル中${wrong}セルが不正解`
      : `${wrong} incorrect cells out of ${total}`,
    groups: {
      negation: isJa ? '否定' : 'Negation',
      conjunction: isJa ? '連言' : 'Conjunction',
      disjunction: isJa ? '選言' : 'Disjunction',
      implication: isJa ? '条件文' : 'Implication',
      biconditional: isJa ? '双条件文' : 'Biconditional',
      exam: isJa ? '試験用列' : 'Exam proof',
    },
  };
};

const connectiveDemoCopy = (lang: Lang) => {
  const isJa = lang === 'ja';
  return {
    tryIt: isJa ? '値を切り替えて結果を確認しましょう。' : 'Toggle the values and watch the meaning update instantly.',
    stateLabel: isJa ? '今のケース' : 'Current case',
    resultLabel: isJa ? '結果' : 'Result',
    whyLabel: isJa ? 'どうして？' : 'What this means',
    pLabel: 'P',
    qLabel: 'Q',
    notP: isJa ? '¬P' : 'NOT P',
    examples: {
      conditional: isJa
        ? { p: '雨が降っている', q: '地面がぬれている' }
        : { p: 'it is raining', q: 'the ground is wet' },
      biconditional: isJa
        ? { p: 'システムが作動中', q: '表示ランプが点灯している' }
        : { p: 'the system is armed', q: 'the indicator light is on' },
    },
  };
};

interface ConnectiveDemoProps {
  lang: Lang;
  kind: 'and' | 'or' | 'not' | 'conditional' | 'biconditional';
  trueLabel: string;
  falseLabel: string;
}

const ConnectiveDemo: React.FC<ConnectiveDemoProps> = ({ lang, kind, trueLabel, falseLabel }) => {
  const [p, setP] = useState<BoolVal>(1);
  const [q, setQ] = useState<BoolVal>(0);
  const copy = connectiveDemoCopy(lang);
  const isJa = lang === 'ja';

  const result = (() => {
    switch (kind) {
      case 'and': return (p === 1 && q === 1 ? 1 : 0);
      case 'or': return (p === 1 || q === 1 ? 1 : 0);
      case 'not': return (p === 1 ? 0 : 1);
      case 'conditional': return evalConditional(p, q);
      case 'biconditional': return evalBiconditional(p, q);
    }
  })();

  const explanation = (() => {
    if (kind === 'and') {
      return isJa
        ? (result === 1
            ? '連言は両方がTrueのときだけ成り立ちます。今はPもQもTrueなので全体もTrueです。'
            : '連言はとても厳密です。PかQのどちらか一方でもFalseになると全体がFalseになります。')
        : (result === 1
            ? 'AND is true only when both parts are true together. Right now both P and Q are true, so the whole statement is true.'
            : 'AND is strict. As soon as either P or Q becomes false, the whole conjunction becomes false.');
    }
    if (kind === 'or') {
      return isJa
        ? (result === 1
            ? '選言は少なくとも一方がTrueならTrueです。両方がFalseのときだけ失敗します。'
            : '今はPもQもFalseなので、選言を支えるTrueが一つもありません。')
        : (result === 1
            ? 'OR only needs one true side. It stays true as long as at least one of P or Q is true.'
            : 'Both sides are false here, so OR has no true input to keep it alive.');
    }
    if (kind === 'not') {
      return isJa
        ? `否定は値を反転させます。Pが${boolLabel(p, 'True', 'False')}なので、¬Pは${boolLabel(result, 'True', 'False')}になります。`
        : `Negation flips the value. Since P is ${boolLabel(p, 'true', 'false')}, NOT P becomes ${boolLabel(result, 'true', 'false')}.`;
    }
    if (kind === 'conditional') {
      return isJa
        ? (result === 0
            ? '条件文がFalseになるのは、前件PだけがTrueで、結論QがFalseのときです。これは「約束違反」のケースです。'
            : '条件文はほとんどの場合Trueです。PがFalseなら約束違反は起きず、QがTrueでも問題ありません。')
        : (result === 0
            ? 'A conditional fails only when P is true but Q is false. That is the single broken-promise case.'
            : 'Conditionals are true in every case except the broken-promise one. If P is false, nothing has been violated.');
    }

    return isJa
      ? (result === 1
          ? '双条件文はPとQが同じ値のときTrueです。両方Trueでも両方Falseでも成り立ちます。'
          : '双条件文はPとQがそろっていないのでFalseです。「ちょうどそのとき」が崩れています。')
      : (result === 1
          ? 'A biconditional is true when P and Q match. Both true works, and both false works too.'
          : 'The biconditional is false because P and Q do not match. “Exactly when” has broken down.');
  })();

  const formula = kind === 'and'
    ? 'P ∧ Q'
    : kind === 'or'
      ? 'P ∨ Q'
      : kind === 'not'
        ? '¬P'
        : kind === 'conditional'
          ? 'P → Q'
          : 'P ↔ Q';

  const exampleLine = kind === 'conditional'
    ? (isJa
        ? `例: 「${copy.examples.conditional.p}なら、${copy.examples.conditional.q}」`
        : `Example: “If ${copy.examples.conditional.p}, then ${copy.examples.conditional.q}.”`)
    : kind === 'biconditional'
      ? (isJa
          ? `例: 「${copy.examples.biconditional.p}のは、${copy.examples.biconditional.q}ときに限る」`
          : `Example: “${copy.examples.biconditional.q} iff ${copy.examples.biconditional.p}.”`)
      : null;

  return (
    <div className="logic-demo">
      <div className="logic-demo-head">
        <div>
          <h3 className="logic-demo-title">{formula}</h3>
          <p className="logic-demo-subtitle">{copy.tryIt}</p>
        </div>
        <div className={`logic-result-pill ${boolValueClass(result)}`}>
          {copy.resultLabel}: {boolLabel(result, trueLabel, falseLabel)}
        </div>
      </div>

      <div className="logic-toggle-row">
        <button className={`logic-toggle ${p === 1 ? 'logic-toggle--true' : 'logic-toggle--false'}`} onClick={() => setP(p === 1 ? 0 : 1)}>
          {copy.pLabel} = {boolLabel(p, trueLabel, falseLabel)}
        </button>
        {kind !== 'not' && (
          <button className={`logic-toggle ${q === 1 ? 'logic-toggle--true' : 'logic-toggle--false'}`} onClick={() => setQ(q === 1 ? 0 : 1)}>
            {copy.qLabel} = {boolLabel(q, trueLabel, falseLabel)}
          </button>
        )}
      </div>

      <div className="logic-demo-grid">
        <div className="logic-demo-card">
          <span className="logic-demo-label">{copy.stateLabel}</span>
          <p className="logic-demo-copy">
            {kind === 'not'
              ? `P = ${boolLabel(p, trueLabel, falseLabel)}`
              : `P = ${boolLabel(p, trueLabel, falseLabel)}, Q = ${boolLabel(q, trueLabel, falseLabel)}`}
          </p>
        </div>
        <div className="logic-demo-card">
          <span className="logic-demo-label">{copy.whyLabel}</span>
          <p className="logic-demo-copy">{explanation}</p>
        </div>
      </div>

      {exampleLine && <div className="logic-demo-example">{exampleLine}</div>}
    </div>
  );
};

interface EvaluatorProps {
  lang: Lang;
  trueLabel: string;
  falseLabel: string;
}

const Evaluator: React.FC<EvaluatorProps> = ({ lang, trueLabel, falseLabel }) => {
  const [p, setP] = useState<BoolVal>(1);
  const [q, setQ] = useState<BoolVal>(1);
  const isJa = lang === 'ja';

  const and: BoolVal = p === 1 && q === 1 ? 1 : 0;
  const or: BoolVal = p === 1 || q === 1 ? 1 : 0;
  const notP: BoolVal = p === 1 ? 0 : 1;
  const cond: BoolVal = evalConditional(p, q);
  const bicond: BoolVal = evalBiconditional(p, q);

  const label = (v: BoolVal) => v === 1 ? trueLabel : falseLabel;

  const summary = isJa
    ? (cond === 0
        ? '今は条件文だけが失敗しています。PがTrueなのにQがFalseだからです。'
        : bicond === 1
          ? '今はPとQが一致しているので、双条件文もTrueです。'
          : '少なくとも一つの結合子のふるまいを比較できるケースです。')
    : (cond === 0
        ? 'Right now the conditional is the only one failing because P is true while Q is false.'
        : bicond === 1
          ? 'P and Q currently match, so the biconditional is true as well.'
          : 'This is a good comparison case because the connectives split in different directions.');

  return (
    <div className="evaluator">
      <div className="eval-inputs">
        <button className={`eval-toggle ${p === 1 ? 'eval-toggle--on' : 'eval-toggle--off'}`} onClick={() => setP(p === 1 ? 0 : 1)}>
          P = {label(p)}
        </button>
        <button className={`eval-toggle ${q === 1 ? 'eval-toggle--on' : 'eval-toggle--off'}`} onClick={() => setQ(q === 1 ? 0 : 1)}>
          Q = {label(q)}
        </button>
      </div>

      <div className="eval-results">
        <div className="eval-row"><span className="eval-expr">P ∧ Q</span><span className={`eval-pill ${and === 1 ? 'eval-pill--true' : 'eval-pill--false'}`}>{label(and)}</span></div>
        <div className="eval-row"><span className="eval-expr">P ∨ Q</span><span className={`eval-pill ${or === 1 ? 'eval-pill--true' : 'eval-pill--false'}`}>{label(or)}</span></div>
        <div className="eval-row"><span className="eval-expr">¬P</span><span className={`eval-pill ${notP === 1 ? 'eval-pill--true' : 'eval-pill--false'}`}>{label(notP)}</span></div>
        <div className="eval-row"><span className="eval-expr">P → Q</span><span className={`eval-pill ${cond === 1 ? 'eval-pill--true' : 'eval-pill--false'}`}>{label(cond)}</span></div>
        <div className="eval-row"><span className="eval-expr">P ↔ Q</span><span className={`eval-pill ${bicond === 1 ? 'eval-pill--true' : 'eval-pill--false'}`}>{label(bicond)}</span></div>
      </div>

      <div className="eval-summary">{summary}</div>
    </div>
  );
};

interface CondFormsPanelProps {
  lang: Lang;
  cf: {
    equivQuestion: string;
    formLabel: string;
    original: string;
    converse: string;
    inverse: string;
    contrapositive: string;
    yes: string;
    no: string;
  };
}

const condFormsRows: BoolVal[][] = [
  [1, 1, 1, 1, 1, 1],
  [1, 0, 0, 1, 1, 0],
  [0, 1, 1, 0, 0, 1],
  [0, 0, 1, 1, 1, 1],
];

const ConditionalFormsPanel: React.FC<CondFormsPanelProps> = ({ lang, cf }) => {
  const [p, setP] = useState<BoolVal>(1);
  const [q, setQ] = useState<BoolVal>(0);
  const [view, setView] = useState<'symbolic' | 'natural'>('symbolic');
  const [focused, setFocused] = useState<CondFormKey>('original');
  const isJa = lang === 'ja';

  const values: Record<CondFormKey, BoolVal> = {
    original: evalConditional(p, q),
    converse: evalConditional(q, p),
    inverse: evalConditional((p === 1 ? 0 : 1), (q === 1 ? 0 : 1)),
    contrapositive: evalConditional((q === 1 ? 0 : 1), (p === 1 ? 0 : 1)),
  };

  const sentences: Record<CondFormKey, string> = isJa
    ? {
        original: '「数が4で割り切れるなら、偶数である」',
        converse: '「数が偶数なら、4で割り切れる」',
        inverse: '「数が4で割り切れないなら、偶数ではない」',
        contrapositive: '「数が偶数でないなら、4で割り切れない」',
      }
    : {
        original: '"If a number is divisible by 4, then it is even."',
        converse: '"If a number is even, then it is divisible by 4."',
        inverse: '"If a number is not divisible by 4, then it is not even."',
        contrapositive: '"If a number is not even, then it is not divisible by 4."',
      };

  const focusCopy = isJa
    ? {
        caseLabel: '現在のケース',
        modeSymbolic: '記号',
        modeNatural: '自然文',
        currentTruth: 'このケースでの真理値',
        focusTitle: '選択した形式',
        insight:
          focused === 'contrapositive' || focused === 'original'
            ? '元の条件文と対偶は、どの真理値の組でも必ず一致します。'
            : '逆と裏はお互いに一致しますが、元の条件文とは一致しません。',
      }
    : {
        caseLabel: 'Current case',
        modeSymbolic: 'Symbolic',
        modeNatural: 'Natural language',
        currentTruth: 'Truth value in this case',
        focusTitle: 'Focused form',
        insight:
          focused === 'contrapositive' || focused === 'original'
            ? 'The original conditional and the contrapositive always match on every row.'
            : 'The converse and inverse match each other, but not the original conditional.',
      };

  const rows = [
    { key: 'original' as const, name: cf.original, expr: 'P → Q', eq: true },
    { key: 'converse' as const, name: cf.converse, expr: 'Q → P', eq: false },
    { key: 'inverse' as const, name: cf.inverse, expr: '¬P → ¬Q', eq: false },
    { key: 'contrapositive' as const, name: cf.contrapositive, expr: '¬Q → ¬P', eq: true },
  ];

  return (
    <div className="cf-wrap">
      <div className="cf-controls">
        <div className="logic-toggle-row">
          <button className={`logic-toggle ${p === 1 ? 'logic-toggle--true' : 'logic-toggle--false'}`} onClick={() => setP(p === 1 ? 0 : 1)}>
            P = {p === 1 ? 'T' : 'F'}
          </button>
          <button className={`logic-toggle ${q === 1 ? 'logic-toggle--true' : 'logic-toggle--false'}`} onClick={() => setQ(q === 1 ? 0 : 1)}>
            Q = {q === 1 ? 'T' : 'F'}
          </button>
        </div>
        <div className="cf-mode-toggle">
          <button className={`cf-mode-btn ${view === 'symbolic' ? 'cf-mode-btn--active' : ''}`} onClick={() => setView('symbolic')}>
            {focusCopy.modeSymbolic}
          </button>
          <button className={`cf-mode-btn ${view === 'natural' ? 'cf-mode-btn--active' : ''}`} onClick={() => setView('natural')}>
            {focusCopy.modeNatural}
          </button>
        </div>
      </div>

      <div className="cf-case-bar">
        <span className="logic-demo-label">{focusCopy.caseLabel}</span>
        <span className="cf-case-values">P = {p === 1 ? 'T' : 'F'}, Q = {q === 1 ? 'T' : 'F'}</span>
      </div>

      <div className="cf-summary">
        <div className="cf-row cf-row--head">
          <span className="cf-cell cf-cell--form">{cf.formLabel}</span>
          <span className="cf-cell cf-cell--expr">{view === 'symbolic' ? 'Expression' : 'Example'}</span>
          <span className="cf-cell cf-cell--truth">{focusCopy.currentTruth}</span>
          <span className="cf-cell cf-cell--equiv">{cf.equivQuestion}</span>
        </div>
        {rows.map((row) => (
          <button
            key={row.key}
            className={`cf-row cf-row-button ${focused === row.key ? 'cf-row-button--active' : ''} ${row.eq ? 'cf-row--match' : 'cf-row--nomatch'}`}
            onClick={() => setFocused(row.key)}
          >
            <span className="cf-cell cf-cell--form">{row.name}</span>
            <span className="cf-cell cf-cell--expr">{view === 'symbolic' ? row.expr : sentences[row.key]}</span>
            <span className={`cf-cell cf-cell--truth ${values[row.key] === 1 ? 'cf-truth--true' : 'cf-truth--false'}`}>
              {values[row.key] === 1 ? 'T' : 'F'}
            </span>
            <span className={`cf-cell cf-cell--equiv ${row.eq ? 'cf-equiv--yes' : 'cf-equiv--no'}`}>
              {row.eq ? cf.yes : cf.no}
            </span>
          </button>
        ))}
      </div>

      <div className="cf-focus-card">
        <span className="logic-demo-label">{focusCopy.focusTitle}</span>
        <h4 className="cf-focus-name">{rows.find((row) => row.key === focused)?.name}</h4>
        <p className="cf-focus-copy">{view === 'symbolic' ? rows.find((row) => row.key === focused)?.expr : sentences[focused]}</p>
        <p className="cf-focus-insight">{focusCopy.insight}</p>
      </div>

      <TruthTable
        headers={['P', 'Q', 'P→Q', 'Q→P', '¬P→¬Q', '¬Q→¬P']}
        rows={condFormsRows}
        matchCols={[2, 5]}
      />
    </div>
  );
};

interface InferenceRulesPanelProps {
  ir: {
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
}

interface ArgBoxProps {
  name: string;
  badge: string;
  badgeCls: string;
  premises: string[];
  conclusion: string;
  premisesLabel: string;
  conclusionLabel: string;
}

const ArgBox: React.FC<ArgBoxProps> = ({ name, badge, badgeCls, premises, conclusion, premisesLabel, conclusionLabel }) => (
  <div className={`arg-box ${badgeCls === 'arg-badge--valid' ? 'arg-box--valid' : 'arg-box--invalid'}`}>
    <div className="arg-header">
      <span className="arg-name">{name}</span>
      <span className={`arg-badge ${badgeCls}`}>{badge}</span>
    </div>
    <div className="arg-body">
      <span className="arg-role">{premisesLabel}</span>
      {premises.map((p, i) => <code key={i} className="arg-premise">{p}</code>)}
      <div className="arg-divider" />
      <span className="arg-role">{conclusionLabel}</span>
      <code className="arg-conclusion">{conclusion}</code>
    </div>
  </div>
);

const InferenceRulesPanel: React.FC<InferenceRulesPanelProps> = ({ ir }) => (
  <div className="ir-wrap">
    <div className="ir-group">
      <h3 className="ir-group-label ir-group-label--valid">✓ {ir.valid}</h3>
      <div className="ir-row">
        <ArgBox name={ir.mpFull} badge={ir.valid} badgeCls="arg-badge--valid" premises={['P → Q', 'P']} conclusion="∴ Q" premisesLabel={ir.premises} conclusionLabel={ir.conclusion} />
        <ArgBox name={ir.mtFull} badge={ir.valid} badgeCls="arg-badge--valid" premises={['P → Q', '¬Q']} conclusion="∴ ¬P" premisesLabel={ir.premises} conclusionLabel={ir.conclusion} />
      </div>
    </div>
    <div className="ir-group">
      <h3 className="ir-group-label ir-group-label--invalid">✗ {ir.invalid} ({ir.fallacy})</h3>
      <div className="ir-row">
        <ArgBox name={ir.acFull} badge={ir.fallacy} badgeCls="arg-badge--invalid" premises={['P → Q', 'Q']} conclusion="∴ P  ✗" premisesLabel={ir.premises} conclusionLabel={ir.conclusion} />
        <ArgBox name={ir.daFull} badge={ir.fallacy} badgeCls="arg-badge--invalid" premises={['P → Q', '¬P']} conclusion="∴ ¬Q  ✗" premisesLabel={ir.premises} conclusionLabel={ir.conclusion} />
      </div>
    </div>
  </div>
);

interface QuantifiersPanelProps {
  q: {
    universalName: string;
    existentialName: string;
    universalRead: string;
    existentialRead: string;
    universalExample: string;
    existentialExample: string;
  };
}

const QuantifiersPanel: React.FC<QuantifiersPanelProps> = ({ q }) => (
  <div className="quant-wrap">
    <div className="quant-card quant-card--universal">
      <div className="quant-symbol">∀</div>
      <div className="quant-name">{q.universalName}</div>
      <code className="quant-formal">∀x P(x)</code>
      <p className="quant-read">{q.universalRead}</p>
      <div className="quant-divider" />
      <p className="quant-example">{q.universalExample}</p>
      <div className="quant-dots quant-dots--all">
        {Array.from({ length: 6 }).map((_, i) => <span key={i} className="quant-dot quant-dot--in" />)}
      </div>
      <p className="quant-dot-caption">All members satisfy P</p>
    </div>
    <div className="quant-card quant-card--existential">
      <div className="quant-symbol">∃</div>
      <div className="quant-name">{q.existentialName}</div>
      <code className="quant-formal">∃x P(x)</code>
      <p className="quant-read">{q.existentialRead}</p>
      <div className="quant-divider" />
      <p className="quant-example">{q.existentialExample}</p>
      <div className="quant-dots quant-dots--some">
        {Array.from({ length: 6 }).map((_, i) => <span key={i} className={`quant-dot ${i < 2 ? 'quant-dot--in' : 'quant-dot--out'}`} />)}
      </div>
      <p className="quant-dot-caption">At least one member satisfies P</p>
    </div>
  </div>
);

interface NegQuantPanelProps {
  nq: {
    rule1: string;
    rule1Natural: string;
    rule2: string;
    rule2Natural: string;
  };
}

const NegQuantPanel: React.FC<NegQuantPanelProps> = ({ nq }) => (
  <div className="nq-wrap">
    <div className="nq-card">
      <div className="nq-equiv">
        <code className="nq-expr nq-expr--src">¬(∀x P(x))</code>
        <span className="nq-arrow">≡</span>
        <code className="nq-expr nq-expr--dst">∃x ¬P(x)</code>
      </div>
      <p className="nq-rule">{nq.rule1}</p>
      <p className="nq-natural">{nq.rule1Natural}</p>
      <div className="nq-dots-row">
        <div className="nq-dot-group">
          <span className="quant-dot quant-dot--in" />
          <span className="quant-dot quant-dot--in" />
          <span className="quant-dot quant-dot--in" />
          <span className="quant-dot quant-dot--in" />
          <span className="quant-dot quant-dot--out" />
          <span className="nq-dot-label">¬∀ — one fails</span>
        </div>
      </div>
    </div>
    <div className="nq-card">
      <div className="nq-equiv">
        <code className="nq-expr nq-expr--src">¬(∃x P(x))</code>
        <span className="nq-arrow">≡</span>
        <code className="nq-expr nq-expr--dst">∀x ¬P(x)</code>
      </div>
      <p className="nq-rule">{nq.rule2}</p>
      <p className="nq-natural">{nq.rule2Natural}</p>
      <div className="nq-dots-row">
        <div className="nq-dot-group">
          <span className="quant-dot quant-dot--out" />
          <span className="quant-dot quant-dot--out" />
          <span className="quant-dot quant-dot--out" />
          <span className="quant-dot quant-dot--out" />
          <span className="quant-dot quant-dot--out" />
          <span className="nq-dot-label">¬∃ — all fail</span>
        </div>
      </div>
    </div>
  </div>
);

const AdvancedTruthTableTrainer: React.FC<{ lang: Lang }> = ({ lang }) => {
  const copy = trainerCopy(lang);
  const [selectedColumns, setSelectedColumns] = useState<TrainerFormulaKey[]>(TRAINER_PRESET);
  const [baseAnswers, setBaseAnswers] = useState<Record<'A' | 'B' | 'C', TrainerCellValue[]>>({
    A: createBlankTrainerColumn(),
    B: createBlankTrainerColumn(),
    C: createBlankTrainerColumn(),
  });
  const [answers, setAnswers] = useState<Partial<Record<TrainerFormulaKey, TrainerCellValue[]>>>(() => (
    Object.fromEntries(TRAINER_PRESET.map((key) => [key, createBlankTrainerColumn()]))
  ));
  const [submitted, setSubmitted] = useState(false);
  const lastRecordedMistakeRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    setAnswers((prev) => {
      const next: Partial<Record<TrainerFormulaKey, TrainerCellValue[]>> = {};
      selectedColumns.forEach((key) => {
        next[key] = prev[key] ?? createBlankTrainerColumn();
      });
      return next;
    });
  }, [selectedColumns]);

  const validation = React.useMemo(() => {
    const incorrect = new Set<string>();
    const correct = new Set<string>();
    const unfilled = new Set<string>();
    const notGradable = new Set<string>();
    let filled = 0;
    let gradable = 0;

    (['A', 'B', 'C'] as const).forEach((columnKey: TrainerBaseColumn) => {
      trainerRows.forEach((row, rowIndex) => {
        const expected = row[columnKey];
        const actual = baseAnswers[columnKey][rowIndex] ?? null;
        const cellKey = `${columnKey}:${rowIndex}`;

        if (actual !== null) {
          filled += 1;
        }

        gradable += 1;

        if (actual === null) {
          unfilled.add(cellKey);
        } else if (actual === expected) {
          correct.add(cellKey);
        } else {
          incorrect.add(cellKey);
        }
      });
    });

    selectedColumns.forEach((key) => {
      const def = trainerFormulaMap.get(key);
      if (!def) return;

      trainerRows.forEach((row, rowIndex) => {
        const actual = answers[key]?.[rowIndex] ?? null;
        const cellKey = `${key}:${rowIndex}`;
        const isGradable = def.inputs.every((column) => baseAnswers[column][rowIndex] !== null);

        if (actual !== null) {
          filled += 1;
        }

        if (!isGradable) {
          notGradable.add(cellKey);
          return;
        }

        gradable += 1;
        const expected = def.evaluate(row);

        if (actual === null) {
          unfilled.add(cellKey);
        } else if (actual === expected) {
          correct.add(cellKey);
        } else {
          incorrect.add(cellKey);
        }
      });
    });

    const total = (3 + selectedColumns.length) * trainerRows.length;
    return {
      total,
      filled,
      gradable,
      correctCount: correct.size,
      incorrectCount: incorrect.size,
      unfilledCount: unfilled.size,
      notGradableCount: notGradable.size,
      correct,
      incorrect,
      unfilled,
      notGradable,
      allCorrect: total > 0 && gradable > 0 && incorrect.size === 0 && unfilled.size === 0 && notGradable.size === 0,
    };
  }, [answers, baseAnswers, selectedColumns]);

  const addColumn = (key: TrainerFormulaKey) => {
    if (selectedColumns.includes(key) || selectedColumns.length >= TRAINER_MAX_COLUMNS) {
      return;
    }
    setSelectedColumns((prev) => [...prev, key]);
  };

  const removeColumn = (key: TrainerFormulaKey) => {
    setSelectedColumns((prev) => prev.filter((item) => item !== key));
  };

  const loadPreset = () => {
    setSelectedColumns(TRAINER_PRESET);
    setBaseAnswers({
      A: createBlankTrainerColumn(),
      B: createBlankTrainerColumn(),
      C: createBlankTrainerColumn(),
    });
    setAnswers(Object.fromEntries(TRAINER_PRESET.map((key) => [key, createBlankTrainerColumn()])));
    setSubmitted(false);
    lastRecordedMistakeRef.current = null;
  };

  const resetCells = () => {
    setBaseAnswers({
      A: createBlankTrainerColumn(),
      B: createBlankTrainerColumn(),
      C: createBlankTrainerColumn(),
    });
    setAnswers((prev) => {
      const next: Partial<Record<TrainerFormulaKey, TrainerCellValue[]>> = {};
      selectedColumns.forEach((key) => {
        next[key] = prev[key]?.map(() => null) ?? createBlankTrainerColumn();
      });
      return next;
    });
    setSubmitted(false);
    lastRecordedMistakeRef.current = null;
  };

  const clearColumns = () => {
    setSelectedColumns([]);
    setAnswers({});
    setSubmitted(false);
    lastRecordedMistakeRef.current = null;
  };

  const handleCellClick = (key: TrainerFormulaKey, rowIndex: number) => {
    setAnswers((prev) => {
      const current = prev[key] ?? createBlankTrainerColumn();
      const nextColumn = [...current];
      nextColumn[rowIndex] = cycleTrainerValue(nextColumn[rowIndex] ?? null);
      return {
        ...prev,
        [key]: nextColumn,
      };
    });
  };

  const handleBaseCellClick = (column: 'A' | 'B' | 'C', rowIndex: number) => {
    setBaseAnswers((prev) => {
      const nextColumn = [...prev[column]];
      nextColumn[rowIndex] = cycleTrainerValue(nextColumn[rowIndex] ?? null);
      return {
        ...prev,
        [column]: nextColumn,
      };
    });
  };

  const handleSubmit = () => {
    setSubmitted(true);

    if (validation.total === 0 || validation.allCorrect || validation.incorrectCount === 0) {
      return;
    }

    const signature = `${(['A', 'B', 'C'] as const)
      .map((column) => baseAnswers[column].map((value) => (value === null ? '?' : value === 1 ? 'T' : 'F')).join(''))
      .join('|')}::${selectedColumns.join('|')}::${selectedColumns
      .map((key) => (answers[key] ?? []).map((value) => (value === null ? '?' : value === 1 ? 'T' : 'F')).join(''))
      .join('|')}`;

    if (signature === lastRecordedMistakeRef.current) {
      return;
    }

    const selectedLabels = selectedColumns.map((key) => trainerFormulaMap.get(key)?.label ?? key).join(', ');

    recordMistake({
      slot: 10,
      lang,
      questionText: selectedLabels ? `${copy.mistakeQuestion}: ${selectedLabels}` : copy.mistakeQuestion,
      correctAnswer: copy.mistakeCorrect,
      userAnswer: copy.mistakeAnswer(validation.incorrectCount, validation.gradable),
      topic: copy.trainerTopic,
      timestamp: Date.now(),
    });
    lastRecordedMistakeRef.current = signature;
  };

  const groupedDefs = trainerFormulaDefs.reduce<Record<TrainerFormulaDef['group'], TrainerFormulaDef[]>>((acc, def) => {
    acc[def.group].push(def);
    return acc;
  }, {
    negation: [],
    conjunction: [],
    disjunction: [],
    implication: [],
    biconditional: [],
    exam: [],
  });

  const feedbackText = (() => {
    if (!submitted) return copy.resultIdle;
    if (validation.total === 0) return copy.noColumns;
    if (validation.allCorrect) return copy.resultPerfect;
    if (validation.notGradableCount > 0 && validation.gradable === trainerRows.length * 3 && validation.incorrectCount === 0 && validation.unfilledCount === 0) {
      return copy.resultBlocked;
    }
    if (validation.unfilledCount > 0 || validation.notGradableCount > 0) return copy.resultPartial;
    return copy.resultWrong;
  })();

  return (
    <div className="trainer-shell">
      <div className="trainer-intro">{copy.overview}</div>

      <div className="trainer-toolbar">
        <div className="trainer-toolbar-card">
          <div className="trainer-toolbar-top">
            <span className="logic-demo-label">{copy.controlsLabel}</span>
            <span className="trainer-count">{selectedColumns.length}/{TRAINER_MAX_COLUMNS}</span>
          </div>
          <p className="trainer-toolbar-note">{copy.maxColumns}</p>
          <div className="trainer-palette">
            {(Object.keys(groupedDefs) as Array<keyof typeof groupedDefs>).map((groupKey) => (
              <div key={groupKey} className="trainer-palette-group">
                <span className="trainer-palette-label">{copy.groups[groupKey]}</span>
                <div className="trainer-palette-chips">
                  {groupedDefs[groupKey].map((def) => {
                    const active = selectedColumns.includes(def.key);
                    const disabled = !active && selectedColumns.length >= TRAINER_MAX_COLUMNS;
                    return (
                      <button
                        key={def.key}
                        className={`trainer-chip ${active ? 'trainer-chip--active' : ''}`}
                        onClick={() => addColumn(def.key)}
                        disabled={disabled}
                      >
                        {def.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="trainer-toolbar-card trainer-toolbar-card--actions">
          <span className="logic-demo-label">{copy.presetLabel}</span>
          <button className="btn-primary trainer-action-btn" onClick={loadPreset}>{copy.presetAction}</button>
          <button className="trainer-secondary-btn" onClick={resetCells}>{copy.resetCells}</button>
          <button className="trainer-secondary-btn" onClick={clearColumns}>{copy.clearColumns}</button>
          <div className="trainer-status">
            <span>{copy.progress}</span>
            <strong>{validation.filled} / {validation.total}</strong>
          </div>
        </div>
      </div>

      <div className="trainer-table-card">
        <div className="trainer-table-head">
          <div>
            <span className="logic-demo-label">{copy.baseLabel}</span>
            <p className="trainer-toolbar-note">{copy.clickHint}</p>
          </div>
          <button className="btn-primary trainer-submit-btn" onClick={handleSubmit} disabled={validation.total === 0}>
            {copy.submit}
          </button>
        </div>

        <div className="trainer-grid-wrapper">
          <table className="trainer-grid">
            <thead>
              <tr>
                <th className="trainer-grid-th trainer-grid-th--index">#</th>
                <th>A</th>
                <th>B</th>
                <th>C</th>
                {selectedColumns.map((key) => {
                  const def = trainerFormulaMap.get(key);
                  return (
                    <th key={key} className="trainer-grid-th trainer-grid-th--derived">
                      <div className="trainer-grid-head-content">
                        <span className={`trainer-grid-header-text ${key === 'proofTrans' ? 'trainer-grid-header-text--proof' : ''}`} title={def?.label ?? key}>
                          {def?.tableLabel ?? def?.label ?? key}
                        </span>
                        <button
                          className="trainer-remove-btn"
                          onClick={() => removeColumn(key)}
                          aria-label={`${copy.removeColumn}: ${def?.label ?? key}`}
                        >
                          ×
                        </button>
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {trainerRows.map((row, rowIndex) => (
                <tr key={`${row.A}${row.B}${row.C}`}>
                  <td className="trainer-row-index">{rowIndex + 1}</td>
                  {(['A', 'B', 'C'] as const).map((column) => {
                    const value = baseAnswers[column][rowIndex] ?? null;
                    const cellKey = `${column}:${rowIndex}`;
                    const isCorrect = submitted && validation.correct.has(cellKey);
                    const isIncorrect = submitted && validation.incorrect.has(cellKey);
                    const isUnfilled = submitted && validation.unfilled.has(cellKey);
                    return (
                      <td key={cellKey} className="trainer-derived-cell">
                        <button
                          className={[
                            'trainer-cell-btn',
                            'trainer-cell-btn--base',
                            value === null ? 'trainer-cell-btn--empty' : value === 1 ? 'trainer-cell-btn--true' : 'trainer-cell-btn--false',
                            isCorrect ? 'trainer-cell-btn--correct' : '',
                            isIncorrect ? 'trainer-cell-btn--wrong' : '',
                            isUnfilled ? 'trainer-cell-btn--pending' : '',
                          ].filter(Boolean).join(' ')}
                          onClick={() => handleBaseCellClick(column, rowIndex)}
                        >
                          {value === null ? copy.emptyCell : value === 1 ? 'T' : 'F'}
                        </button>
                      </td>
                    );
                  })}
                  {selectedColumns.map((key) => {
                    const value = answers[key]?.[rowIndex] ?? null;
                    const cellKey = `${key}:${rowIndex}`;
                    const isCorrect = submitted && validation.correct.has(cellKey);
                    const isIncorrect = submitted && validation.incorrect.has(cellKey);
                    const isUnfilled = submitted && validation.unfilled.has(cellKey);
                    const isNotGradable = submitted && validation.notGradable.has(cellKey);
                    return (
                      <td key={cellKey} className="trainer-derived-cell">
                        <button
                          className={[
                            'trainer-cell-btn',
                            value === null ? 'trainer-cell-btn--empty' : value === 1 ? 'trainer-cell-btn--true' : 'trainer-cell-btn--false',
                            isCorrect ? 'trainer-cell-btn--correct' : '',
                            isIncorrect ? 'trainer-cell-btn--wrong' : '',
                            isUnfilled ? 'trainer-cell-btn--pending' : '',
                            isNotGradable ? 'trainer-cell-btn--blocked' : '',
                          ].filter(Boolean).join(' ')}
                          onClick={() => handleCellClick(key, rowIndex)}
                        >
                          {value === null ? copy.emptyCell : value === 1 ? 'T' : 'F'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={`trainer-feedback ${
        submitted && validation.allCorrect
          ? 'trainer-feedback--correct'
          : submitted && validation.incorrectCount > 0
            ? 'trainer-feedback--wrong'
            : submitted
              ? 'trainer-feedback--partial'
              : ''
      }`}>
        <div className="trainer-feedback-top">
          <span>{feedbackText}</span>
          {validation.total > 0 && (
            <strong>{copy.correctCells}: {validation.correctCount} / {validation.total}</strong>
          )}
        </div>
        {submitted && validation.total > 0 && (
          <div className="trainer-feedback-grid">
            <span>{copy.wrongCells}: {validation.incorrectCount}</span>
            <span>{copy.unfilledCells}: {validation.unfilledCount}</span>
            <span>{copy.notGradableCells}: {validation.notGradableCount}</span>
          </div>
        )}
      </div>
    </div>
  );
};

const andRows: BoolVal[][] = [[1, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 0]];
const orRows: BoolVal[][] = [[1, 1, 1], [1, 0, 1], [0, 1, 1], [0, 0, 0]];
const condRows: BoolVal[][] = [[1, 1, 1], [1, 0, 0], [0, 1, 1], [0, 0, 1]];
const bicondRows: BoolVal[][] = [[1, 1, 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]];
const clampTopicIndex = (value: number, max: number): number => Math.max(0, Math.min(value, Math.max(0, max - 1)));

const VisualLab: React.FC = () => {
  const location = useLocation();
  const { lang, t } = useLanguage();
  const isCompactLayout = useCompactLayout();
  const vl = t.visualLab;
  const incomingTopicIndex = (location.state as { initialTopicIndex?: number } | null)?.initialTopicIndex;
  const [activeIdx, setActiveIdx] = useState(() =>
    clampTopicIndex(typeof incomingTopicIndex === 'number' ? incomingTopicIndex : 0, vl.topics.length)
  );
  const [navOpen, setNavOpen] = useState(false);
  const navLabels = lang === 'ja'
    ? { connectives: '結合子', reasoning: '推論' }
    : { connectives: 'Connectives', reasoning: 'Reasoning' };
  const mobileCopy = lang === 'ja'
    ? { openMenu: 'トピック一覧を開く', closeMenu: 'トピック一覧を閉じる' }
    : { openMenu: 'Open topic list', closeMenu: 'Close topic list' };

  const topicContents: React.ReactNode[] = [
    <>
      <TruthTable headers={['P', 'Q', 'P ∧ Q']} rows={andRows} highlightCol={2} />
      <ConnectiveDemo lang={lang} kind="and" trueLabel={vl.evaluator.true} falseLabel={vl.evaluator.false} />
      <VennDiagram mode="and" notNote={vl.notNote} />
      {vl.topics[0].conceptNote && <div className="concept-note"><strong>{vl.topics[0].conceptNoteTitle}</strong> {vl.topics[0].conceptNote}</div>}
    </>,
    <>
      <TruthTable headers={['P', 'Q', 'P ∨ Q']} rows={orRows} highlightCol={2} />
      <ConnectiveDemo lang={lang} kind="or" trueLabel={vl.evaluator.true} falseLabel={vl.evaluator.false} />
      <VennDiagram mode="or" notNote={vl.notNote} />
      {vl.topics[1].conceptNote && <div className="concept-note"><strong>{vl.topics[1].conceptNoteTitle}</strong> <em>{vl.topics[1].conceptNote}</em></div>}
    </>,
    <>
      <TruthTable headers={['P', '¬P']} rows={[[1, 0], [0, 1]]} highlightCol={1} />
      <ConnectiveDemo lang={lang} kind="not" trueLabel={vl.evaluator.true} falseLabel={vl.evaluator.false} />
      <VennDiagram mode="not" notNote={vl.notNote} />
      {vl.topics[2].conceptNote && <div className="concept-note"><strong>{vl.topics[2].conceptNoteTitle}</strong> {vl.topics[2].conceptNote}</div>}
    </>,
    <>
      <TruthTable headers={['P', 'Q', 'P → Q']} rows={condRows} highlightCol={2} />
      <ConnectiveDemo lang={lang} kind="conditional" trueLabel={vl.evaluator.true} falseLabel={vl.evaluator.false} />
      {vl.topics[3].conceptNote && <div className="concept-note"><strong>{vl.topics[3].conceptNoteTitle}</strong> {vl.topics[3].conceptNote}</div>}
      <div className="conditional-diagram">
        <div className="cond-scenario cond-scenario--fail">
          <div className="cond-scenario-label">{vl.conditional.onlyFailing}</div>
          <div className="cond-row">
            <span className="cond-pill cond-pill--true">{vl.conditional.pTrue}</span>
            <span className="cond-arrow">→</span>
            <span className="cond-pill cond-pill--false">{vl.conditional.qFalse}</span>
            <span className="cond-result cond-result--false">{vl.conditional.result}</span>
          </div>
        </div>
      </div>
    </>,
    <>
      <TruthTable headers={['P', 'Q', 'P ↔ Q']} rows={bicondRows} highlightCol={2} />
      <ConnectiveDemo lang={lang} kind="biconditional" trueLabel={vl.evaluator.true} falseLabel={vl.evaluator.false} />
      {vl.topics[4].conceptNote && <div className="concept-note"><strong>{vl.topics[4].conceptNoteTitle}</strong> {vl.topics[4].conceptNote}</div>}
    </>,
    <Evaluator lang={lang} trueLabel={vl.evaluator.true} falseLabel={vl.evaluator.false} />,
    <>
      <ConditionalFormsPanel lang={lang} cf={vl.condForms} />
      {vl.topics[6].conceptNote && <div className="concept-note"><strong>{vl.topics[6].conceptNoteTitle}</strong> {vl.topics[6].conceptNote}</div>}
    </>,
    <>
      <InferenceRulesPanel ir={vl.inferenceRules} />
      {vl.topics[7].conceptNote && <div className="concept-note"><strong>{vl.topics[7].conceptNoteTitle}</strong> {vl.topics[7].conceptNote}</div>}
    </>,
    <>
      <QuantifiersPanel q={vl.quantifiers} />
      {vl.topics[8].conceptNote && <div className="concept-note"><strong>{vl.topics[8].conceptNoteTitle}</strong> {vl.topics[8].conceptNote}</div>}
    </>,
    <>
      <NegQuantPanel nq={vl.negQuantifiers} />
      {vl.topics[9].conceptNote && <div className="concept-note"><strong>{vl.topics[9].conceptNoteTitle}</strong> {vl.topics[9].conceptNote}</div>}
    </>,
    <>
      <AdvancedTruthTableTrainer lang={lang} />
      {vl.topics[10].conceptNote && <div className="concept-note"><strong>{vl.topics[10].conceptNoteTitle}</strong> {vl.topics[10].conceptNote}</div>}
    </>,
  ];

  React.useEffect(() => {
    if (typeof incomingTopicIndex !== 'number') {
      return;
    }

    setActiveIdx(clampTopicIndex(incomingTopicIndex, vl.topics.length));
  }, [incomingTopicIndex, vl.topics.length]);

  React.useEffect(() => {
    if (!isCompactLayout) {
      setNavOpen(false);
    }
  }, [isCompactLayout]);

  const topic = vl.topics[activeIdx];
  const handleSelectTopic = (index: number) => {
    setActiveIdx(index);
    if (isCompactLayout) {
      setNavOpen(false);
    }
  };

  return (
    <div className={`visual-lab-page ${isCompactLayout ? 'visual-lab-page--compact' : ''}`}>
      <div className="lab-header">
        <h1 className="lab-title">{vl.title}</h1>
        <p className="lab-subtitle">{vl.subtitle}</p>
      </div>

      {isCompactLayout && (
        <div className="lab-mobile-toolbar">
          <button
            className="lab-mobile-menu-btn"
            onClick={() => setNavOpen(true)}
            aria-label={mobileCopy.openMenu}
          >
            <Menu size={18} />
          </button>
          <span className="lab-mobile-current">{topic.label}</span>
        </div>
      )}

      {isCompactLayout && navOpen && (
        <button
          className="lab-drawer-scrim"
          onClick={() => setNavOpen(false)}
          aria-label={mobileCopy.closeMenu}
        />
      )}

      <div className={`lab-layout ${isCompactLayout ? 'lab-layout--compact' : ''}`}>
        <aside className={`lab-nav ${isCompactLayout ? 'lab-nav--drawer' : ''} ${navOpen ? 'lab-nav--open' : ''}`}>
          {isCompactLayout && (
            <div className="lab-nav-drawer-head">
              <span className="lab-nav-drawer-title">{vl.title}</span>
              <button
                className="lab-nav-close-btn"
                onClick={() => setNavOpen(false)}
                aria-label={mobileCopy.closeMenu}
              >
                <X size={18} />
              </button>
            </div>
          )}
          <div className="lab-nav-group">
            <span className="lab-nav-group-label">{navLabels.connectives}</span>
            {vl.topics.slice(0, 6).map((tp, i) => (
              <button key={i} className={`lab-nav-item ${i === activeIdx ? 'lab-nav-item--active' : ''}`} onClick={() => handleSelectTopic(i)}>
                {tp.label}
              </button>
            ))}
          </div>
          <div className="lab-nav-group">
            <span className="lab-nav-group-label">{navLabels.reasoning}</span>
            {vl.topics.slice(6).map((tp, i) => (
              <button key={i + 6} className={`lab-nav-item ${i + 6 === activeIdx ? 'lab-nav-item--active' : ''}`} onClick={() => handleSelectTopic(i + 6)}>
                {tp.label}
              </button>
            ))}
          </div>
        </aside>

        <div className="lab-content">
          <h2 className="lab-topic-title">{topic.title}</h2>
          <p className="lab-topic-intro">{topic.intro}</p>
          <div className="lab-visuals">{topicContents[activeIdx]}</div>
        </div>
      </div>
    </div>
  );
};

export default VisualLab;
