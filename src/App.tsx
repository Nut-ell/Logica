import React from 'react';
import { BrowserRouter, Routes, Route, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Brain, BookOpen, Presentation, History, Settings as SettingsIcon } from 'lucide-react';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { LevelProvider, useLevel } from './store/LevelContext';
import { SoundProvider, useSound } from './store/SoundContext';
import { LEVELS } from './store/levelStore';
import Atmosphere from './components/Atmosphere';
import { ConfirmProvider, useConfirm } from './components/ConfirmProvider';
import Home from './pages/Home';
import Quiz from './pages/Quiz';
import VisualLab from './pages/VisualLab';
import Review from './pages/Review';
import Settings from './pages/Settings';
import { clearQuizSession, loadQuizSession, quitQuizSession } from './store/quizSessionStore';

/* ── Overlay for Level Changes ── */
const LevelChangeOverlay: React.FC = () => {
  const { lang } = useLanguage();
  const { level } = useLevel();
  const prevLevelRef = React.useRef(level);
  const hideTimerRef = React.useRef<number | null>(null);
  const [visibleLevel, setVisibleLevel] = React.useState(level);
  const [show, setShow] = React.useState(false);

  React.useEffect(() => {
    if (prevLevelRef.current === level) {
      return;
    }

    prevLevelRef.current = level;
    setVisibleLevel(level);
    setShow(false);

    const frame = window.requestAnimationFrame(() => {
      setShow(true);

      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }

      hideTimerRef.current = window.setTimeout(() => {
        setShow(false);
        hideTimerRef.current = null;
      }, 2400);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [level]);

  React.useEffect(() => {
    return () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
      }
    };
  }, []);

  if (!show) return null;

  const def = LEVELS[visibleLevel - 1];
  const name = lang === 'ja' ? def.nameJa : def.nameEn;

  return (
    <div className="lvl-overlay-backdrop">
      <div className="lvl-overlay-card">
        <div className="lvl-shimmer" />
        <div className="lvl-overlay-content">
          <span className="lvl-overlay-badge">Level {visibleLevel}</span>
          <h2 className="lvl-overlay-title">{name}</h2>
        </div>
      </div>
    </div>
  );
};

type LaunchStep = 'opening' | 'resume' | 'ready';

