// O armazenamento do aparelho pode estar bloqueado pelo navegador ou cheio. Aqui nada
// lança erro: quem chama decide o que fazer sem ele.

export function readStored(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

// Diz se gravou.
export function writeStored(key, value) {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function removeStored(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // Bloqueado: não há o que apagar.
  }
}
