import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import App from './App'

const LIBRARY = JSON.stringify([{ id: 'a', name: 'Treino A', steps: [{ name: 'Prancha', durationSeconds: 40 }] }])
const press = async (name) => userEvent.click(await screen.findByRole('button', { name }))
const importText = (text) => userEvent.upload(screen.getByLabelText('Importar de um arquivo'), new File([text], 'treino.json', { type: 'application/json' }))
const saved = () => localStorage.getItem('crontask_sequences')
const NOT_SAVING = 'Nada está sendo salvo'

// O navegador recusa gravar quando o total passa do limite.
function limitStorage(limit) {
  const setItem = Storage.prototype.setItem
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (key, value) {
    const others = Object.keys(this).filter((other) => other !== key)
    const used = others.reduce((total, other) => total + other.length + this.getItem(other).length, 0)
    if (used + key.length + value.length > limit) throw new DOMException('cheio', 'QuotaExceededError')
    setItem.call(this, key, value)
  })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('armazenamento do aparelho', () => {
  test('arquivo acima de 1 MB é recusado, e nada muda', async () => {
    localStorage.setItem('crontask_sequences', LIBRARY)
    render(<App />)
    await importText(JSON.stringify([{ name: 'N'.repeat(1024 * 1024), steps: [{ name: 'Salto', durationSeconds: 3 }] }]))

    expect(await screen.findByText('O arquivo passa de 1 MB')).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1)
  })
})
