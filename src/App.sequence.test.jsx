import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import App from './App'

const stepNames = () => screen.queryAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)

async function openConfig() {
  render(<App />)
  await openSequence()
}

async function openSequence() {
  const edit = screen.queryByRole('button', { name: 'Editar Minha sequência' })
  await userEvent.click(edit ?? screen.getByRole('button', { name: 'Criar a minha' }))
  await screen.findByRole('heading', { name: 'Configurar Sequência' })
}

describe('sequência na tela', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  test('com a sequência salva ilegível, abre com aviso e entrega a cópia', async () => {
    let downloaded
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function () {
      downloaded = decodeURIComponent(this.href)
    })
    localStorage.setItem('crontask_activities', '[{"name":"Pran')
    render(<App />)
    expect(screen.getByRole('alert')).toHaveTextContent('A sequência salva estava ilegível')

    await userEvent.click(screen.getByRole('button', { name: 'Baixar cópia' }))

    expect(downloaded).toContain('[{"name":"Pran')
  })

  test('a cópia continua disponível ao reabrir o app, até ser descartada', async () => {
    localStorage.setItem('crontask_activities', '[{"name":"Prancha","durationSeconds":30},{"name":"Salto"}]')
    render(<App />).unmount()

    const second = render(<App />)
    expect(screen.getByRole('alert')).toHaveTextContent('Etapa 2: falta a duração')
    await userEvent.click(screen.getByRole('button', { name: 'Descartar cópia' }))
    second.unmount()

    render(<App />)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    await openSequence()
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
