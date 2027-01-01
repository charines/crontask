import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';

import LandingPage from './pages/LandingPage';
import ConfigPage from './pages/ConfigPage';
import TimerPage from './pages/TimerPage';
import AboutPage from './pages/AboutPage';
import CompletionPage from './pages/CompletionPage';
import NotFoundPage from './pages/NotFoundPage';
import SuggestionPage from './pages/SuggestionPage';
import SuggestionsPage from './pages/SuggestionsPage';
import Notice from './components/Notice';
import Shell from './components/Shell';
import { downloadText } from './download';
import {
  addSequence,
  DEFAULT_NAME,
  exportLibrary,
  importSequences,
  markUsed,
  readLibrary,
  removeSequence,
  renameSequence,
  updateSteps
} from './library/library';
import { changeStep, createSteps } from './sequence/sequence';
import { back, pause, read, resume, skip, start } from './session/session';
import { readSetting } from './settings';
import { readStored, removeStored, writeStored } from './storage';
import { pageAt } from './site/pages';
import { enableSound, playSound } from './sound';
import { DEFAULT_REST_SECONDS, joinedName, joinSuggestions, MAX_REST_SECONDS, suggestionOf } from './suggestions/suggestions';
import { useScreenWakeLock } from './useScreenWakeLock';
import { useSessionCues } from './useSessionCues';
import { vibrate } from './vibration';

const LIBRARY_KEY = 'crontask_sequences';
// Sequência única das versões anteriores, levada para a lista ao abrir.
const LEGACY_KEY = 'crontask_activities';
const SOUND_KEY = 'crontask_sound';
const DAMAGED_COPY_KEY = 'crontask_damaged_copy';
const SUGGESTION_REST_KEY = 'crontask_suggestion_rest';
const TICK_MS = 200;
// Uma sequência tem poucos KB; acima disso, o arquivo não veio do app e não caberia no aparelho.
const MAX_FILE_BYTES = 1024 * 1024;
// O que impede de salvar, e o que dizer à pessoa.
const SAVE_PROBLEMS = {
  copy: [
    'Falta espaço para guardar a cópia dos dados antigos.',
    'Baixe a cópia e toque em “Descartar cópia” para voltar a salvar.'
  ],
  list: [
    'O navegador está sem espaço ou não deixa o site guardar dados.',
    'O que você mudar agora se perde ao fechar. Para não perder, salve as sequências em arquivo.'
  ]
};

async function readFile(file) {
  if (file.size > MAX_FILE_BYTES) return { sequences: [], errors: ['O arquivo passa de 1 MB'] };
  try {
    return importSequences(await file.text(), file.name);
  } catch {
    return { sequences: [], errors: ['Não deu para ler o arquivo'] };
  }
}

function loadSaved() {
  const saved = readStored(LIBRARY_KEY);
  const legacy = readStored(LEGACY_KEY);
  const { library, errors } = readLibrary(saved, legacy);
  return { library, damagedCopy: errors.length > 0 ? { content: saved ?? legacy, errors } : loadDamagedCopy() };
}

