import React from 'react';
import { Moon } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { MoodScapeCanvas } from './components/MoodScapeCanvas';
import { Header } from './components/Header';
import { BottomPlayer } from './components/BottomPlayer';
import { AudioMixerPopover } from './components/AudioMixerPopover';
import { SleepTimerModal } from './components/SleepTimerModal';
import { StoryModal } from './components/StoryModal';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { StoriesPage } from './pages/StoriesPage';
import { DreamSoundsPage } from './pages/DreamSoundsPage';
import { MoodScapePage } from './pages/MoodScapePage';
import { MyLibraryPage } from './pages/MyLibraryPage';
import { GrandmasCornerPage } from './pages/GrandmasCornerPage';
import { DreamModePage } from './pages/DreamModePage';
import { DreamJournalPage } from './pages/DreamJournalPage';
import { AboutPage } from './pages/AboutPage';

const AppShell: React.FC = () => {
  const {
    activePage,
    activeMoodId,
    reducedMotion,
    minimalVisuals,
    sleepTimer,
    dismissRestingScreen,
    toastMessage,
  } = useApp();

  const renderPage = () => {
    switch (activePage) {
      case 'stories':
        return <StoriesPage />;
      case 'sounds':
        return <DreamSoundsPage />;
      case 'moodscape':
        return <MoodScapePage />;
      case 'library':
        return <MyLibraryPage />;
      case 'grandma':
        return <GrandmasCornerPage />;
      case 'dream-mode':
        return <DreamModePage />;
      case 'journal':
        return <DreamJournalPage />;
      case 'about':
        return <AboutPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="app-shell">
      <MoodScapeCanvas moodId={activeMoodId} reducedMotion={reducedMotion} minimalVisuals={minimalVisuals} />

      {activePage !== 'dream-mode' && <Header />}

      <main className="app-content">{renderPage()}</main>

      {activePage !== 'dream-mode' && <Footer />}

      <BottomPlayer />
      <AudioMixerPopover />
      <SleepTimerModal />
      <StoryModal />

      {/* Peaceful Sleep Timer Resting Screen */}
      {sleepTimer.isResting && (
        <div
          onClick={dismissRestingScreen}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(4, 3, 10, 0.96)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '24px',
            cursor: 'pointer',
          }}
        >
          <Moon size={44} style={{ color: 'var(--accent)', opacity: 0.72, marginBottom: '18px' }} />
          <h2 className="font-display" style={{ fontSize: '2rem', letterSpacing: '0.06em', marginBottom: '8px' }}>
            SWEET DREAMS
          </h2>
          <p className="font-tamil" style={{ color: 'var(--accent)', fontSize: '1.15rem', marginBottom: '16px' }}>
            இனிய கனவுகளுடன் அமைதியாகத் தூங்குங்கள்
          </p>
          <p style={{ color: 'var(--muted-text)', fontSize: '0.96rem' }}>
            Audio has gently stopped. Tap anywhere to return.
          </p>
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          style={{
            position: 'fixed',
            top: '22px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 110,
            padding: '9px 20px',
            borderRadius: '9999px',
            background: 'rgba(18, 13, 38, 0.92)',
            border: '1px solid var(--accent)',
            color: '#f5f2ff',
            fontSize: '0.94rem',
            boxShadow: '0 8px 28px rgba(0,0,0,0.5), 0 0 20px -6px var(--accent-glow)',
            backdropFilter: 'blur(12px)',
            pointerEvents: 'none',
          }}
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
