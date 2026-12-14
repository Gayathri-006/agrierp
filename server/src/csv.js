/** Converts rows to CSV text. Cells starting with = + - @ are prefixed to prevent spreadsheet formula injection. */
export function toCsv(columns, rows) {
  const cell = value => {
    let s = value instanceof Date ? value.toISOString().slice(0, 10) : value == null ? '' : String(value)
    if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = [columns.map(c => cell(c.label)).join(',')]
  for (const row of rows) lines.push(columns.map(c => cell(row[c.key])).join(','))
  return '﻿' + lines.join('\r\n') + '\r\n'
}
