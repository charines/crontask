export function formatDuration(totalSeconds) {
  const seconds = Math.round(totalSeconds)
  const minutes = Math.floor(seconds / 60)
  if (minutes === 0) return `${seconds} s`
  return seconds % 60 === 0 ? `${minutes} min` : `${minutes} min ${seconds % 60} s`
}

export function formatStepCount(count) {
  return `${count} ${count === 1 ? 'etapa' : 'etapas'}`
}

export function totalSeconds(steps) {
  return steps.reduce((total, step) => total + step.durationSeconds, 0)
}
