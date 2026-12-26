import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  SkipForward,
  SkipBack,
  Pause,
  Play,
  ChevronRight,
  Coffee,
  Volume2,
  VolumeX
} from 'lucide-react';
import DrawnStep from '../components/DrawnStep';
import { drawingOf } from '../drawings/drawings';

const PREPARATION = { name: "Prepare-se!", durationSeconds: 5 };

export default function TimerPage({ steps, reading, onTogglePause, onClose, onSkip, onStepBack, isSoundOn, onToggleSound }) {
  const isPreparation = reading.phase === 'preparation';
  const currentIndex = isPreparation ? -1 : reading.stepIndex;
  const timeLeft = reading.secondsLeft;

  const currentStep = isPreparation ? PREPARATION : steps[currentIndex];
  const nextStep = steps[currentIndex + 1] ?? null;
  const isBreak = currentStep.isBreak || isPreparation;

  // No descanso, a pessoa já se posiciona para a próxima etapa.
  const drawing = drawingOf(isBreak ? nextStep : currentStep);

  // Com duração quebrada, os segundos arredondados podem passar da duração.
  const progress = Math.min(100, (timeLeft / currentStep.durationSeconds) * 100);
  const isLastSeconds = timeLeft <= 5 && timeLeft > 0;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const time = timeLeft < 60 ? timeLeft : formatTime(timeLeft);

  const getStrokeDashOffset = () => {
    const radius = 120;
    const circumference = 2 * Math.PI * radius;
    return circumference - (progress / 100) * circumference;
  };

  const stepsAhead = steps.slice(currentIndex + 1);
  const sessionTimeLeft = stepsAhead.reduce((acc, step) => acc + step.durationSeconds, 0) + (isPreparation ? 0 : timeLeft);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className={`flex-1 min-h-0 flex flex-col relative overflow-hidden bg-background-dark ${isLastSeconds ? 'alert-flash' : ''}`}
    >
      {/* Top App Bar */}
      <div className="flex items-center p-4 short:py-1 justify-between z-20 shrink-0">
        <button
          onClick={onClose}
          aria-label="Sair da sessão"
          className="text-white flex size-12 shrink-0 items-center justify-center rounded-full hover:bg-white/10 transition-colors"
        >
          <X size={24} />
        </button>
        <h2 className="text-white text-lg font-bold leading-tight tracking-tight flex-1 text-center">
          {isPreparation ? 'Sessão Iniciando' : `${currentIndex + 1} de ${steps.length}`}
        </h2>
        <button
          onClick={onToggleSound}
          aria-label={isSoundOn ? 'Desligar som' : 'Ligar som'}
          className={`flex size-12 shrink-0 items-center justify-center rounded-full hover:bg-white/10 transition-colors ${isSoundOn ? 'text-white' : 'text-slate-500'}`}
        >
          {isSoundOn ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>
      </div>

      {/* Timer Area */}
      {drawing ? (
        <DrawnStep drawing={drawing} isNext={isBreak} time={time} progress={progress} />
      ) : (
        <main className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col items-center px-6 z-10 w-full">
          <div className="relative inline-flex items-center justify-center mt-auto mb-6 short:mb-2 shrink-0">
            {/* Progress Circle */}
            <svg viewBox="0 0 288 288" className="w-72 h-72 short:w-52 short:h-52 transform -rotate-90">
              <circle
                className="text-white/5"
                cx="144" cy="144" r="120"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="6"
              />
              <motion.circle
                className={isBreak ? "text-amber-500" : "text-primary"}
                cx="144" cy="144" r="120"
                fill="transparent"
                stroke="currentColor"
                strokeWidth="6"
                strokeDasharray={2 * Math.PI * 120}
                animate={{ strokeDashoffset: getStrokeDashOffset() }}
                transition={{ ease: "linear", duration: 1 }}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <motion.h1
                key={timeLeft}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-white text-[90px] short:text-[64px] font-black leading-none tabular-nums"
              >
                {time}
              </motion.h1>
              <span className={`font-bold tracking-[0.2em] text-[10px] uppercase mt-2 opacity-80 ${isBreak ? 'text-amber-500' : 'text-primary'}`}>
                {isPreparation ? 'Segundos para começar' : 'Tempo Restante'}
              </span>
            </div>
          </div>

          {/* Activity Details */}
          <div className="mt-4 short:mt-0 text-center w-full px-6 short:px-0">
            <h4 className={`${isBreak ? 'text-amber-500/60' : 'text-primary/60'} text-[10px] font-black leading-normal tracking-[0.3em] uppercase mb-1`}>
              {isBreak ? 'MANTENHA O FOCO' : 'ATIVIDADE ATUAL'}
            </h4>
            <h1 className="text-white text-3xl short:text-2xl font-extrabold leading-tight tracking-tight break-words">{currentStep.name}</h1>
          </div>

          {/* Stats */}
          <div className="flex gap-4 mt-8 short:mt-3 mb-auto w-full px-4">
            <div className="flex flex-1 flex-col items-center p-4 short:p-2 text-center rounded-2xl bg-white/5 border border-white/10">
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Etapa</span>
              <p className="text-white text-xl font-bold">{isPreparation ? 0 : currentIndex + 1} / {steps.length}</p>
            </div>
            <div className="flex flex-1 flex-col items-center p-4 short:p-2 text-center rounded-2xl bg-white/5 border border-white/10">
              <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">Segundos Restantes</span>
              <p className="text-white text-xl font-bold">
                {Math.ceil(sessionTimeLeft)}
              </p>
            </div>
          </div>
        </main>
      )}

      {/* Footer / Next Activity */}
      <footer className="p-6 pb-12 short:pt-3 short:pb-5 z-10 w-full shrink-0">
        {!drawing && (
          <div className="max-w-xs mx-auto mb-8 short:mb-4">
            <AnimatePresence mode="wait">
              {nextStep ? (
                <motion.div
                  key={nextStep.id}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  className="bg-white/5 backdrop-blur-md rounded-2xl p-4 short:py-2 border border-white/10"
                >
                  <div className="flex items-center justify-between mb-3 short:mb-1">
                    <span className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Próxima Etapa</span>
                    <div className="size-2 rounded-full bg-primary animate-pulse" />
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`size-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      nextStep.isBreak ? 'bg-amber-500/10 text-amber-500' : 'bg-primary/10 text-primary'
                    }`}>
                      {nextStep.isBreak ? <Coffee size={20} /> : <SkipForward size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-bold text-sm">{nextStep.name}</h3>
                      <p className="text-slate-500 text-[10px]">{nextStep.durationSeconds} segundos</p>
                    </div>
                    <button onClick={onSkip} className="text-slate-400 hover:text-white transition-colors">
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </motion.div>
              ) : (
                  <div className="h-20" /> /* Spacer if no next activity */
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-8">
          <button
            onClick={onStepBack}
            aria-label="Voltar etapa"
            className="size-14 rounded-full border border-white/10 flex items-center justify-center text-slate-500 hover:bg-white/5 hover:text-white transition-all"
          >
            <SkipBack size={24} />
          </button>
          <button
            onClick={onTogglePause}
            aria-label={reading.isPaused ? 'Retomar' : 'Pausar'}
            className={`size-20 rounded-full flex items-center justify-center text-[#102219] transition-all hover:scale-105 active:scale-95 ${
              isBreak 
                ? 'bg-amber-500 shadow-[0_0_30px_rgba(245,158,11,0.3)]' 
                : 'bg-primary shadow-[0_0_30px_rgba(17,212,115,0.3)]'
            }`}
          >
            {reading.isPaused ? <Play size={32} fill="currentColor" /> : <Pause size={32} fill="currentColor" />}
          </button>
          <button
            onClick={onSkip}
            aria-label="Pular etapa"
            className="size-14 rounded-full border border-white/10 flex items-center justify-center text-slate-500 hover:bg-white/5 hover:text-white transition-all"
          >
            <SkipForward size={24} />
          </button>
        </div>
      </footer>
    </motion.div>
  );
}
