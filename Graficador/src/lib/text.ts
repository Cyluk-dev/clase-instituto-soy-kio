export function wrapText(value: string, maxChars: number): string[] {
  const words = value.replace(/\s+/g, ' ').trim().split(' ')
  const lines: string[] = []
  let current = ''

  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word

    if (candidate.length <= maxChars) {
      current = candidate
      return
    }

    if (current) {
      lines.push(current)
    }

    current = word.length > maxChars ? `${word.slice(0, maxChars - 1)}...` : word
  })

  if (current) {
    lines.push(current)
  }

  return lines.length > 0 ? lines : ['']
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}
