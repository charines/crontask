import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';

import LandingPage from './pages/LandingPage';
import ConfigPage from './pages/ConfigPage';
import TimerPage from './pages/TimerPage';
import CompletionPage from './pages/CompletionPage';
import { createSteps, importSteps, readSavedSteps } from './sequence/sequence';
import { back, pause, read, resume, skip, start } from './session/session';
import { readSetting } from './settings';
import { enableSound, playSound } from './sound';
import { useScreenWakeLock } from './useScreenWakeLock';
import { useSessionCues } from './useSessionCues';
import { vibrate } from './vibration';

const STORAGE_KEY = 'crontask_activities';
const SOUND_KEY = 'crontask_sound';
const DAMAGED_COPY_KEY = 'crontask_damaged_copy';
const TICK_MS = 200;

function loadSaved() {
  const content = localStorage.getItem(STORAGE_KEY);
  const { steps, errors } = readSavedSteps(content);
  return { steps, damagedCopy: errors.length > 0 ? { content, errors } : loadDamagedCopy() };
}

function loadDamagedCopy() {
  try {
    const { content, errors } = JSON.parse(localStorage.getItem(DAMAGED_COPY_KEY));
    return typeof content === 'string' && Array.isArray(errors) ? { content, errors } : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [view, setView] = useState('landing'); // 'landing', 'config' or 'timer'
  const [loaded] = useState(loadSaved);
  const [activities, setActivities] = useState(loaded.steps);
  const [damagedCopy, setDamagedCopy] = useState(loaded.damagedCopy);
  const [isSoundOn, setIsSoundOn] = useState(() => readSetting(SOUND_KEY, true, value => typeof value === 'boolean'));
  const [notice, setNotice] = useState(null);
  const [session, setSession] = useState(null);
  // Hora da última leitura. O tique só a atualiza; quem conta o tempo é a sessão.
  const [now, setNow] = useState(() => Date.now());

  const reading = session && read(session, now);
  const isCompleted = reading?.phase === 'completed';
  const isRunning = reading !== null && !isCompleted && !reading.isPaused;

  useScreenWakeLock(isRunning);
  useSessionCues(session, now, cue => {
    if (isSoundOn) playSound(cue);
    vibrate(cue);
  });

  // Precisa vir antes do efeito que grava a sequência por cima dos dados estragados.
  useEffect(() => {
    if (damagedCopy) localStorage.setItem(DAMAGED_COPY_KEY, JSON.stringify(damagedCopy));
    else localStorage.removeItem(DAMAGED_COPY_KEY);
  }, [damagedCopy]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
  }, [activities]);

  const addSteps = (form) => {
    const { steps, errors } = createSteps(form);
    if (errors.length > 0) {
      setNotice({ title: 'Etapa não adicionada', lines: errors });
      return false;
    }
    setNotice(null);
    setActivities(prev => [...prev, ...steps]);
    return true;
  };

  const importActivities = (text) => {
    const { steps, errors } = importSteps(text);
    if (errors.length > 0) {
      setNotice({ title: 'Arquivo não importado', lines: errors });
      return;
    }
    setNotice(null);
    if (activities.length > 0 && !window.confirm('Substituir a sequência atual?')) return;
    setActivities(steps);
  };

  const deleteActivity = (id) => {
    setActivities(activities.filter(a => a.id !== id));
  };

  const moveActivity = (id, direction) => {
    const index = activities.findIndex(a => a.id === id);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === activities.length - 1) return;

    const newActivities = [...activities];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newActivities[index], newActivities[targetIndex]] = [newActivities[targetIndex], newActivities[index]];
    setActivities(newActivities);
  };

  const clearAll = () => {
    if (window.confirm('Limpar todas as etapas?')) {
      setActivities([]);
    }
  };

  const updateSession = (change) => {
    const clickedAt = Date.now();
    // Na animação de saída, os botões ainda respondem e já não há sessão.
    setSession(current => current && change(current, clickedAt));
    setNow(clickedAt);
  };

  const startSequence = () => {
    if (activities.length === 0) return;
    if (isSoundOn) enableSound();
    const startedAt = Date.now();
    setSession(start(activities, startedAt));
    setNow(startedAt);
    setView('timer');
  };

  const togglePause = () => {
    updateSession((current, at) => (read(current, at).isPaused ? resume(current, at) : pause(current, at)));
  };

  const toggleSound = () => {
    if (!isSoundOn) enableSound();
    localStorage.setItem(SOUND_KEY, JSON.stringify(!isSoundOn));
    setIsSoundOn(!isSoundOn);
  };

  const goToConfig = () => {
    setView('config');
  };

  const goToLanding = () => {
    setView('landing');
  };

  const quitTimer = () => {
    setSession(null);
    setView('config');
  };

  useEffect(() => {
    if (!isRunning) return;
    const refresh = () => setNow(Date.now());
    const interval = setInterval(refresh, TICK_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [isRunning]);

  return (
    <div className="bg-[#0a0f0d] min-h-screen text-white font-display flex flex-col items-center selection:bg-primary selection:text-background-dark">
      <div className="w-full max-w-md bg-background-dark shadow-2xl relative min-h-screen flex flex-col border-x border-white/5 mx-auto overflow-hidden">
        <AnimatePresence mode="wait">
          {view === 'landing' ? (
            <LandingPage 
              key="landing" 
              onGetStarted={goToConfig} 
              onStartSequence={startSequence}
              hasActivities={activities.length > 0}
            />
          ) : view === 'config' ? (
            <ConfigPage
              key="config"
              activities={activities}
              onAdd={addSteps}
              onDelete={deleteActivity}
              onMove={moveActivity}
              onClear={clearAll}
              onStart={startSequence}
              onBack={goToLanding}
              onImport={importActivities}
              notice={notice}
              damagedCopy={damagedCopy}
              onDiscardCopy={() => setDamagedCopy(null)}
              onCloseNotice={() => setNotice(null)}
            />
          ) : isCompleted ? (
            <CompletionPage
              key="completion"
              stepCount={session.steps.length}
              onRepeat={startSequence}
              onBack={quitTimer}
            />
          ) : (
            <TimerPage
              key="timer"
              steps={session.steps}
              reading={reading}
              onTogglePause={togglePause}
              isSoundOn={isSoundOn}
              onToggleSound={toggleSound}
              onClose={quitTimer}
              onSkip={() => updateSession(skip)}
              onStepBack={() => updateSession(back)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
