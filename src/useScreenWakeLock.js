import { useEffect } from 'react'

export function useScreenWakeLock(isActive) {
  useEffect(() => {
    if (!isActive || !navigator.wakeLock) return
    let lock = null

    const keepOn = async () => {
      if (document.visibilityState !== 'visible') return
      lock = await navigator.wakeLock.request('screen')
    }

    keepOn()
    // O navegador solta o bloqueio quando a página sai da tela.
    document.addEventListener('visibilitychange', keepOn)
    return () => {
      document.removeEventListener('visibilitychange', keepOn)
      lock?.release()
    }
  }, [isActive])
}
