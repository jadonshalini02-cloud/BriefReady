import type { ConfirmedItem, UnclearItem } from "./schemas";

export type HighlightCategory = "confirmed" | "unclear";

export interface HighlightMetadata {
  id: string;
  category: HighlightCategory;
  label: string;
  source: string;
  explanation: string;
}

export interface TextSegment {
  text: string;
  category: "plain" | HighlightCategory;
  meta?: HighlightMetadata;
}

interface RawSpan {
  start: number;
  end: number;
  meta: HighlightMetadata;
}

function findBestOccurrence(
  haystackLower: string,
  needle: string,
  occupied: boolean[],
): { start: number; end: number } | null {
  const cleanNeedle = needle.trim();
  if (!cleanNeedle) return null;

  const needleLower = cleanNeedle.toLowerCase();
  let searchFrom = 0;
  let firstMatch: { start: number; end: number } | null = null;

  while (searchFrom < haystackLower.length) {
    const idx = haystackLower.indexOf(needleLower, searchFrom);
    if (idx === -1) break;

    const end = idx + cleanNeedle.length;
    if (!firstMatch) {
      firstMatch = { start: idx, end };
    }

    let overlaps = false;
    for (let i = idx; i < end; i++) {
      if (occupied[i]) {
        overlaps = true;
        break;
      }
    }

    if (!overlaps) {
      return { start: idx, end };
    }

    searchFrom = idx + 1;
  }

  return firstMatch;
}

/**
 * Splits `originalText` into non-overlapping plain, confirmed, and unclear segments.
 * Shorter/more specific spans take precedence if an AI-returned source phrase overlaps another.
 */
export function buildHighlightedSegments(
  originalText: string,
  confirmed: ConfirmedItem[],
  unclear: UnclearItem[],
): TextSegment[] {
  if (!originalText) return [];

  const haystackLower = originalText.toLowerCase();
  const occupied = new Array<boolean>(originalText.length).fill(false);
  const candidates: RawSpan[] = [];

  const collect = (
    items: Array<{
      label: string;
      source: string;
      explanation: string;
      category: HighlightCategory;
      id: string;
    }>,
  ) => {
    for (const item of items) {
      let match = findBestOccurrence(haystackLower, item.source, occupied);
      if (!match && item.label.toLowerCase() !== item.source.toLowerCase()) {
        match = findBestOccurrence(haystackLower, item.label, occupied);
      }
      if (!match) continue;

      candidates.push({
        start: match.start,
        end: match.end,
        meta: {
          id: item.id,
          category: item.category,
          label: item.label,
          source: item.source,
          explanation: item.explanation,
        },
      });
    }
  };

  // Collect unclear first or confirmed first? Order by specificity later handles overlaps,
  // so let's collect all candidates, then assign characters from shortest span to longest.
  collect(
    unclear.map((u, idx) => ({
      id: `unclear-${idx}`,
      category: "unclear" as const,
      label: u.text,
      source: u.source,
      explanation: u.reason,
    })),
  );

  collect(
    confirmed.map((c, idx) => ({
      id: `confirmed-${idx}`,
      category: "confirmed" as const,
      label: c.text,
      source: c.source,
      explanation: c.explanation,
    })),
  );

  // Sort by span length ascending so specific phrases aren't swallowed by full-sentence quotes
  candidates.sort((a, b) => {
    const lenDiff = a.end - a.start - (b.end - b.start);
    if (lenDiff !== 0) return lenDiff;
    return a.start - b.start;
  });

  const charOwner = new Array<HighlightMetadata | null>(originalText.length).fill(null);

  for (const span of candidates) {
    for (let i = span.start; i < span.end; i++) {
      if (charOwner[i] === null) {
        charOwner[i] = span.meta;
      }
    }
  }

  const segments: TextSegment[] = [];
  let cursor = 0;

  while (cursor < originalText.length) {
    const owner = charOwner[cursor];
    let next = cursor + 1;
    while (next < originalText.length && charOwner[next] === owner) {
      next++;
    }

    const slice = originalText.slice(cursor, next);
    if (owner === null) {
      segments.push({ text: slice, category: "plain" });
    } else if (!slice.trim()) {
      // Do not render pure whitespace as a clickable highlighted badge
      segments.push({ text: slice, category: "plain" });
    } else {
      segments.push({
        text: slice,
        category: owner.category,
        meta: owner,
      });
    }

    cursor = next;
  }

  return segments;
}
