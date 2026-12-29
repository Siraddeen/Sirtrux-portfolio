export function saveText(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name + '.txt'
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
