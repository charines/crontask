import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from './App'
import { SUGGESTIONS } from './suggestions/suggestions'

const press = (name) => userEvent.click(screen.getByRole('button', { name }))
const follow = async (name) => userEvent.click(await screen.findByRole('link', { name }))
const stepNames = () => screen.queryAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)
const sequenceNames = () => screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

const headlineOf = (name) => SUGGESTIONS.find((suggestion) => suggestion.name === name).headline

async function openSuggestion(name) {
  await follow('Sugestões')
  await follow(new RegExp(`^${name}`))
  await screen.findByRole('heading', { name: headlineOf(name), level: 1 })
}

describe('sugestões na tela', () => {
  test('mostra os alongamentos e o tempo total antes de usar', async () => {
    render(<App />)
    await follow('Sugestões')
    expect(await screen.findByText('Faça depois do treino')).toBeInTheDocument()

    await follow(/^Corrida/)
    await screen.findByRole('heading', { name: 'Alongamento para corrida', level: 1 })

    expect(screen.getByText('5 min 45 s')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Panturrilha na parede30 s de cada ladoApoie as mãos na parede e estique uma perna atrás, com o calcanhar no chão. Dobre o joelho da frente.',
      'Afundo para o quadril30 s de cada ladoDê um passo largo à frente, apoie as mãos no chão e leve o quadril para baixo, com a outra perna esticada atrás.',
      'Quadríceps sentado20 s de cada ladoSentado, dobre uma perna com o pé para trás e mantenha a outra esticada. Apoie as mãos atrás e incline o tronco devagar. Pare se o joelho incomodar.',
      'Posterior sentado30 s de cada ladoSentado, estique uma perna e dobre a outra. Incline o tronco à frente, em direção ao pé esticado.',
      'Glúteo sentado30 s de cada ladoSentado, abrace uma perna dobrada e traga-a em direção ao peito, com as costas retas.',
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

  test('o descanso escolhido muda o tempo, vai na cópia e fica lembrado', async () => {
    const app = render(<App />)
    await openSuggestion('Quadríceps')
    const rest = screen.getByLabelText('Descanso entre alongamentos')
    expect(rest).toHaveValue('10')
    expect(screen.getByText('2 min')).toBeInTheDocument()

    fireEvent.change(rest, { target: { value: '30' } })
    expect(screen.getByText('2 min 20 s')).toBeInTheDocument()

    await press('Usar esta sugestão')
    await screen.findByLabelText('Nome da sequência')
    expect(screen.getByText('30 segundos', { selector: '.group:nth-child(4) p' })).toBeInTheDocument()
    app.unmount()

    render(<App />)
    await openSuggestion('Tronco')
    expect(screen.getByLabelText('Descanso entre alongamentos')).toHaveValue('30')
  })

  test.each(['{x', '-5', '61', '"10"', '2.5'])('descanso salvo como %s volta a 10 s', async (saved) => {
    localStorage.setItem('crontask_suggestion_rest', saved)
    render(<App />)
    await openSuggestion('Tronco')

    expect(screen.getByLabelText('Descanso entre alongamentos')).toHaveValue('10')
  })

  test('cada alongamento aparece com o seu desenho', async () => {
    render(<App />)
    await openSuggestion('Quadríceps')

    expect(screen.getAllByRole('img').map((drawing) => drawing.getAttribute('aria-label'))).toEqual([
      'Desenho: Quadríceps sentado',
      'Desenho: Quadríceps em pé',
    ])
  })
})
