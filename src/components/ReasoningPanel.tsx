import React from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { CellSpec, PanelDef, TVal } from '../i18n/quizTypes';

/* ─── NegationVenn ───────────────────────────────────────── */
const NegationVenn: React.FC = () => {
  const { t } = useLanguage();
  const p = t.quiz.panel;
  return (
    <div className="nv-wrap">
      <span className="nv-section-label">{p.setDiagram}</span>

      <div className="nv-pair">
        <figure className="nv-figure">
          <svg viewBox="0 0 108 80" className="nv-svg" aria-label="All cats inside Mammals">
            <ellipse cx="54" cy="41" rx="49" ry="34"
              fill="#f5f3ff" stroke="#8b5cf6" strokeWidth="1.5" />
            <circle cx="39" cy="35" r="4.5" fill="#7c3aed" opacity="0.45" />
            <circle cx="54" cy="29" r="4.5" fill="#7c3aed" opacity="0.45" />
            <circle cx="68" cy="36" r="4.5" fill="#7c3aed" opacity="0.45" />
            <circle cx="46" cy="51" r="4.5" fill="#7c3aed" opacity="0.45" />
            <circle cx="63" cy="50" r="4.5" fill="#7c3aed" opacity="0.45" />
            <text x="54" y="11" textAnchor="middle"
              fontSize="8" fontFamily="Inter,system-ui,sans-serif"
              fill="#6d28d9" fontWeight="600">Mammals</text>
          </svg>
          <figcaption className="nv-caption nv-caption--original">
            <span className="nv-quant">∀</span> {p.allCatsMammals}
          </figcaption>
        </figure>

        <div className="nv-neg" aria-hidden="true">¬</div>

        <figure className="nv-figure">
          <svg viewBox="0 0 126 80" className="nv-svg" aria-label="One cat outside Mammals">
            <ellipse cx="50" cy="41" rx="45" ry="34"
              fill="#f5f3ff" stroke="#8b5cf6" strokeWidth="1.5" />
            <circle cx="36" cy="35" r="4.5" fill="#7c3aed" opacity="0.45" />
            <circle cx="50" cy="29" r="4.5" fill="#7c3aed" opacity="0.45" />
            <circle cx="42" cy="51" r="4.5" fill="#7c3aed" opacity="0.45" />
            <line x1="96" y1="41" x2="104" y2="41"
              stroke="#ef4444" strokeWidth="1" strokeDasharray="2 1.5" opacity="0.65" />
            <circle cx="114" cy="41" r="9.5" fill="#fee2e2" stroke="#ef4444" strokeWidth="1.5" />
            <text x="114" y="41" textAnchor="middle" dominantBaseline="middle"
              fontSize="11" fontFamily="Inter,system-ui,sans-serif"
              fontWeight="800" fill="#dc2626">!</text>
            <text x="48" y="11" textAnchor="middle"
              fontSize="8" fontFamily="Inter,system-ui,sans-serif"
              fill="#6d28d9" fontWeight="600">Mammals</text>
          </svg>
          <figcaption className="nv-caption nv-caption--negation">
            <span className="nv-quant">∃</span> {p.oneCatNotMammal}
          </figcaption>
        </figure>
      </div>

      <p className="nv-legend">
        <span className="nv-dot-legend nv-dot-legend--cat" /> {p.catLegend} &nbsp;·&nbsp;
        <span className="nv-dot-legend nv-dot-legend--counter" />
        <span className="nv-counter-label"> {p.counterLegend}</span>
      </p>
    </div>
  );
};

interface ReasoningPanelProps {
  panel: PanelDef;
  keyAnswer: TVal | null;
  onKeyAnswer?: (v: TVal) => void;
  isAnswered: boolean;
  interactive?: boolean;
}

