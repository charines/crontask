import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from './App'

const press = async (name) => userEvent.click(await screen.findByRole('button', { name }))
const follow = async (name) => userEvent.click(await screen.findByRole('link', { name }))
const choose = (...names) => names.reduce((before, name) => before.then(() => press(`Escolher ${name}`)), Promise.resolve())
const panel = () => screen.findByRole('region', { name: 'Juntar sugestões' })
const stepNames = () => screen.queryAllByRole('heading', { level: 4 }).map((heading) => heading.textContent)
const sequenceNames = () => screen.queryAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

async function openList(library = []) {
  localStorage.setItem('crontask_sequences', JSON.stringify(library))
  window.history.replaceState(null, '', '/alongamento')
  const app = render(<App />)
  await screen.findByRole('heading', { name: 'Alongamentos prontos' })
  return app
}

describe('juntar sugestões na tela', () => {
  test('a barra só aparece com alguma escolhida, com a quantidade e o tempo', async () => {
    await openList()
    expect(screen.queryByRole('button', { name: 'Juntar' })).not.toBeInTheDocument()

    await choose('Corrida')
    expect(screen.getByText('1 escolhida, 5 min 45 s')).toBeInTheDocument()
    await choose('Pescoço')
    expect(screen.getByText('2 escolhidas, 6 min 30 s')).toBeInTheDocument()
  })

  test('a escolha mostra a ordem, e desmarcar ajusta as outras', async () => {
    await openList()
    await choose('Corrida', 'Pescoço', 'Tronco')
    expect(screen.getByRole('button', { name: 'Escolher Tronco, na posição 3' })).toHaveAttribute('aria-pressed', 'true')

    await press('Escolher Corrida, na posição 1')

    expect(screen.getByRole('button', { name: 'Escolher Corrida' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Escolher Pescoço, na posição 1' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Escolher Tronco, na posição 2' })).toBeInTheDocument()
  })

  test('abrir uma sugestão e voltar mantém as escolhidas', async () => {
    await openList()
    await choose('Corrida')
    await follow(/^Tronco/)
    await screen.findByRole('heading', { name: 'Alongamento de tronco' })
    await follow('Voltar para as sugestões')

    expect(await screen.findByRole('button', { name: 'Escolher Corrida, na posição 1' })).toBeInTheDocument()
  })

  test('o painel mostra o tempo, que muda com o descanso, e os repetidos', async () => {
    await openList()
    await choose('Corrida', 'Musculação')
    await press('Juntar')

    const joining = await panel()
    expect(joining).toHaveFocus()
    expect(within(joining).getByText('8 min 55 s')).toBeInTheDocument()
    expect(within(joining).getByText('2 repetidos ficam de fora.')).toBeInTheDocument()

    fireEvent.change(within(joining).getByLabelText('Descanso entre alongamentos'), { target: { value: '0' } })
    expect(within(joining).getByText('7 min 35 s')).toBeInTheDocument()

    await press('Fechar')
    expect(screen.getByRole('button', { name: 'Juntar' })).toHaveFocus()
  })

  test('criar uma nova abre a edição na ordem escolhida e limpa a escolha', async () => {
    await openList()
    await choose('Tronco', 'Pescoço')
    await press('Juntar')
    await press('Criar uma nova')

    expect(await screen.findByLabelText('Nome da sequência')).toHaveValue('Tronco + Pescoço')
    expect(stepNames()).toEqual([
      'Inclinação lateral (Direito)', 'Trocar de lado', 'Inclinação lateral (Esquerdo)', 'Descanso', 'Cobra', 'Descanso',
      'Pescoço (em movimento) (Direito)', 'Trocar de lado', 'Pescoço (em movimento) (Esquerdo)',
    ])

    await press('Voltar para a lista')
    await screen.findByRole('heading', { name: 'Minhas sequências' })
    expect(sequenceNames()).toEqual(['Tronco + Pescoço'])
    await follow('Sugestões')
    expect(await screen.findByRole('button', { name: 'Escolher Tronco' })).toHaveAttribute('aria-pressed', 'false')
  })

  const TREINO = { id: 'a', name: 'Treino A', steps: [{ name: 'Prancha', durationSeconds: 40 }] }
  const PESCOCO = { id: 'b', name: 'Meu pescoço', steps: [{ name: 'Pescoço', durationSeconds: 15, stretch: 1 }] }

  test('quem não tem sequência só pode criar uma nova', async () => {
    await openList()
    await choose('Corrida')
    await press('Juntar')

    await screen.findByRole('button', { name: 'Criar uma nova' })
    expect(screen.queryByLabelText('Adicionar a uma minha')).not.toBeInTheDocument()
  })

  test('adicionar a uma minha põe no fim, sem mudar o que já estava, e limpa a escolha', async () => {
    await openList([PESCOCO, TREINO])
    await choose('Tronco')
    await press('Juntar')
    await userEvent.selectOptions(screen.getByLabelText('Adicionar a uma minha'), 'Treino A')
    expect(screen.getByText('Entram 2 alongamentos.')).toBeInTheDocument()
    await press('Adicionar')

    expect(await screen.findByLabelText('Nome da sequência')).toHaveValue('Treino A')
    expect(stepNames()).toEqual([
      'Prancha', 'Descanso', 'Inclinação lateral (Direito)', 'Trocar de lado', 'Inclinação lateral (Esquerdo)', 'Descanso', 'Cobra',
    ])
    expect(screen.getByText('40 segundos')).toBeInTheDocument()

    await press('Voltar para a lista')
    await screen.findByRole('heading', { name: 'Minhas sequências' })
    expect(sequenceNames()).toEqual(['Meu pescoço', 'Treino A'])
    await follow('Sugestões')
    expect(await screen.findByRole('button', { name: 'Escolher Tronco' })).toBeInTheDocument()
  })

  test('avisa o que já está na sequência, e nada entra se já estiver tudo nela', async () => {
    await openList([PESCOCO, TREINO])
    await choose('Pescoço')
    await press('Juntar')
    expect(screen.getByText('Tudo o que você escolheu já está nesta sequência.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeDisabled()

    await press('Fechar')
    await choose('Tronco')
    await press('Juntar')
    expect(screen.getByText('Entram 2 alongamentos. 1 repetido fica de fora.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeEnabled()
  })
})
