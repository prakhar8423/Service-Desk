// Generates the next sequential id for a prefixed series (e.g. INC-####, REQ-###).
export function nextId(prefix: string, existing: string[]): string {
  let max = 0
  for (const id of existing) {
    const match = id.match(/(\d+)$/)
    if (match) max = Math.max(max, Number(match[1]))
  }
  return `${prefix}-${max + 1}`
}
