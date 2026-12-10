export function nextIndexAfterDecision(
  currentIndex: number,
  total: number,
): number | 'summary' {
  if (total <= 0) {
    return 'summary'
  }
  if (currentIndex >= total - 1) {
    return 'summary'
  }
  return currentIndex + 1
}

export function isLastIndex(index: number, total: number): boolean {
  return total > 0 && index === total - 1
}