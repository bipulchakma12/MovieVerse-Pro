/**
 * Slugify a string for use in URLs.
 * - Lowercase
 * - Strip diacritics/accents (e.g. "é" -> "e", "ñ" -> "n")
 * - Replace "&" with "and"
 * - Replace non-alphanumeric characters (except spaces) with "-"
 * - Trim leading/trailing dashes and collapse multiple dashes
 * - Preserve spaces as "-" (so "hello world" -> "hello-world")
 */
export function slugify(title: string): string {
  // 1. Normalize Unicode to NFKD (decomposes accents) and strip combining marks
  const normalized = title.normalize("NFKD").replace(/\u0300-\u036f/g, "");

  // 2. Replace "&" with "and"
  const ampersandReplaced = normalized.replace(/&/gi, "and");

  // 3. Lowercase
  const lowercased = ampersandReplaced.toLowerCase();

  // 4. Replace anything that is not alphanumeric or a space with a dash
  //    (spaces are kept temporarily so we can collapse them later)
  const replaced = lowercased.replace(/[^a-z0-9 ]/g, "-");

  // 5. Collapse multiple consecutive dashes into one
  const collapsed = replaced.replace(/-/g, "-".repeat(1)).replace(/-{2,}/g, "-");

  // 6. Trim leading and trailing dashes
  const trimmed = collapsed.replace(/^-+|-$/g, "");

  return trimmed;
}

/**
 * Create a slugged identifier combining a title and a unique ID.
 * Returns: "${slugify(title)}-${id}"
 * @param title - The title/name to slugify
 * @param id - A unique identifier (number or string)
 */
export function itemSlug(title: string, id: string | number): string {
  return `${slugify(title)}-${id}`;
}
