export function exportCsv(
  filenamePrefix: string,
  headers: readonly string[],
  rows: readonly (readonly unknown[])[]
) {
  const csvRows = [headers, ...rows].map(row =>
    row.map(value => {
      let text = String(value ?? '')
      if (/^\s*[=+\-@]/.test(text)) text = `'${text}`
      return `"${text.replace(/"/g, '""')}"`
    }).join(',')
  )

  const blob = new Blob([`\uFEFF${csvRows.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const date = new Date()
  const dateStamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-')

  link.href = url
  link.download = `${filenamePrefix}-${dateStamp}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 0)
}
