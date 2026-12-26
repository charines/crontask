import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import App from './App'

const PRANCHA = { id: 'a', name: 'Prancha', durationSeconds: 30 }

const stepNames = () => screen.queryAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)

async function openConfig(savedSteps = []) {
  localStorage.setItem('crontask_activities', JSON.stringify(savedSteps))
  return openSavedConfig()
}

async function openSavedConfig() {
  const app = render(<App />)
  await userEvent.click(screen.getByRole('button', { name: /Começar Agora|Configurar Nova/ }))
  await screen.findByRole('heading', { name: 'Configurar Sequência' })
  return app
}

async function importFile(content) {
  const file = new File([content], 'sequencia.json', { type: 'application/json' })
  await userEvent.upload(screen.getByLabelText('Importar Sequência'), file)
}

describe('sequência na tela', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('um arquivo inválido é recusado com aviso, e a sequência fica intacta', async () => {
    await openConfig([PRANCHA])

    await importFile('[{"name":"Salto","durationSeconds":5},{"name":"Corrida"}]')

    const notice = await screen.findByRole('alert')
    expect(notice).toHaveTextContent('Arquivo não importado')
    expect(notice).toHaveTextContent('Etapa 2: falta a duração')
    expect(stepNames()).toEqual(['Prancha'])
  })

  test('importar o arquivo corrigido tira o aviso e mostra as etapas', async () => {
    await openConfig()
    await importFile('{x')
    expect(await screen.findByRole('alert')).toHaveTextContent('O arquivo não é um JSON válido')

    await importFile('[{"name":"Salto","durationSeconds":5}]')

    await vi.waitFor(() => expect(stepNames()).toEqual(['Salto']))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('importar por cima de uma sequência pede confirmação, e cancelar não muda nada', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    await openConfig([PRANCHA])

    await importFile('[{"name":"Salto","durationSeconds":5}]')
    await vi.waitFor(() => expect(confirm).toHaveBeenCalledWith('Substituir a sequência atual?'))
    expect(stepNames()).toEqual(['Prancha'])

    confirm.mockReturnValue(true)
    await importFile('[{"name":"Salto","durationSeconds":5}]')
    await vi.waitFor(() => expect(stepNames()).toContain('Salto'))
  })

  test('com a sequência vazia, importa sem perguntar', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    await openConfig()

    await importFile('[{"name":"Salto","durationSeconds":5}]')

    await vi.waitFor(() => expect(stepNames()).toEqual(['Salto']))
    expect(confirm).not.toHaveBeenCalled()
  })

  test('com a sequência salva ilegível, abre com aviso e entrega a cópia', async () => {
    let downloaded
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      downloaded = decodeURIComponent(this.href)
    })
    localStorage.setItem('crontask_activities', '[{"name":"Pran')
    await openSavedConfig()
    expect(screen.getByRole('alert')).toHaveTextContent('A sequência salva estava ilegível')

    await userEvent.click(screen.getByRole('button', { name: 'Baixar cópia' }))

    expect(downloaded).toContain('[{"name":"Pran')
  })

  test('a cópia continua disponível ao reabrir o app, até ser descartada', async () => {
    localStorage.setItem('crontask_activities', '[{"name":"Prancha","durationSeconds":30},{"name":"Salto"}]')
    const first = await openSavedConfig()
    expect(stepNames()).toEqual(['Prancha'])
    first.unmount()

    const second = await openSavedConfig()
    expect(screen.getByRole('alert')).toHaveTextContent('Etapa 2: falta a duração')
    await userEvent.click(screen.getByRole('button', { name: 'Descartar cópia' }))
    second.unmount()

    await openSavedConfig()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(stepNames()).toEqual(['Prancha'])
  })

  test.each(['{x', 'null', '"abc"', '""', '-4'])('preferências de descanso com %s voltam ao padrão', async (damaged) => {
    localStorage.setItem('crontask_add_interval', damaged)
    localStorage.setItem('crontask_interval_duration', damaged)

    await openConfig()

    expect(screen.getByPlaceholderText('5')).toHaveValue(5)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('formulário com descanso vazio avisa, não cria etapa e mantém o que foi digitado', async () => {
    await openConfig()
    await userEvent.type(screen.getByPlaceholderText('Ex: Alongamento Matinal'), 'Salto')
    await userEvent.type(screen.getByPlaceholderText('30'), '20')
    await userEvent.clear(screen.getByPlaceholderText('5'))

    await userEvent.click(screen.getByRole('button', { name: 'Adicionar Etapa' }))

    expect(screen.getByRole('alert')).toHaveTextContent('Descanso: falta a duração')
    expect(stepNames()).toEqual([])
    expect(screen.getByPlaceholderText('Ex: Alongamento Matinal')).toHaveValue('Salto')

    await userEvent.type(screen.getByPlaceholderText('5'), '10')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar Etapa' }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(stepNames()).toEqual(['Salto', 'Descanso'])
  })
})
