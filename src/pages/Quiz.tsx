import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, ChevronRight, ChevronLeft, RotateCcw, Trophy } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { TVal } from '../i18n/quizTypes';
import { questionBank, pickQuestionsForLevel } from '../i18n/questionBank';
import { getQuestionSupportOptions } from '../i18n/questionSupport';
import { recordMistake } from '../store/mistakeStore';
import { useLevel } from '../store/LevelContext';
import { useSound } from '../store/SoundContext';
import { LEVELS, NUM_LEVELS } from '../store/levelStore';
import { clearQuizSession, loadQuizSession, saveQuizSession, type QuizSessionSnapshot } from '../store/quizSessionStore';
import ReasoningPanel from '../components/ReasoningPanel';

/* ─── Per-question state ─────────────────────────────────── */
interface QRecord {
  selected: number | null;
  keyAnswer: TVal | null;
}

interface QuizMistakeCandidate {
  slot: number;
  questionText: string;
  correctAnswer: string;
  userAnswer: string;
  topic: string;
}

const NUM_SLOTS = 6;

/* ─── Quiz page ──────────────────────────────────────────── */
const Quiz: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const { level, setLevel } = useLevel();
  const { playCorrect, playWrong, playClick } = useSound();
  const ui = t.quiz.ui;
  const committedSessionRef = React.useRef(0);
  const shouldStartFresh = (location.state as { startFresh?: boolean } | null)?.startFresh === true;
  const initialSession = React.useMemo(() => (shouldStartFresh ? null : loadQuizSession()), [shouldStartFresh]);
  const restoringLevelRef = React.useRef<number | null>(initialSession?.level ?? null);

  const effectiveLevel = initialSession?.level ?? level;
  const def = LEVELS[effectiveLevel - 1];
  const levelName = lang === 'ja' ? def.nameJa : def.nameEn;
  const supportCopy = lang === 'ja'
    ? {
        button: 'これを分解して練習する',
        title: 'この問題の前提スキルを練習',
        body: '今のクイズはそのまま保持されます。理解を助ける関連ドリルを選んでください。',
      }
    : {
        button: 'Break this down',
        title: 'Practice the prerequisite skills',
        body: 'Your current quiz session will stay intact. Choose a related drill to strengthen what this question depends on.',
      };

  // Pick questions appropriate for the user's current skill level
  const [slotIndices, setSlotIndices] = useState<number[]>(() => initialSession?.questionIndices ?? pickQuestionsForLevel(level));
  const [sessionId, setSessionId] = useState(1);
  const [records,  setRecords]  = useState<QRecord[]>(() =>
    initialSession?.records ?? Array.from({ length: NUM_SLOTS }, () => ({ selected: null, keyAnswer: null }))
  );
  const [current, setCurrent]  = useState(initialSession?.current ?? 0);
  const [done,    setDone]     = useState(false);
  const [showSupportOptions, setShowSupportOptions] = useState(false);

  React.useEffect(() => {
    if (shouldStartFresh) {
      clearQuizSession();
    }
  }, [shouldStartFresh]);

  React.useEffect(() => {
    if (!initialSession || level === initialSession.level) {
      return;
    }
    setLevel(initialSession.level);
  }, [initialSession, level, setLevel]);

  // Sync state if global level changes while on this screen
  React.useEffect(() => {
    if (restoringLevelRef.current !== null) {
      if (level === restoringLevelRef.current) {
        restoringLevelRef.current = null;
      }
      return;
    }

    setSlotIndices(pickQuestionsForLevel(level));
    setSessionId((id) => id + 1);
    setRecords(Array.from({ length: NUM_SLOTS }, () => ({ selected: null, keyAnswer: null })));
    setCurrent(0);
    setDone(false);
  }, [level]);

  const questionRef = questionBank[slotIndices[current]];
  const questions = slotIndices.map((i) => questionBank[i][lang]);
  const question = questions[current];
  const record   = records[current];
  const isLast   = current === questions.length - 1;
  const isTruthTableHeavy = question.panel.headers.length >= 6 && question.panel.rows.length >= 8;
  const supportOptions = React.useMemo(
    () => getQuestionSupportOptions(lang, questionRef.slot, questionRef.supportOptionKeys),
    [lang, questionRef],
  );

  const phase: 'active' | 'answered' = record.selected !== null ? 'answered' : 'active';

  const score        = records.filter((r, i) => r.selected === questions[i].correctIndex).length;
  const answeredCount = records.filter((r) => r.selected !== null).length;

  const collectFinalMistakes = React.useCallback((): QuizMistakeCandidate[] => {
    return records.flatMap((r, i) => {
      const q = questions[i];
      const selected = r.selected;
      if (selected === null || selected === q.correctIndex) {
        return [];
      }

      return [{
        slot: slotIndices[i],
        questionText: q.question,
        correctAnswer: q.options[q.correctIndex],
        userAnswer: q.options[selected],
        topic: q.category,
      }];
    });
  }, [questions, records, slotIndices]);

  React.useEffect(() => {
    if (!done || committedSessionRef.current === sessionId) {
      return;
    }

    const mistakes = collectFinalMistakes();
    const timestampBase = Date.now();

    mistakes.forEach((entry, index) => {
      recordMistake({
        ...entry,
        lang,
        timestamp: timestampBase + index,
      });
    });

    committedSessionRef.current = sessionId;
  }, [collectFinalMistakes, done, lang, sessionId]);

  React.useEffect(() => {
    if (done || slotIndices.length === 0 || questions.length === 0) {
      return;
    }

    const snapshot: QuizSessionSnapshot = {
      version: 1,
      status: 'in_progress',
      lang,
      level,
      current,
      score,
      questionIndices: slotIndices,
      records,
      updatedAt: Date.now(),
    };

    saveQuizSession(snapshot);
  }, [current, done, level, questions.length, records, score, slotIndices]);

  React.useEffect(() => {
    if (done) {
      clearQuizSession();
    }
  }, [done]);

  React.useEffect(() => {
    setShowSupportOptions(false);
  }, [current, phase]);

  const handleSelect = (idx: number) => {
    setRecords((prev) =>
      prev.map((r, i) => (i === current ? { ...r, selected: idx } : r))
    );
    if (idx === question.correctIndex) {
      playCorrect();
    } else {
      playWrong();
    }
  };

  const handleKeyAnswer = (v: TVal) => {
    setRecords((prev) =>
      prev.map((r, i) => (i === current ? { ...r, keyAnswer: v } : r))
    );
  };

  const handleBack = () => {
    if (current > 0) setCurrent((c) => c - 1);
  };

  const handleNext = () => {
    playClick();
    if (isLast) setDone(true);
    else        setCurrent((c) => c + 1);
  };

  const handleRestart = () => {
    playClick();
    clearQuizSession();
    setSlotIndices(pickQuestionsForLevel(level));
    setSessionId((id) => id + 1);
    setRecords(Array.from({ length: NUM_SLOTS }, () => ({ selected: null, keyAnswer: null })));
    setCurrent(0);
    setDone(false);
  };

  const handleSupportNavigate = (topicIndex: number) => {
    playClick();
    navigate('/visual-lab', {
      state: {
        initialTopicIndex: topicIndex,
        fromQuizSupport: true,
      },
    });
  };

  /* ── Finish screen ─────────────────────────────────────── */
  if (done) {
    const results = records.map((r, i) => r.selected === questions[i].correctIndex);
    const pct     = Math.round((score / questions.length) * 100);

    return (
      <div className="quiz-finish">
        <div className="finish-card">
          <div className="finish-icon"><Trophy size={38} /></div>
          <h2 className="finish-title">{ui.finishTitle}</h2>
          <div className="finish-score">{score} / {questions.length}</div>
          <p className="finish-pct">
            {pct >= 80 ? ui.finishHigh : pct >= 60 ? ui.finishMid : ui.finishLow}
          </p>
          <div className="finish-dots">
            {results.map((r, i) => (
              <span key={i} className={`finish-dot ${r ? 'finish-dot--correct' : 'finish-dot--wrong'}`} />
            ))}
          </div>
          <button className="btn-primary" onClick={handleRestart}>
            <RotateCcw size={15} /> {ui.tryAgain}
          </button>
        </div>
      </div>
    );
  }

  /* ── Main quiz layout ──────────────────────────────────── */
  return (
    <div className={`quiz-page ${isTruthTableHeavy ? 'quiz-page--table-heavy' : ''}`}>

      {/* ── Left column: question + controls ── */}
      <div className="quiz-main">

        {/* Global Level Indicator Context */}
        <div className="quiz-level-banner">
          <span className="quiz-level-pill">Level {level} / {NUM_LEVELS}</span>
          <span className="quiz-level-name">{levelName}</span>
        </div>

        {/* Slim progress bar row — no back button here */}
        <div className="quiz-header">
          <span className="quiz-progress-label">
            {current + 1} / {questions.length}
          </span>
          <div className="quiz-progress-bar">
            <div
              className="quiz-progress-fill"
              style={{ width: `${(answeredCount / questions.length) * 100}%` }}
            />
          </div>
          <span className="quiz-score-pill">{ui.score} {score}</span>
        </div>

        {/* Question card */}
        <div className="question-card">
          <span className="question-category">{question.category}</span>
          <p className="question-text">{question.question}</p>

          <div className="options-list">
            {question.options.map((opt, idx) => {
              const isCorrect  = idx === question.correctIndex;
              const isSelected = idx === record.selected;
              let cls = 'option';
              if (phase === 'answered') {
                if (isCorrect)       cls += ' option--correct';
                else if (isSelected) cls += ' option--wrong';
                else                 cls += ' option--dim';
              } else {
                cls += ' option--default';
              }
              return (
                <button key={idx} className={cls} onClick={() => handleSelect(idx)}>
                  <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                  <span className="option-text">{opt}</span>
                  {phase === 'answered' && isCorrect && (
                    <CheckCircle size={17} className="option-icon option-icon--correct" />
                  )}
                  {phase === 'answered' && isSelected && !isCorrect && (
                    <XCircle size={17} className="option-icon option-icon--wrong" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Back button — always rendered when not on Q1, sits below the question card */}
        {current > 0 && (
          <div className="quiz-back-row">
            <button className="btn-quiz-back" onClick={handleBack}>
              <ChevronLeft size={15} /> {ui.back}
            </button>
          </div>
        )}

        {/* Explanation + Next — post-answer only */}
        {phase === 'answered' && (
          <div className="explanation-card">
            <div className="explanation-header">
              {record.selected === question.correctIndex ? (
                <span className="explanation-label explanation-label--correct">
                  <CheckCircle size={15} /> {ui.correct}
                </span>
              ) : (
                <span className="explanation-label explanation-label--wrong">
                  <XCircle size={15} /> {ui.incorrect}
                </span>
              )}
            </div>
            <p className="explanation-text">{question.explanation}</p>
            {supportOptions.length > 0 && (
              <div className="quiz-support">
                <button className="btn-secondary quiz-support-toggle" onClick={() => setShowSupportOptions((v) => !v)}>
                  {supportCopy.button}
                </button>
                {showSupportOptions && (
                  <div className="quiz-support-panel">
                    <div className="quiz-support-head">
                      <h3 className="quiz-support-title">{supportCopy.title}</h3>
                      <p className="quiz-support-body">{supportCopy.body}</p>
                    </div>
                    <div className="quiz-support-options">
                      {supportOptions.map((option) => (
                        <button
                          key={option.key}
                          className="quiz-support-option"
                          onClick={() => handleSupportNavigate(option.topicIndex)}
                        >
                          <span className="quiz-support-option-title">{option.title}</span>
                          <span className="quiz-support-option-copy">{option.description}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            <button className="btn-primary btn-next" onClick={handleNext}>
              {isLast ? ui.seeResults : ui.next} <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* ── Right column: reasoning panel ── */}
      <div className={`quiz-panel-outer ${isTruthTableHeavy ? 'quiz-panel-outer--table-heavy' : ''}`}>
        <ReasoningPanel
          key={current}
          panel={question.panel}
          keyAnswer={record.keyAnswer}
          onKeyAnswer={handleKeyAnswer}
          isAnswered={phase === 'answered'}
        />
      </div>

    </div>
  );
};

export default Quiz;
