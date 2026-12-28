import React, { useState, useEffect, useCallback } from 'react';
import { GameStateContext } from './GameStateContextCore';
import { SCREENS, MENU_ITEMS, SCREEN_CONFIGS } from '../data/gameConstants';
import { playSoundEffect, startRadioSynth, stopRadioSynth } from '../utils/audio';

const GTA_LAUNCH_TARGET_MS = new Date('2027-05-26T00:00:00Z').getTime();

function computeCountdown() {
  const diff = Math.max(0, GTA_LAUNCH_TARGET_MS - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, mins, secs };
}

function computeIstTime() {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '16:20';
  }
}

export function GameStateProvider({ children }) {
  // Global View Mode ('editorial' vs 'gta')
  const [viewMode, setViewModeState] = useState(() => {
    try {
      const stored = localStorage.getItem('portfolio_view_mode');
      return stored === 'gta' || stored === 'editorial' ? stored : 'editorial';
    } catch {
      return 'editorial';
    }
  });

  const [currentScreen, setCurrentScreen] = useState(SCREENS.MENU);
  const [selectedMenuIndex, setSelectedMenuIndex] = useState(0);

  // Audio state with local storage persistence
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      const stored = localStorage.getItem('gta_sound_enabled');
      return stored !== null ? stored === 'true' : true;
    } catch {
      return true;
    }
  });

  const [radioPlaying, setRadioPlaying] = useState(false);
  const [radioStation, setRadioStation] = useState('98.4 FLASH FM');
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [activeModalProject, setActiveModalProject] = useState(null);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);

  const setViewMode = useCallback((mode) => {
    setViewModeState(mode);
    setActiveModalProject(null);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
    try {
      localStorage.setItem('portfolio_view_mode', mode);
    } catch {}
    if (mode === 'editorial') {
      stopRadioSynth();
      setRadioPlaying(false);
    }
  }, []);

  const toggleViewMode = useCallback(() => {
    setActiveModalProject(null);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
    }
    setViewModeState((prev) => {
      const next = prev === 'editorial' ? 'gta' : 'editorial';
      try {
        localStorage.setItem('portfolio_view_mode', next);
      } catch {}
      if (next === 'editorial') {
        stopRadioSynth();
        setRadioPlaying(false);
      }
      return next;
    });
  }, []);

  // Play sound effect ONLY when in GTA mode (unless force=true for explicit GTA launch)
  const playSfx = useCallback(
    (type = 'select', force = false) => {
      if (!soundEnabled) return;
      if (viewMode !== 'gta' && !force) return;
      playSoundEffect(type);
    },
    [soundEnabled, viewMode]
  );

  // Toggle master sound ON / OFF
  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('gta_sound_enabled', String(next));
      } catch {}
      if (next) {
        playSoundEffect('toggle');
      } else {
        stopRadioSynth();
        setRadioPlaying(false);
      }
      return next;
    });
  }, []);

  const openResumeModal = useCallback(() => {
    setIsResumeModalOpen(true);
  }, []);

  const closeResumeModal = useCallback(() => {
    setIsResumeModalOpen(false);
  }, []);

  // Radio Synth audio synchronization (GTA mode only)
  useEffect(() => {
    if (viewMode === 'gta' && radioPlaying && soundEnabled) {
      startRadioSynth();
    } else {
      stopRadioSynth();
    }
    return () => {
      stopRadioSynth();
    };
  }, [viewMode, radioPlaying, soundEnabled]);

  // Navigate to screen
  const navigateTo = useCallback(
    (screen) => {
      playSfx('select');
      setCurrentScreen(screen);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [playSfx]
  );

  const goBackToMenu = useCallback(() => {
    playSfx('back');
    setCurrentScreen(SCREENS.MENU);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [playSfx]);

  // Keyboard navigation (Active in GTA Mode only)
  useEffect(() => {
    if (viewMode !== 'gta') return;

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) {
        if (e.key === 'Escape') {
          e.target.blur();
        }
        return;
      }

      // If another nested GTA modal handled Escape, respect defaultPrevented
      if (e.defaultPrevented) return;

      // Toggle sound with 'M' key (Mute / Unmute)
      if (e.key === 'm' || e.key === 'M') {
        if (!activeModalProject && !isResumeModalOpen) {
          toggleSound();
          return;
        }
      }

      if (activeModalProject || isResumeModalOpen) {
        if (e.key === 'Escape') {
          setActiveModalProject(null);
          setIsResumeModalOpen(false);
        }
        return;
      }

      if (currentScreen === SCREENS.MENU) {
        const totalItems = MENU_ITEMS.length + 2;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          playSfx('hover');
          setSelectedMenuIndex((prev) => (prev + 1) % totalItems);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          playSfx('hover');
          setSelectedMenuIndex((prev) => (prev - 1 + totalItems) % totalItems);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          if (selectedMenuIndex === 0) {
            navigateTo(SCREENS.ABOUT);
          } else if (selectedMenuIndex <= MENU_ITEMS.length) {
            const item = MENU_ITEMS[selectedMenuIndex - 1];
            navigateTo(item.screen);
          } else {
            playSfx('back');
            setViewMode('editorial');
          }
        }
      } else {
        if (e.key === 'Escape' || e.key === 'Backspace') {
          e.preventDefault();
          goBackToMenu();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    viewMode,
    currentScreen,
    selectedMenuIndex,
    activeModalProject,
    isResumeModalOpen,
    navigateTo,
    goBackToMenu,
    playSfx,
    toggleSound,
    setViewMode,
  ]);

  // Live IST Clock & Countdown (run 1-second timer ONLY while in GTA mode!)
  const [timeString, setTimeString] = useState(computeIstTime);
  const [countdown, setCountdown] = useState(computeCountdown);

  useEffect(() => {
    if (viewMode !== 'gta') return;

    const tick = () => {
      setTimeString(computeIstTime());
      setCountdown(computeCountdown());
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [viewMode]);

  const config = SCREEN_CONFIGS[currentScreen] || SCREEN_CONFIGS[SCREENS.MENU];

  return (
    <GameStateContext.Provider
      value={{
        viewMode,
        setViewMode,
        toggleViewMode,
        currentScreen,
        setCurrentScreen,
        navigateTo,
        goBackToMenu,
        config,
        selectedMenuIndex,
        setSelectedMenuIndex,
        soundEnabled,
        setSoundEnabled,
        toggleSound,
        radioPlaying,
        setRadioPlaying,
        radioStation,
        setRadioStation,
        timeString,
        countdown,
        selectedProjectIndex,
        setSelectedProjectIndex,
        activeModalProject,
        setActiveModalProject,
        isResumeModalOpen,
        setIsResumeModalOpen,
        openResumeModal,
        closeResumeModal,
        playSfx,
      }}
    >
      {children}
    </GameStateContext.Provider>
  );
}
