import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';

import LandingPage from './pages/LandingPage';
import ConfigPage from './pages/ConfigPage';
import TimerPage from './pages/TimerPage';
import CompletionPage from './pages/CompletionPage';
import { importSteps, readSavedSteps } from './sequence/sequence';
import { back, pause, read, resume, skip, start } from './session/session';

const STORAGE_KEY = 'crontask_activities';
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
  const [notice, setNotice] = useState(null);
  const [session, setSession] = useState(null);
  // Hora da última leitura. O tique só a atualiza; quem conta o tempo é a sessão.
  const [now, setNow] = useState(() => Date.now());

  const reading = session && read(session, now);
  const isCompleted = reading?.phase === 'completed';
  const isRunning = reading !== null && !isCompleted && !reading.isPaused;

  // Precisa vir antes do efeito que grava a sequência por cima dos dados estragados.
  useEffect(() => {
    if (damagedCopy) localStorage.setItem(DAMAGED_COPY_KEY, JSON.stringify(damagedCopy));
    else localStorage.removeItem(DAMAGED_COPY_KEY);
  }, [damagedCopy]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
  }, [activities]);

  const addActivity = (name, durationSeconds, bothSides = false, addInterval = false, intervalSeconds = 5) => {
    const list = [];
    const duration = parseFloat(durationSeconds);
    const breakDuration = parseFloat(intervalSeconds);

    if (bothSides) {
      list.push({
        id: `${Date.now()}-r`,
        name: `${name} (Direito)`,
        durationSeconds: duration
      });
      if (addInterval) {
        list.push({
          id: `${Date.now()}-ri`,
          name: `Descanso`,
          durationSeconds: breakDuration,
          isBreak: true
        });
      }
      list.push({
        id: `${Date.now()}-l`,
        name: `${name} (Esquerdo)`,
        durationSeconds: duration
      });
      if (addInterval) {
        list.push({
          id: `${Date.now()}-li`,
          name: `Descanso`,
          durationSeconds: breakDuration,
          isBreak: true
        });
      }
    } else {
      list.push({
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name,
        durationSeconds: duration
      });
      if (addInterval) {
        list.push({
          id: `${Date.now()}-i`,
          name: `Descanso`,
          durationSeconds: breakDuration,
          isBreak: true
        });
      }
    }
    setActivities(prev => [...prev, ...list]);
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
    const startedAt = Date.now();
    setSession(start(activities, startedAt));
    setNow(startedAt);
    setView('timer');
  };

  const togglePause = () => {
    updateSession((current, at) => (read(current, at).isPaused ? resume(current, at) : pause(current, at)));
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
              onAdd={addActivity}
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
