import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Zap, Eye, TrendingUp, Layers } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useLevel } from '../store/LevelContext';
import { LEVELS } from '../store/levelStore';

const topicColors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

interface HomeArrivalState {
  levelArrival?: boolean;
}

const Home: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, t } = useLanguage();
  const { level, numLevels } = useLevel();
  const h = t.home;
  const [isLevelArrival, setIsLevelArrival] = React.useState(false);
  const [pressedCard, setPressedCard] = React.useState<string | null>(null);

  const levelDef = LEVELS[level - 1];
  const levelName = lang === 'ja' ? levelDef.nameJa : levelDef.nameEn;

  React.useEffect(() => {
    const state = location.state as HomeArrivalState | null;
    if (!state?.levelArrival) {
      setIsLevelArrival(false);
      return;
    }

    setIsLevelArrival(true);
    window.history.replaceState(null, '', location.pathname + location.search + location.hash);

    const timer = window.setTimeout(() => {
      setIsLevelArrival(false);
    }, 1100);

    return () => window.clearTimeout(timer);
  }, [location.hash, location.key, location.pathname, location.search, location.state]);

  const stats = [
    { label: h.stats.questions,   value: '35+', icon: <Zap    size={18} /> },
    { label: h.stats.visuals,     value: '10',  icon: <Eye    size={18} /> },
    { label: h.stats.topicAreas,  value: '6',   icon: <Layers size={18} /> },
  ];

  const pressHandlers = (cardId: string) => ({
    onPointerDown: () => setPressedCard(cardId),
    onPointerUp: () => setPressedCard((current) => (current === cardId ? null : current)),
    onPointerCancel: () => setPressedCard((current) => (current === cardId ? null : current)),
    onPointerLeave: () => setPressedCard((current) => (current === cardId ? null : current)),
  });

  return (
    <div className={`home-page ${isLevelArrival ? 'home-page--arrival' : ''}`}>
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-badge">{h.badge}</div>
        <h1 className="hero-title">
          {h.heroTitle1}<br />
          <span className="hero-accent">{h.heroTitle2}</span>
        </h1>
        <p className="hero-subtitle">{h.heroSubtitle}</p>
        <div className="hero-actions">
          <button className="btn-primary" onClick={() => navigate('/quiz')}>
            {h.startQuiz} <ArrowRight size={15} />
          </button>
          <button className="btn-secondary" onClick={() => navigate('/visual-lab')}>
            {h.exploreVisualLab}
          </button>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-grid">
        {/* Level card — clickable, navigates to Settings level selector */}
        <button
          className={`stat-card stat-card--level ${pressedCard === 'level' ? 'stat-card--pressed' : ''}`}
          onClick={() => navigate('/settings#level-select')}
          title={h.stats.levelCardHint}
          {...pressHandlers('level')}
        >
          <div className="stat-icon"><TrendingUp size={18} /></div>
          <div className="stat-level-number">
            {h.stats.levelPrefix} {level}
            <span className="stat-level-total"> / {numLevels}</span>
          </div>
          <div className="stat-level-name">{levelName}</div>
          <div className="stat-level-hint">{h.stats.levelCardHint}</div>
        </button>

        {stats.map((s) => (
          <div
            key={s.label}
            className={`stat-card ${pressedCard === s.label ? 'stat-card--pressed' : ''}`}
            {...pressHandlers(s.label)}
          >
            <div className="stat-icon">{s.icon}</div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </section>

      {/* Topics */}
      <section className="topics-section">
        <h2 className="section-title">{h.topicsHeading}</h2>
        <p className="section-subtitle">{h.topicsSubtitle}</p>
        <div className="topics-grid">
          {h.topics.map((topic, i) => (
            <div key={i} className="topic-card">
              <div
                className="topic-tag"
                style={{ color: topicColors[i], backgroundColor: `${topicColors[i]}18` }}
              >
                {topic.tag}
              </div>
              <h3 className="topic-title">{topic.title}</h3>
              <p className="topic-desc">{topic.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
