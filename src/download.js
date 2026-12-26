export function downloadText(filename, text) {
  const link = document.createElement('a')
  link.href = `data:text/json;charset=utf-8,${encodeURIComponent(text)}`
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
}
