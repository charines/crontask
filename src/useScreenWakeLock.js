import { useEffect } from 'react'

export function useScreenWakeLock(isActive) {
  useEffect(() => {
    if (!isActive || !navigator.wakeLock) return
    navigator.wakeLock.request('screen')
  }, [isActive])
}
