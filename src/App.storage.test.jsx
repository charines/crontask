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

  test('arquivo que o aparelho não consegue ler gera aviso', async () => {
    render(<App />)
    const file = new File(['[]'], 'treino.json', { type: 'application/json' })
    file.text = () => Promise.reject(new DOMException('sumiu', 'NotFoundError'))
    await userEvent.upload(screen.getByLabelText('Importar de um arquivo'), file)

    expect(await screen.findByText('Não deu para ler o arquivo')).toBeInTheDocument()
  })

  test('com o armazenamento bloqueado, o app abre, funciona e avisa', async () => {
    const refuse = () => { throw new DOMException('bloqueado', 'SecurityError') }
    for (const method of ['getItem', 'setItem', 'removeItem']) vi.spyOn(Storage.prototype, method).mockImplementation(refuse)
    render(<App />)

    expect(await screen.findByText(NOT_SAVING)).toBeInTheDocument()
    await importText(LIBRARY)
    await press('Editar Treino A')
    await press('Iniciar Sequência')
    await press('Desligar som')
    expect(await screen.findByText('Sessão Iniciando')).toBeInTheDocument()
  })

  test('sem espaço, a lista continua na tela, o que estava salvo fica, e o aviso some ao abrir espaço', async () => {
    localStorage.setItem('crontask_sequences', LIBRARY)
    limitStorage(400)
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    render(<App />)
    expect(screen.queryByText(NOT_SAVING)).not.toBeInTheDocument()

    await importText(JSON.stringify([{ name: 'Grande', steps: Array(10).fill({ name: 'Salto', durationSeconds: 3 }) }]))
    expect(await screen.findByText(NOT_SAVING)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Grande', level: 3 })).toBeInTheDocument()
    expect(saved()).toContain('Treino A')

    await press('Apagar Grande')
    expect(screen.queryByText(NOT_SAVING)).not.toBeInTheDocument()
  })

  test('dados estragados sem espaço para a cópia ficam intactos até a pessoa decidir', async () => {
    const damaged = `[${'x'.repeat(300)}`
    localStorage.setItem('crontask_sequences', damaged)
    limitStorage(500)
    const app = render(<App />)
    expect(await screen.findByText('Etapas salvas descartadas')).toBeInTheDocument()
    expect(screen.getByText(NOT_SAVING)).toBeInTheDocument()

    await importText(LIBRARY)
    expect(await screen.findByRole('heading', { name: 'Treino A' })).toBeInTheDocument()
    expect(saved()).toBe(damaged)
    app.unmount()

    render(<App />)
    await importText(LIBRARY)
    await press('Descartar cópia')
    expect(saved()).toContain('Treino A')
    expect(screen.queryByText(NOT_SAVING)).not.toBeInTheDocument()
  })

  test('o aviso aparece também na edição, e diz que as mudanças se perdem', async () => {
    localStorage.setItem('crontask_sequences', LIBRARY)
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('cheio', 'QuotaExceededError') })
    render(<App />)
    await press('Editar Treino A')
    await screen.findByLabelText('Nome da sequência')

    expect(screen.getByText(NOT_SAVING)).toBeInTheDocument()
    expect(screen.getByText(/se perde ao fechar/)).toBeInTheDocument()
  })

  test('com a cópia guardada e sem espaço só para a lista, o aviso fala das mudanças, não da cópia', async () => {
    localStorage.setItem('crontask_damaged_copy', JSON.stringify({ content: 'x'.repeat(200), errors: ['Estragado'] }))
    limitStorage(400)
    render(<App />)
    await importText(JSON.stringify([{ name: 'Grande', steps: Array(10).fill({ name: 'Salto', durationSeconds: 3 }) }]))

    expect(await screen.findByText(/se perde ao fechar/)).toBeInTheDocument()
    expect(screen.queryByText(/Falta espaço para guardar a cópia/)).not.toBeInTheDocument()
  })

  test('mexer na lista em uma aba não apaga a cópia guardada por outra', async () => {
    render(<App />)
    const copy = JSON.stringify({ content: '[x', errors: ['Estragado'] })
    localStorage.setItem('crontask_damaged_copy', copy)
    await importText(LIBRARY)
    await screen.findByRole('heading', { name: 'Treino A' })

    expect(localStorage.getItem('crontask_damaged_copy')).toBe(copy)
  })
})
