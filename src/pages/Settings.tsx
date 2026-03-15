import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useConfirm } from '../components/ConfirmProvider';
import { LEVELS, NUM_LEVELS } from '../store/levelStore';
import { useLevel } from '../store/LevelContext';
import { useSound } from '../store/SoundContext';
import { clearQuizSession, hasResumableQuizSession } from '../store/quizSessionStore';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const { lang, t } = useLanguage();
  const confirm = useConfirm();
  const s = t.settings;
  const { level: current, setLevel } = useLevel();
  const { enabled: soundEnabled, setEnabled: setSoundEnabled, playLevelUp, playClick } = useSound();

  const handleSelect = async (n: number) => {
    if (n === current) return;

    if (hasResumableQuizSession()) {
      const confirmMessage = lang === 'ja'
        ? 'レベルを変更すると、進行中のクイズは新しいレベル用にリセットされます。変更しますか？'
        : 'Changing the level will restart the current quiz for the new level. Do you want to continue?';

      const shouldChange = await confirm({
        title: lang === 'ja' ? 'レベルを変更しますか？' : 'Change the level?',
        message: confirmMessage,
        confirmLabel: lang === 'ja' ? '変更する' : 'Change level',
        cancelLabel: lang === 'ja' ? '戻る' : 'Keep current level',
      });

      if (!shouldChange) {
        return;
      }

      clearQuizSession();
    }

    playLevelUp();
    setLevel(n);
    // Let the level confirmation land before the Home screen eases in underneath it.
    setTimeout(() => {
      navigate('/', {
        state: {
          levelArrival: true,
          level: n,
          triggeredAt: Date.now(),
        },
      });
    }, 1750);
  };

  const def = LEVELS[current - 1];

  return (
    <div className="page-container settings-page">
      <h1 className="rv-title">{s.title}</h1>
      <p className="rv-subtitle">{s.subtitle}</p>

      {/* Current level banner */}
      <div className="sl-banner">
        <div className="sl-banner-left">
          <span className="sl-banner-num">{current}</span>
          <div>
            <div className="sl-banner-name">
              {lang === 'ja' ? def.nameJa : def.nameEn}
            </div>
            <div className="sl-banner-tagline">
              {lang === 'ja' ? def.taglineJa : def.taglineEn}
            </div>
          </div>
        </div>
        <CheckCircle size={22} className="sl-banner-check" />
      </div>

      {/* Sound Toggle */}
      <div className="sl-section" style={{ marginTop: '2rem' }}>
        <h2 className="rv-section-title">Audio</h2>
        <div className="sl-grid" style={{ gridTemplateColumns: '1fr', maxWidth: '300px' }}>
          <button 
            className={`sl-card ${soundEnabled ? 'sl-card--active' : ''}`}
            onClick={() => { playClick(); setSoundEnabled(!soundEnabled); }}
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <span style={{ fontWeight: 600 }}>Enable UI Sounds</span>
            {soundEnabled && <CheckCircle size={18} className="sl-card-check" style={{ position: 'static' }} />}
          </button>
        </div>
      </div>

      {/* Level grid */}
      <div className="sl-section" id="level-select">
        <h2 className="rv-section-title">{s.levelHeading}</h2>
        <p className="sl-hint">{s.levelSubtitle}</p>

        <div className="sl-grid">
          {Array.from({ length: NUM_LEVELS }, (_, i) => i + 1).map((n) => {
            const d = LEVELS[n - 1];
            const isActive = n === current;
            const concepts = lang === 'ja' ? d.conceptsJa : d.conceptsEn;
            const name = lang === 'ja' ? d.nameJa : d.nameEn;
            return (
              <button
                key={n}
                className={`sl-card ${isActive ? 'sl-card--active' : ''}`}
                onClick={() => handleSelect(n)}
              >
                <div className="sl-card-top">
                  <span className="sl-card-num">{n}</span>
                  <span className="sl-card-name">{name}</span>
                  {isActive && <CheckCircle size={14} className="sl-card-check" />}
                </div>
                <div className="sl-card-concepts">
                  <span className="sl-concepts-label">{s.levelConcepts}:</span>
                  <span className="sl-concepts-list">{concepts.join(' · ')}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Settings;