export const ReasoningPanel: React.FC<ReasoningPanelProps> = ({
  panel,
  keyAnswer,
  onKeyAnswer,
  isAnswered,
  interactive = true,
}) => {
  const { t } = useLanguage();
  const p = t.quiz.panel;
  const isLargeTruthTable = panel.headers.length >= 6 && panel.rows.length >= 8;

  let keyRowIdx = -1;
  let correctVal: TVal = 'T';
  panel.rows.forEach((row, ri) =>
    row.forEach((cell: CellSpec) => {
      if (cell.kind === 'key') { keyRowIdx = ri; correctVal = cell.val; }
    })
  );

  const hasPick = keyAnswer !== null;
  const pickRight = hasPick && keyAnswer === correctVal;

  const handleChoice = (v: TVal) => {
    if (!interactive) return;
    onKeyAnswer?.(v);
  };

  return (
    <div className={`tp ${isLargeTruthTable ? 'tp--exam' : ''}`}>
      <div className="tp-head">
        <span className={`tp-badge ${isAnswered ? 'tp-badge--done' : 'tp-badge--active'}`}>
          {isAnswered ? p.badgeDone : p.badgeActive}
        </span>
        <h3 className="tp-title">{panel.title}</h3>
        <p className="tp-instruction">
          {isAnswered ? p.instructionDone : p.instructionActive}
        </p>
      </div>

      <div className={`tp-table-wrap ${isLargeTruthTable ? 'tp-table-wrap--exam' : ''}`}>
        <table className={`tp-table ${isLargeTruthTable ? 'tp-table--exam' : ''}`}>
          <thead>
            <tr>{panel.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {panel.rows.map((row, ri) => (
              <tr key={ri} className={ri === keyRowIdx ? 'tp-row-key' : ''}>
                {row.map((cell: CellSpec, ci) => {
                  if (cell.kind === 'label') {
                    return <td key={ci} className="tp-cell tp-cell-label">{cell.text}</td>;
                  }
                  if (cell.kind === 'key') {
                    return (
                      <td key={ci} className="tp-cell tp-cell-key">
                        <div className="tp-choices">
                          {(['T', 'F'] as TVal[]).map((v) => {
                            const isSel = keyAnswer === v;
                            let cls = 'tp-choice';
                            if (!isAnswered) {
                              cls += isSel ? ' tp-choice-hypo' : ' tp-choice-idle';
                            } else {
                              if (isSel && v === correctVal) cls += ' tp-choice-correct';
                              else if (isSel) cls += ' tp-choice-wrong';
                              else if (v === correctVal) cls += ' tp-choice-reveal';
                              else cls += ' tp-choice-dim';
                            }
                            return (
                              <button
                                key={v}
                                className={cls}
                                onClick={() => handleChoice(v)}
                                disabled={!interactive}
                              >
                                {v}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                    );
                  }
                  return (
                    <td
                      key={ci}
                      className={[
                        'tp-cell',
                        cell.kind === 'focus' ? 'tp-cell-focus' : 'tp-cell-given',
                        cell.val === 'T' ? 'tp-val-t' : 'tp-val-f',
                      ].join(' ')}
                    >
                      {cell.val}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isAnswered && hasPick && (
        <div className={`tp-verdict ${pickRight ? 'tp-verdict-correct' : 'tp-verdict-wrong'}`}>
          {pickRight
            ? <><CheckCircle size={14} /><span>{p.verdictCorrect}</span></>
            : <><XCircle size={14} /><span>{p.verdictWrongPre} <strong>{correctVal}</strong>{p.verdictWrongPost}</span></>}
        </div>
      )}
      {isAnswered && !hasPick && (
        <div className="tp-verdict tp-verdict-neutral">
          <span>{p.verdictNeutralPre} <strong>{correctVal}</strong>{p.verdictNeutralPost}</span>
        </div>
      )}

      {!isAnswered && (
        <div className={`tp-hint ${hasPick ? 'tp-hint--picked' : ''}`}>
          {hasPick
            ? <><span className="tp-hint-dot" />{p.hypothesisSet}</>
            : <><span className="tp-hint-dot tp-hint-dot--empty" />{p.tapToHypothesis}</>}
        </div>
      )}

      {panel.visual === 'negation-venn' && <NegationVenn />}

      <p className="tp-note">{panel.note}</p>
    </div>
  );
};

export default ReasoningPanel;
