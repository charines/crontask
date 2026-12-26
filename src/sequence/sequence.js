export function importSteps(text) {
  return { steps: JSON.parse(text), errors: [] }
}
