import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from './App'

const press = (name) => userEvent.click(screen.getByRole('button', { name }))
const stepNames = () => screen.queryAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)
const sequenceNames = () => screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

async function openSuggestion(name) {
  await press('Sugestões')
  await userEvent.click(await screen.findByRole('button', { name: new RegExp(`^${name}`) }))
  await screen.findByRole('heading', { name, level: 1 })
}

describe('sugestões na tela', () => {
  test('mostra os alongamentos e o tempo total antes de usar', async () => {
    render(<App />)
    await press('Sugestões')
    expect(await screen.findByText('Faça depois do treino')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /^Corrida/ }))
    await screen.findByRole('heading', { name: 'Corrida', level: 1 })

    expect(screen.getByText('5 min 45 s')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Panturrilha na parede30 s de cada lado',
      'Afundo para o quadril30 s de cada lado',
      'Quadríceps sentado20 s de cada lado',
      'Posterior sentado30 s de cada lado',
      'Glúteo sentado30 s de cada lado',
    ])
    expect(screen.getByText('Alongue até sentir uma leve tensão, sem dor.')).toBeInTheDocument()
  })

  test('usar cria uma cópia da pessoa, e mudá-la não altera a sugestão', async () => {
    render(<App />)
    await openSuggestion('Quadríceps')
    await press('Usar esta sugestão')

    expect(await screen.findByLabelText('Nome da sequência')).toHaveValue('Quadríceps')
    expect(stepNames()).toHaveLength(7)
    await userEvent.type(screen.getByPlaceholderText('Ex: Alongamento Matinal'), 'Salto')
    await userEvent.type(screen.getByPlaceholderText('30'), '20')
    await press('Adicionar Etapa')
    expect(stepNames()).toContain('Salto')
    await press('Voltar para a lista')
    await screen.findByRole('heading', { name: 'Minhas sequências' })

    await openSuggestion('Quadríceps')
    await press('Usar esta sugestão')

    expect(await screen.findByLabelText('Nome da sequência')).toHaveValue('Quadríceps 2')
    expect(stepNames()).not.toContain('Salto')
    await press('Voltar para a lista')
    await screen.findByRole('heading', { name: 'Minhas sequências' })
    expect(sequenceNames()).toEqual(['Quadríceps 2', 'Quadríceps'])
  })
})
