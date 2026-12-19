import katex from 'katex';

/**
 * Safely renders a LaTeX math expression into a DOM element using KaTeX.
 * Runs 100% locally/offline with trust: false (strict XSS-safe) and throwOnError: false.
 */
export function renderKatexIntoElement(
  element: HTMLElement | null,
  latex: string,
  displayMode: boolean
): { ok: boolean; error?: string } {
  if (!element) return { ok: true };
  const source = latex.trim();
  if (!source) {
    element.textContent = '';
    return { ok: true };
  }

  try {
    katex.render(source, element, {
      displayMode,
      throwOnError: false,
      strict: false,
      trust: false,
      errorColor: '#dc2626',
    });
    return { ok: true };
  } catch (err) {
    element.textContent = source;
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Invalid LaTeX',
    };
  }
}

export const MATH_QUICK_SNIPPETS: ReadonlyArray<{ label: string; snippet: string }> = [
  { label: 'a/b', snippet: '\\frac{}{}' },
  { label: 'Bold', snippet: '\\mathbf{}' },
  { label: 'Text', snippet: '\\text{}' },
  { label: '√x', snippet: '\\sqrt{}' },
  { label: 'xⁿ', snippet: '^{}' },
  { label: '∑', snippet: '\\sum_{i=1}^{n} ' },
  { label: '≈', snippet: '\\approx ' },
  { label: '$', snippet: '\\$' },
];