function loadDamagedCopy() {
  try {
    const { content, errors } = JSON.parse(readStored(DAMAGED_COPY_KEY));
    return typeof content === 'string' && Array.isArray(errors) ? { content, errors } : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [page, setPage] = useState(() => pageAt(window.location.pathname));
  // 'config' ou 'timer', por cima da página: editar e treinar não têm endereço.
  const [task, setTask] = useState(null);
  const view = task ?? page.view;
  const [loaded] = useState(loadSaved);
  const [library, setLibrary] = useState(loaded.library);
  const [openId, setOpenId] = useState(null);
  const [suggestionRest, setSuggestionRest] = useState(
    () => readSetting(SUGGESTION_REST_KEY, DEFAULT_REST_SECONDS, value => Number.isInteger(value) && value >= 0 && value <= MAX_REST_SECONDS)
  );
  // As sugestões marcadas para juntar, na ordem. Não ficam salvas.
  const [chosen, setChosen] = useState([]);
  const [damagedCopy, setDamagedCopy] = useState(loaded.damagedCopy);
  // Uma das chaves de SAVE_PROBLEMS, ou null com tudo salvo.
  const [saveProblem, setSaveProblem] = useState(null);
  const [isSoundOn, setIsSoundOn] = useState(() => readSetting(SOUND_KEY, true, value => typeof value === 'boolean'));
  const [notice, setNotice] = useState(null);
  const [session, setSession] = useState(null);
  // Hora da última leitura. O tique só a atualiza; quem conta o tempo é a sessão.
  const [now, setNow] = useState(() => Date.now());

  const openSequence = library.find(sequence => sequence.id === openId);
  const activities = openSequence?.steps ?? [];
  const setActivities = (update) => setLibrary(current => updateSteps(current, openId, update));

  const reading = session && read(session, now);
  const isCompleted = reading?.phase === 'completed';
  const isRunning = reading !== null && !isCompleted && !reading.isPaused;

  useScreenWakeLock(isRunning);
  useSessionCues(session, now, cue => {
    if (isSoundOn) playSound(cue);
    vibrate(cue);
  });

  useEffect(() => {
    const save = () => {
      // Sem a cópia guardada, gravar a lista apagaria o único original dos dados estragados.
      if (damagedCopy && !writeStored(DAMAGED_COPY_KEY, JSON.stringify(damagedCopy))) return 'copy';
      if (!writeStored(LIBRARY_KEY, JSON.stringify(library))) return 'list';
      // Só depois de a lista estar gravada.
      removeStored(LEGACY_KEY);
      return null;
    };
    // Só depois de tentar gravar se sabe se o aparelho aceitou.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaveProblem(save());
  }, [library, damagedCopy]);

  const discardDamagedCopy = () => {
    removeStored(DAMAGED_COPY_KEY);
    setDamagedCopy(null);
  };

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

  const editStep = (original, changes) => {
    const { step, errors } = changeStep(original, changes);
    if (errors.length > 0) {
      setNotice({ title: 'Etapa não alterada', lines: errors });
      return false;
    }
    setNotice(null);
    setActivities(steps => steps.map(current => (current.id === step.id ? step : current)));
    return true;
  };

  const importFile = async (file) => {
    const { sequences, errors } = await readFile(file);
    if (errors.length > 0) {
      setNotice({ title: 'Arquivo não importado', lines: errors });
      return;
    }
    setNotice(null);
    // Cada uma entra no topo: de trás para a frente, mantém a ordem do arquivo.
    setLibrary(current => sequences.reduceRight(addSequence, current));
  };

  const deleteActivity = (id) => {
    setActivities(steps => steps.filter(a => a.id !== id));
  };

  const moveActivity = (id, direction) => {
    const index = activities.findIndex(a => a.id === id);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === activities.length - 1) return;

    const newActivities = [...activities];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newActivities[index], newActivities[targetIndex]] = [newActivities[targetIndex], newActivities[index]];
    setActivities(() => newActivities);
  };

  const clearAll = () => {
    if (window.confirm('Limpar todas as etapas?')) {
      setActivities(() => []);
    }
  };

  const updateSession = (change) => {
    const clickedAt = Date.now();
    // Na animação de saída, os botões ainda respondem e já não há sessão.
    setSession(current => current && change(current, clickedAt));
    setNow(clickedAt);
  };

  const startSequence = (id) => {
    const { steps } = library.find(sequence => sequence.id === id);
    if (steps.length === 0) return;
    if (isSoundOn) enableSound();
    const startedAt = Date.now();
    setLibrary(current => markUsed(current, id));
    setOpenId(id);
    setSession(start(steps, startedAt));
    setNow(startedAt);
    setTask('timer');
  };

  const togglePause = () => {
    updateSession((current, at) => (read(current, at).isPaused ? resume(current, at) : pause(current, at)));
  };

  const toggleSound = () => {
    if (!isSoundOn) enableSound();
    writeStored(SOUND_KEY, JSON.stringify(!isSoundOn));
    setIsSoundOn(!isSoundOn);
  };

  const editSequence = (id) => {
    setNotice(null);
    setOpenId(id);
    setTask('config');
  };

  const addAndOpen = (sequence) => {
    const changed = addSequence(library, sequence);
    setLibrary(changed);
    editSequence(changed[0].id);
  };

  const changeSuggestionRest = (seconds) => {
    writeStored(SUGGESTION_REST_KEY, JSON.stringify(seconds));
    setSuggestionRest(seconds);
  };

  // A edição não tem endereço: ao sair dela, a pessoa volta ao início.
  const leaveToHome = () => {
    window.history.replaceState(null, '', '/');
    setPage(pageAt('/'));
  };

  const copySuggestions = (suggestions) => {
    leaveToHome();
    addAndOpen({ name: joinedName(suggestions), steps: joinSuggestions(suggestions, suggestionRest).steps });
  };

  const toggleChosen = (suggestion) => {
    setChosen(current => (current.includes(suggestion) ? current.filter(other => other !== suggestion) : [...current, suggestion]));
  };

  const joinChosen = () => {
    copySuggestions(chosen);
    setChosen([]);
  };

  const addChosenTo = (id) => {
    leaveToHome();
    setLibrary(current => updateSteps(current, id, steps => [...steps, ...joinSuggestions(chosen, suggestionRest, steps).steps]));
    editSequence(id);
    setChosen([]);
  };

  const deleteSequence = (id) => {
    const { name } = library.find(sequence => sequence.id === id);
    if (window.confirm(`Apagar a sequência "${name}"?`)) {
      setLibrary(current => removeSequence(current, id));
    }
  };

  // Mostra a página do endereço atual, deixando a edição ou a sessão.
  const showPage = () => {
    setNotice(null);
    setSession(null);
    // Uma sequência aberta e deixada sem etapas não vira item da lista.
    setLibrary(current => current.filter(sequence => sequence.steps.length > 0));
    setTask(null);
    setPage(pageAt(window.location.pathname));
  };

  const goTo = (path) => {
    window.history.pushState({ from: page.path }, '', path);
    showPage();
  };

  const goUp = (parent) => {
    // Quem veio da página de cima volta a ela, sem empilhar endereços.
    if (window.history.state?.from === parent) {
      window.history.back();
      return;
    }
    window.history.replaceState(null, '', parent);
    showPage();
  };

  useEffect(() => {
    window.addEventListener('popstate', showPage);
    return () => window.removeEventListener('popstate', showPage);
  }, []);

  useEffect(() => {
    document.title = page.title;
  }, [page]);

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

  const saveWarning = saveProblem && <Notice title="Nada está sendo salvo" lines={SAVE_PROBLEMS[saveProblem]} />;

  return (
    <Shell>
      <AnimatePresence mode="wait" initial={false}>
        {view === 'landing' ? (
          <LandingPage
            key="landing"
            library={library}
            notices={<>
              {damagedCopy && <Notice
                title="Etapas salvas descartadas"
                lines={damagedCopy.errors}
                action={{ label: 'Baixar cópia', onClick: () => downloadText('copia_descartada.json', damagedCopy.content) }}
                closeLabel="Descartar cópia"
                onClose={discardDamagedCopy}
              />}
              {saveWarning}
              {notice && <Notice {...notice} onClose={() => setNotice(null)} />}
            </>}
            onImport={importFile}
            onExportAll={() => downloadText('minhas_sequencias.json', exportLibrary(library))}
            onStart={startSequence}
            onEdit={editSequence}
            onDelete={deleteSequence}
            onCreate={() => addAndOpen({ name: DEFAULT_NAME, steps: [] })}
            onNavigate={goTo}
          />
        ) : view === 'suggestions' ? (
          <SuggestionsPage
            key="suggestions"
            restSeconds={suggestionRest}
            chosen={chosen}
            onToggle={toggleChosen}
            onChangeRest={changeSuggestionRest}
            library={library}
            onCreate={joinChosen}
            onAddTo={addChosenTo}
            onNavigate={goTo}
            onBack={() => goUp('/')}
          />
        ) : view === 'suggestion' ? (
          <SuggestionPage
            key={page.path}
            suggestion={page.suggestion}
            restSeconds={suggestionRest}
            onChangeRest={changeSuggestionRest}
            onUse={() => copySuggestions([page.suggestion])}
            onNavigate={goTo}
            onBack={() => goUp('/alongamento')}
          />
        ) : view === 'about' ? (
          <AboutPage key="about" onNavigate={goTo} onBack={() => goUp('/')} />
        ) : view === 'notFound' ? (
          <NotFoundPage key="notFound" onNavigate={goTo} />
        ) : view === 'config' ? (
          <ConfigPage
            key="config"
            sequenceName={openSequence.name}
            onRename={name => setLibrary(current => renameSequence(current, openId, name))}
            activities={activities}
            onAdd={addSteps}
            onChangeStep={editStep}
            onDelete={deleteActivity}
            onMove={moveActivity}
            onClear={clearAll}
            onStart={() => startSequence(openId)}
            onBack={showPage}
            saveWarning={saveWarning}
            notice={notice}
            onCloseNotice={() => setNotice(null)}
          />
        ) : isCompleted ? (
          <CompletionPage
            key="completion"
            stepCount={session.steps.length}
            suggestion={suggestionOf(session.steps)}
            onRepeat={() => startSequence(openId)}
            onBack={showPage}
          />
        ) : (
          <TimerPage
            key="timer"
            steps={session.steps}
            reading={reading}
            onTogglePause={togglePause}
            isSoundOn={isSoundOn}
            onToggleSound={toggleSound}
            onClose={showPage}
            onSkip={() => updateSession(skip)}
            onStepBack={() => updateSession(back)}
          />
        )}
      </AnimatePresence>
    </Shell>
  );
}
