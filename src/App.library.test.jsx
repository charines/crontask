import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import App from './App'

const LIBRARY = [
  { id: '1', name: 'Corrida', steps: [{ name: 'Panturrilha', durationSeconds: 30 }] },
  { id: '2', name: 'Natação', steps: [{ name: 'Ombros', durationSeconds: 20 }, { name: 'Costas', durationSeconds: 45 }] },
]

const sequenceNames = () => screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
const press = (name) => userEvent.click(screen.getByRole('button', { name }))

function openApp(library = LIBRARY) {
  localStorage.setItem('crontask_sequences', JSON.stringify(library))
  return render(<App />)
}

describe('minhas sequências na tela', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('inicia com um toque, e a usada por último vai para o topo', async () => {
    openApp()
    expect(sequenceNames()).toEqual(['Corrida', 'Natação'])

    await press('Iniciar Natação')
    await screen.findByText('Sessão Iniciando')
    expect(screen.getByText('Ombros')).toBeInTheDocument()

    await press('Sair da sessão')
    await screen.findByRole('heading', { name: 'Minhas sequências' })
    expect(sequenceNames()).toEqual(['Natação', 'Corrida'])
  })

  test('criar do zero e renomear guarda a sequência para a próxima abertura', async () => {
    const app = openApp([])
    expect(screen.queryByRole('heading', { name: 'Minhas sequências' })).not.toBeInTheDocument()

    await press('Criar a minha')
    const nameField = await screen.findByLabelText('Nome da sequência')
    expect(nameField).toHaveValue('Minha sequência')
    await userEvent.clear(nameField)
    await userEvent.type(nameField, 'Manhã')
    await userEvent.type(screen.getByPlaceholderText('Ex: Alongamento Matinal'), 'Salto')
    await userEvent.type(screen.getByPlaceholderText('30'), '20')
    await press('Adicionar Etapa')
    app.unmount()

    render(<App />)
    expect(sequenceNames()).toEqual(['Manhã'])
  })

  test('voltar sem adicionar etapa não deixa sequência vazia na lista', async () => {
    openApp()
    await press('Criar a minha')
    await screen.findByLabelText('Nome da sequência')

    await press('Voltar para a lista')

    await screen.findByRole('heading', { name: 'Minhas sequências' })
    expect(sequenceNames()).toEqual(['Corrida', 'Natação'])
  })

  test('nome apagado volta ao anterior', async () => {
    openApp()
    await press('Editar Corrida')
    const nameField = await screen.findByLabelText('Nome da sequência')

    await userEvent.clear(nameField)
    await userEvent.tab()

    expect(nameField).toHaveValue('Corrida')
  })

  test('apagar pede confirmação', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    openApp()

    await press('Apagar Corrida')
    expect(confirm).toHaveBeenCalledWith('Apagar a sequência "Corrida"?')
    expect(sequenceNames()).toEqual(['Corrida', 'Natação'])

    confirm.mockReturnValue(true)
    await press('Apagar Corrida')
    await waitFor(() => expect(sequenceNames()).toEqual(['Natação']))
  })

  test('a sequência antiga só é removida depois de a lista estar gravada', () => {
    const old = '[{"name":"Prancha","durationSeconds":30}]'
    localStorage.setItem('crontask_activities', old)
    const events = []
    const { setItem, removeItem } = Storage.prototype
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (key, value) {
      events.push(`grava ${key}`)
      setItem.call(this, key, value)
    })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(function (key) {
      events.push(`remove ${key}`)
      removeItem.call(this, key)
    })

    render(<App />)

    expect(sequenceNames()).toEqual(['Minha sequência'])
    expect(localStorage.getItem('crontask_activities')).toBe(null)
    expect(events.indexOf('grava crontask_sequences')).toBeGreaterThanOrEqual(0)
    expect(events.indexOf('grava crontask_sequences')).toBeLessThan(events.indexOf('remove crontask_activities'))
  })

  test('tocar numa etapa permite mudar nome e duração', async () => {
    openApp()
    await press('Editar Natação')
    await userEvent.click(await screen.findByRole('button', { name: 'Ajustar Ombros' }))
    const duration = screen.getByLabelText('Segundos da etapa')

    await userEvent.clear(duration)
    await press('Salvar etapa')
    expect(screen.getByRole('alert')).toHaveTextContent('Etapa: falta a duração')

    await userEvent.type(duration, '35')
    await press('Salvar etapa')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText('35 segundos')).toBeInTheDocument()

    await press('Ajustar Costas')
    await userEvent.type(screen.getByLabelText('Nome da etapa'), ' na barra')
    await press('Cancelar')
    expect(screen.getByRole('button', { name: 'Ajustar Costas' })).toBeInTheDocument()
  })

  async function importFile(content, fileName = 'alongamento_da_manha.json') {
    const file = new File([content], fileName, { type: 'application/json' })
    await userEvent.upload(screen.getByLabelText('Importar de um arquivo'), file)
  }

  test('importar acrescenta uma sequência com o nome do arquivo, sem perguntar', async () => {
    const confirm = vi.spyOn(window, 'confirm')
    openApp()

    await importFile('[{"name":"Salto","durationSeconds":5}]')

    await waitFor(() => expect(sequenceNames()).toEqual(['Alongamento da manha', 'Corrida', 'Natação']))
    expect(confirm).not.toHaveBeenCalled()
  })

  test('arquivo inválido é recusado com aviso; o corrigido tira o aviso', async () => {
    openApp()
    await importFile('[{"name":"Salto","durationSeconds":5},{"name":"Corrida"}]')

    const notice = await screen.findByRole('alert')
    expect(notice).toHaveTextContent('Arquivo não importado')
    expect(notice).toHaveTextContent('Etapa 2: falta a duração')
    expect(sequenceNames()).toEqual(['Corrida', 'Natação'])

    await importFile('[{"name":"Salto","durationSeconds":5}]')
    await waitFor(() => expect(sequenceNames()).toHaveLength(3))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('salvar todas em arquivo e importar de volta recupera tudo', async () => {
    let downloaded, fileName
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      downloaded = decodeURIComponent(this.href.slice(this.href.indexOf(',') + 1))
      fileName = this.download
    })
    const app = openApp()
    expect(screen.getByText('Suas sequências ficam só neste aparelho.')).toBeInTheDocument()

    await press('Salvar todas em arquivo')
    expect(fileName).toBe('minhas_sequencias.json')
    app.unmount()
    localStorage.clear()

    render(<App />)
    await importFile(downloaded, fileName)
    await waitFor(() => expect(sequenceNames()).toEqual(['Corrida', 'Natação']))
  })
})
