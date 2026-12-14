/**
 * Trim a description text to a maximum length, cutting at sentence boundaries
 * (or the last full word if no sentence boundary is found within the limit).
 * Adds "…" at the end.
 * @param text - The text to trim
 * @param max - Maximum character length (default: 155)
 * @returns Trimmed text with "…" appended if truncated
 */
export function trimDesc(text: string, max: number = 155): string {
  if (text.length <= max) return text;

  // Try to cut at a sentence boundary (., !, ? followed by space or end)
  const sentenceBoundaryRegex = /(?<=[.!?])\s+/.exec(text);
  const sentenceIndex = text.lastIndexOf(". ") !== -1 ? text.lastIndexOf(". ") : -1;

  if (sentenceBoundaryRegex) {
    // Cut at the sentence boundary
    const cutText = text.substring(0, sentenceBoundaryRegex.index + 1);
    return cutText.length <= max ? text : `${cutText}…`;
  }

  if (sentenceIndex !== -1 && sentenceIndex <= max) {
    // Cut at the last sentence period
    return `${text.substring(0, sentenceIndex + 1)}…`;
  }

  // No sentence boundary found; cut at the last full word within max
  const lastSpace = text.lastIndexOf(" ", max);
  if (lastSpace >= 0) {
    return `${text.substring(0, lastSpace)}…`;
  }

  // Fallback: cut at max characters and add ellipsis
  return `${text.substring(0, max - 1)}…`;
}