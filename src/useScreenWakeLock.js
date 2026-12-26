import { useEffect } from 'react'

// Mantém a tela acesa enquanto `isActive`. Sem suporte ou com recusa do
// aparelho (bateria fraca, por exemplo), não faz nada.
export function useScreenWakeLock(isActive) {
  useEffect(() => {
    if (!isActive || !navigator.wakeLock) return
    let lock = null
    let isDone = false

    const keepOn = async () => {
      if (document.visibilityState !== 'visible') return
      try {
        lock = await navigator.wakeLock.request('screen')
        if (isDone) lock.release()
      } catch {
        // A sessão segue normalmente, só que a tela pode apagar.
      }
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
