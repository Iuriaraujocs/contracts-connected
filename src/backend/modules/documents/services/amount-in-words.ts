function wordsUnder1000(n: number): string {
  const ones = [
    '',
    'One',
    'Two',
    'Three',
    'Four',
    'Five',
    'Six',
    'Seven',
    'Eight',
    'Nine',
    'Ten',
    'Eleven',
    'Twelve',
    'Thirteen',
    'Fourteen',
    'Fifteen',
    'Sixteen',
    'Seventeen',
    'Eighteen',
    'Nineteen',
  ]
  const tens = [
    '',
    '',
    'Twenty',
    'Thirty',
    'Forty',
    'Fifty',
    'Sixty',
    'Seventy',
    'Eighty',
    'Ninety',
  ]

  if (n < 20) {
    return ones[n] ?? ''
  }
  if (n < 100) {
    const remainder = n % 10
    return tens[Math.floor(n / 10)] + (remainder ? `-${ones[remainder]}` : '')
  }
  const remainder = n % 100
  return (
    `${ones[Math.floor(n / 100)]} Hundred` +
    (remainder ? ` ${wordsUnder1000(remainder)}` : '')
  )
}

export function amountInWordsFromUsdString(raw: string): string {
  const cleaned = String(raw ?? '').replace(/[$,\s]/g, '')
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) {
    return ''
  }

  const parts = cleaned.split('.')
  const dollars = Number(parts[0])
  const cents = `${parts[1] ?? ''}00`.slice(0, 2)

  if (!Number.isFinite(dollars) || dollars > 999_999_999) {
    return ''
  }

  const scales: Array<[number, string]> = [
    [1_000_000_000, 'Billion'],
    [1_000_000, 'Million'],
    [1_000, 'Thousand'],
  ]

  let rest = dollars
  const chunks: string[] = []
  for (const [scale, label] of scales) {
    if (rest >= scale) {
      chunks.push(`${wordsUnder1000(Math.floor(rest / scale))} ${label}`)
      rest %= scale
    }
  }

  if (rest || chunks.length === 0) {
    chunks.push(wordsUnder1000(rest))
  }

  return `${chunks.join(' ')} and ${cents}/100 Dollars`
}
