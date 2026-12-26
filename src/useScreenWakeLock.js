import { useEffect } from 'react'

export function useScreenWakeLock(isActive) {
  useEffect(() => {
    if (!isActive || !navigator.wakeLock) return
    let lock = null
    let isDone = false

    const keepOn = async () => {
      if (document.visibilityState !== 'visible') return
      lock = await navigator.wakeLock.request('screen')
      if (isDone) lock.release()
    }

    keepOn()
    // O navegador solta o bloqueio quando a página sai da tela.
    document.addEventListener('visibilitychange', keepOn)
    return () => {
      isDone = true
      document.removeEventListener('visibilitychange', keepOn)
      lock?.release()
    }
  }, [isActive])
}
