import React, { useState, useCallback } from 'react';
import { CheckCircle, XCircle, Trash2, ChevronRight, X } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { Lang } from '../i18n/translations';
import {
  loadMistakes,
  computeWeakness,
  removeMistakesForSlot,
  clearMistakes,
} from '../store/mistakeStore';
import type { MistakeEntry, WeaknessStat } from '../store/mistakeStore';
import { questionBank } from '../i18n/questionBank';
import type { TVal } from '../i18n/quizTypes';
import ReasoningPanel from '../components/ReasoningPanel';

const findQuestionForMistake = (mistake: MistakeEntry, displayLang: Lang) => {
  const match = questionBank.find((entry) => {
    const original = entry[mistake.lang];
    return entry.slot === mistake.slot
      && original.question === mistake.questionText
      && original.options[original.correctIndex] === mistake.correctAnswer;
  });

  return match ? match[displayLang] : null;
};

/* ─── Practice panel ────────────────────────────────────────── */
interface PracticePanelProps {
  stat: WeaknessStat;
  onClose: () => void;
}

const PracticePanel: React.FC<PracticePanelProps> = ({ stat, onClose }) => {
  const { lang, t } = useLanguage();
  const r = t.review;

  // All questions for this slot
  const pool = questionBank.filter((q) => q.slot === stat.slot);

  const [idx, setIdx]       = useState(() => Math.floor(Math.random() * pool.length));
  const [selected, setSelected] = useState<number | null>(null);
  const [keyAnswer, setKeyAnswer] = useState<TVal | null>(null);
  const [streak, setStreak] = useState(0);
  const [done, setDone]     = useState(false);
  const [seen, setSeen]     = useState<Set<number>>(() => new Set([idx]));

  const question = pool[idx][lang];
  const isAnswered = selected !== null;
  const isCorrect  = selected === question.correctIndex;
  const isTruthTableHeavy = question.panel.headers.length >= 6 && question.panel.rows.length >= 8;

  const handleSelect = (i: number) => {
    if (isAnswered) return;
    setSelected(i);
    if (i === question.correctIndex) setStreak((s) => s + 1);
    else setStreak(0);
  };

  const handleNext = useCallback(() => {
    if (seen.size >= pool.length) { setDone(true); return; }
    let next = idx;
    while (seen.has(next)) next = Math.floor(Math.random() * pool.length);
    setSeen((s) => new Set([...s, next]));
    setIdx(next);
    setSelected(null);
    setKeyAnswer(null);
  }, [idx, pool.length, seen]);

  if (done) {
    return (
      <div className="rv-practice-panel">
        <div className="rv-practice-done">
          <CheckCircle size={32} className="rv-done-icon" />
          <p>{r.practiceDone}</p>
          <span className="rv-streak-label">{r.practiceStreakLabel}: {streak}</span>
          <button className="btn-primary" onClick={onClose}>{r.closePractice}</button>
        </div>
      </div>
    );
  }

  return (
    <div className="rv-practice-panel">
      <div className="rv-practice-header">
        <span className="rv-practice-title">{r.practiceFor}: {stat.topic}</span>
        <span className="rv-streak-pill">{r.practiceStreakLabel} {streak}</span>
        <button className="rv-close-btn" onClick={onClose}><X size={16} /></button>
      </div>

      <div className={`rv-practice-layout ${isTruthTableHeavy ? 'rv-practice-layout--table-heavy' : ''}`}>
        <div className="rv-practice-main">
          <p className="rv-practice-q">{question.question}</p>

          <div className="rv-practice-options">
            {question.options.map((opt, i) => {
              const isC = i === question.correctIndex;
              const isSel = i === selected;
              let cls = 'rv-opt';
              if (isAnswered) {
                if (isC)       cls += ' rv-opt--correct';
                else if (isSel) cls += ' rv-opt--wrong';
                else            cls += ' rv-opt--dim';
              } else {
                cls += ' rv-opt--idle';
              }
              return (
                <button key={i} className={cls} onClick={() => handleSelect(i)}>
                  <span className="rv-opt-letter">{String.fromCharCode(65 + i)}</span>
                  <span>{opt}</span>
                  {isAnswered && isC  && <CheckCircle size={15} className="rv-opt-icon rv-opt-icon--c" />}
                  {isAnswered && isSel && !isC && <XCircle size={15} className="rv-opt-icon rv-opt-icon--w" />}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className={`rv-verdict ${isCorrect ? 'rv-verdict--correct' : 'rv-verdict--wrong'}`}>
              <span>{isCorrect ? r.practiceCorrect : r.practiceIncorrect}</span>
              <p className="rv-practice-exp">{question.explanation}</p>
              <button className="btn-primary rv-next-btn" onClick={handleNext}>
                {r.practiceNext} <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        <div className="rv-practice-reasoning">
          <ReasoningPanel
            key={`${stat.slot}-${idx}`}
            panel={question.panel}
            keyAnswer={keyAnswer}
            onKeyAnswer={setKeyAnswer}
            isAnswered={isAnswered}
          />
        </div>
      </div>
    </div>
  );
};

/* ─── Review page ────────────────────────────────────────────── */
const Review: React.FC = () => {
  const { lang, t } = useLanguage();
  const r = t.review;
  const historyCopy = lang === 'ja'
    ? { show: '推論を見る', hide: '推論を隠す' }
    : { show: 'Show reasoning', hide: 'Hide reasoning' };

  const [mistakes, setMistakes] = useState(() => loadMistakes());
  const [practicing, setPracticing] = useState<WeaknessStat | null>(null);
  const [expandedHistory, setExpandedHistory] = useState<Set<number>>(() => new Set());

  const weakness = computeWeakness(mistakes);
  const totalMistakes = mistakes.length;
  const topicCount = weakness.length;
  const maxCount = weakness[0]?.count ?? 1;

  const diffLabel = (d: WeaknessStat['difficulty']) =>
    d === 'easy' ? r.diffEasy : d === 'medium' ? r.diffMedium : r.diffHard;

  const handleRemoveSlot = (slot: number) => {
    removeMistakesForSlot(slot);
    setMistakes(loadMistakes());
  };

  const handleClearAll = () => {
    clearMistakes();
    setMistakes([]);
    setPracticing(null);
    setExpandedHistory(new Set());
  };

  const toggleHistoryReasoning = (index: number) => {
    setExpandedHistory((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  /* ── Empty state ── */
  if (totalMistakes === 0) {
    return (
      <div className="page-container review-page">
        <div className="rv-empty">
          <CheckCircle size={44} className="rv-empty-icon" />
          <h2>{r.noMistakesTitle}</h2>
          <p>{r.noMistakesBody}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container review-page">
      <div className="rv-page-header">
        <div>
          <h1 className="rv-title">{r.title}</h1>
          <p className="rv-subtitle">{r.subtitle}</p>
        </div>
        <button className="rv-clear-btn" onClick={handleClearAll}>
          <Trash2 size={14} /> {r.clearAll}
        </button>
      </div>

      {/* Summary row */}
      <div className="rv-summary-row">
        <div className="rv-summary-card">
          <span className="rv-summary-num">{totalMistakes}</span>
          <span className="rv-summary-label">{r.mistakesCount}</span>
        </div>
        <div className="rv-summary-card">
          <span className="rv-summary-num">{topicCount}</span>
          <span className="rv-summary-label">{r.topicsCount}</span>
        </div>
      </div>

      {/* Practice panel (inline) */}
      {practicing && (
        <PracticePanel stat={practicing} onClose={() => setPracticing(null)} />
      )}

      {/* Weak areas */}
      <section className="rv-section">
        <h2 className="rv-section-title">{r.weakAreasTitle}</h2>
        <div className="rv-weakness-list">
          {weakness.map((stat) => (
            <div key={stat.slot} className="rv-weakness-card">
              <div className="rv-weakness-top">
                <span className="rv-weakness-topic">{stat.topic}</span>
                <span className={`rv-diff-badge rv-diff-badge--${stat.difficulty}`}>
                  {diffLabel(stat.difficulty)}
                </span>
                <span className="rv-weakness-count">{stat.count}×</span>
              </div>
              <div className="rv-bar-track">
                <div
                  className="rv-bar-fill"
                  style={{ width: `${(stat.count / maxCount) * 100}%` }}
                />
              </div>
              <div className="rv-weakness-bottom">
                <p className="rv-recent-q">{stat.recentQuestion}</p>
                <div className="rv-weakness-actions">
                  <button
                    className="btn-primary rv-practice-btn"
                    onClick={() => setPracticing(stat)}
                  >
                    {r.practiceBtn}
                  </button>
                  <button
                    className="rv-remove-btn"
                    onClick={() => handleRemoveSlot(stat.slot)}
                    aria-label="Remove"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent mistake history */}
      <section className="rv-section">
        <h2 className="rv-section-title">{r.historyTitle}</h2>
        <div className="rv-history-list">
          {mistakes.slice(0, 12).map((m, i) => (
            (() => {
              const matchedQuestion = findQuestionForMistake(m, lang);
              const isExpanded = expandedHistory.has(i);

              return (
                <div key={i} className="rv-history-card">
                  <p className="rv-history-q">{m.questionText}</p>
                  <div className="rv-history-answers">
                    <span className="rv-ans rv-ans--wrong">
                      <XCircle size={12} /> {r.yourAnswer}: <em>{m.userAnswer}</em>
                    </span>
                    <span className="rv-ans rv-ans--correct">
                      <CheckCircle size={12} /> {r.correctAnswer}: <em>{m.correctAnswer}</em>
                    </span>
                  </div>
                  <div className="rv-history-footer">
                    <span className="rv-history-topic">{m.topic}</span>
                    {matchedQuestion && (
                      <button className="btn-secondary rv-history-reasoning-toggle" onClick={() => toggleHistoryReasoning(i)}>
                        {isExpanded ? historyCopy.hide : historyCopy.show}
                      </button>
                    )}
                  </div>
                  {matchedQuestion && isExpanded && (
                    <div className="rv-history-reasoning">
                      <ReasoningPanel
                        panel={matchedQuestion.panel}
                        keyAnswer={null}
                        isAnswered
                        interactive={false}
                      />
                    </div>
                  )}
                </div>
              );
            })()
          ))}
        </div>
      </section>
    </div>
  );
};

export default Review;
