export function importSteps(text) {
  const items = JSON.parse(text)
  const errors = items.flatMap((item, index) => {
    const problem = problemWith(item)
    return problem ? [`Etapa ${index + 1}: ${problem}`] : []
  })
  return { steps: items, errors }
}

function problemWith(item) {
  if (item.name.trim() === '') return 'falta o nome'
  if (item.durationSeconds === undefined) return 'falta a duração'
  return null
}