const OpeningFlow: React.FC = () => {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const { playClick } = useSound();
  const [step, setStep] = React.useState<LaunchStep>('opening');
  const hasSession = React.useMemo(() => loadQuizSession() !== null, []);

  const copy = lang === 'ja'
    ? {
        app: 'LOGICA',
        introTitle: 'Welcome to Logica',
        introBody: '論理的思考を研ぎ澄ますための、静寂な環境。',
        introAction: 'システムを起動',
        resumeTitle: 'セッションが検出されました',
        resumeBody: '進行中の論理セッションが存在します。',
        resumeMeta: '状態を復元するか、新しく開始するかを選択してください。',
        continueLabel: 'セッションを復元',
        freshLabel: '新しく開始',
      }
    : {
        app: 'LOGICA',
        introTitle: 'Welcome to Logica',
        introBody: 'A quiet environment for sharpening your reasoning.',
        introAction: 'Initialize System',
        resumeTitle: 'Session Detected',
        resumeBody: 'An active reasoning session is currently in progress.',
        resumeMeta: 'Restore previous state or instantiate a new session.',
        continueLabel: 'Restore Session',
        freshLabel: 'Initialize New',
      };

  const handleEnter = () => {
    playClick();
    if (hasSession) {
      setStep('resume');
      return;
    }

    navigate('/', { replace: true });
    setStep('ready');
  };

  const handleResume = () => {
    playClick();
    setStep('ready');
    navigate('/quiz', { replace: true });
  };

  const handleStartFresh = () => {
    playClick();
    clearQuizSession();
    setStep('ready');
    navigate('/', { replace: true });
  };

  if (step === 'ready') {
    return <Shell />;
  }

  return (
    <div className="launch-gate">
      <Atmosphere />
      <div className={`launch-card ${step === 'resume' ? 'launch-card--resume' : ''}`}>
        <div className="launch-eyebrow">{copy.app}</div>
        {step === 'opening' ? (
          <div className="launch-content launch-content--opening">
            <h1 className="launch-title">{copy.introTitle}</h1>
            <p className="launch-body">{copy.introBody}</p>
            <div className="launch-actions">
              <button className="btn-launch-primary" onClick={handleEnter}>
                <span className="btn-launch-glow" />
                <span className="btn-launch-text">{copy.introAction}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="launch-content launch-content--resume">
            <h1 className="launch-title">{copy.resumeTitle}</h1>
            <p className="launch-body">{copy.resumeBody}</p>
            <p className="launch-meta">{copy.resumeMeta}</p>
            <div className="launch-actions">
              <button className="btn-launch-primary" onClick={handleResume}>
                <span className="btn-launch-glow" />
                <span className="btn-launch-text">{copy.continueLabel}</span>
              </button>
              <button className="btn-launch-secondary" onClick={handleStartFresh}>
                {copy.freshLabel}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Sidebar + shell — lives inside LanguageProvider ── */
const Shell: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { lang, setLang, t } = useLanguage();
  const { playClick } = useSound();
  const confirm = useConfirm();

  const confirmQuitMessage = lang === 'ja'
    ? 'このクイズを終了して移動しますか？終了するとこのセッションは再開できませんが、間違えた問題の復習データは保持されます。'
    : 'Do you want to leave this quiz? This session will end and will not be resumable, but your mistake and review data will be kept.';

  const handleNavClick = (to: string) => async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (location.pathname === '/quiz' && to !== '/quiz' && loadQuizSession()) {
      e.preventDefault();

      const shouldQuit = await confirm({
        title: lang === 'ja' ? 'このクイズを終了しますか？' : 'Leave this quiz?',
        message: confirmQuitMessage,
        confirmLabel: lang === 'ja' ? 'クイズを終了' : 'Leave quiz',
        cancelLabel: lang === 'ja' ? 'クイズを続ける' : 'Stay in quiz',
        tone: 'danger',
      });

      if (!shouldQuit) {
        return;
      }

      playClick();
      quitQuizSession();
      navigate(to);
      return;
    }

    playClick();
  };

  return (
    <div className="app-container">
      <Atmosphere />
      <aside className="sidebar">
        <h2>
          <Brain size={26} />
          Logica
        </h2>

        <nav>
          <NavLink to="/"           onClick={handleNavClick('/')} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <BookOpen   size={18} /> {t.nav.home}
          </NavLink>
          <NavLink to="/quiz"       onClick={handleNavClick('/quiz')} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Brain      size={18} /> {t.nav.quiz}
          </NavLink>
          <NavLink to="/visual-lab" onClick={handleNavClick('/visual-lab')} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Presentation size={18} /> {t.nav.visualLab}
          </NavLink>
          <NavLink to="/review"     onClick={handleNavClick('/review')} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <History    size={18} /> {t.nav.review}
          </NavLink>
          <NavLink to="/settings"   onClick={handleNavClick('/settings')} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <SettingsIcon size={18} /> {t.nav.settings}
          </NavLink>
        </nav>

        {/* Language toggle — pinned to the sidebar footer */}
        <div className="lang-toggle">
          <button
            className={`lang-btn ${lang === 'en' ? 'lang-btn--active' : ''}`}
            onClick={() => { playClick(); setLang('en'); }}
          >
            EN
          </button>
          <button
            className={`lang-btn ${lang === 'ja' ? 'lang-btn--active' : ''}`}
            onClick={() => { playClick(); setLang('ja'); }}
          >
            日本語
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/"           element={<Home />} />
          <Route path="/quiz"       element={<Quiz />} />
          <Route path="/visual-lab" element={<VisualLab />} />
          <Route path="/review"     element={<Review />} />
          <Route path="/settings"   element={<Settings />} />
        </Routes>
      </main>

      <LevelChangeOverlay />
    </div>
  );
};

const App: React.FC = () => (
  <SoundProvider>
    <LevelProvider>
      <LanguageProvider>
        <ConfirmProvider>
          <BrowserRouter>
            <OpeningFlow />
          </BrowserRouter>
        </ConfirmProvider>
      </LanguageProvider>
    </LevelProvider>
  </SoundProvider>
);

export default App;
