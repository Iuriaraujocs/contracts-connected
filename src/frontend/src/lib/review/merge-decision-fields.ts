export type MergeSuggestionInput = {
  name: string
  description: string
  uncertainName: boolean
}

export type MergeOverrides = {
  name?: string
  description?: string
}

export function mergeDecisionFields(
  suggestion: MergeSuggestionInput,
  choice: 'variable' | 'fixed',
  overrides?: MergeOverrides,
): { name: string; description: string } {
  if (!suggestion.uncertainName) {
    return {
      name: suggestion.name,
      description: suggestion.description,
    }
  }

  const overrideName = overrides?.name?.trim() ?? ''
  const overrideDescription = overrides?.description?.trim() ?? ''

  if (choice === 'variable') {
    return {
      name: overrideName,
      description: overrideDescription,
    }
  }

  if (overrideName || overrideDescription) {
    return {
      name: overrideName || suggestion.name,
      description: overrideDescription || suggestion.description,
    }
  }

  return {
    name: suggestion.name,
    description: suggestion.description,
  }
}