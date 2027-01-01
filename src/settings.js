import { readStored } from './storage'

// Lê uma preferência salva; ausente ou estragada, vale o padrão.
export function readSetting(key, fallback, isValid) {
  try {
    const value = JSON.parse(readStored(key))
    return isValid(value) ? value : fallback
  } catch {
    return fallback
  }
}
