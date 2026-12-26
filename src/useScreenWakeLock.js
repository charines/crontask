import { useEffect } from 'react'

export function useScreenWakeLock(isActive) {
  useEffect(() => {
    if (!isActive || !navigator.wakeLock) return
    let lock = null
    navigator.wakeLock.request('screen').then((granted) => {
      lock = granted
    })
    return () => {
      lock?.release()
    }
  }, [isActive])
}
