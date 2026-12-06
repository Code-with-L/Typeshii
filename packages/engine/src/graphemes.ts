/**
 * Grapheme-cluster segmentation behind a pinned adapter (TS-ENGINE-001 §4,
 * TS-ENGINE-002 §7).
 *
 * Authoritative metrics must NOT rely solely on runtime `Intl.Segmenter`:
 * its Unicode data comes from the host runtime and differs across browsers.
 * The v1 implementation pins `unicode-segmenter@0.17.3`, which documents
 * Unicode 17.0.0 / UAX #29 Revision 47. It must not be described as
 * Unicode 18 compliant. A future Unicode upgrade is a new segmentation
 * version; historical results keep the version they were computed with.
 *
 * The adapter interface is injectable so tests (and a future Unicode 18
 * implementation) can substitute a segmenter without touching scoring code.
 */
import { collectGraphemes, countGraphemes } from 'unicode-segmenter/grapheme';
import type { ComparisonMode } from './types.js';

export interface GraphemeSegmenter {
  /** Split text into extended grapheme clusters. */
  segment(text: string): string[];
  /** Count extended grapheme clusters without allocating the array. */
  count(text: string): number;
  /** Version stamp recorded on every result. */
  readonly version: string;
}

/** Pinned v1 segmentation identity (recorded on every measurement result). */
export const SEGMENTATION_VERSION =
  'unicode-17.0.0+uax29-rev47+unicode-segmenter@0.17.3';

/** The bundled, version-pinned segmenter used for authoritative metrics. */
export const bundledSegmenter: GraphemeSegmenter = {
  version: SEGMENTATION_VERSION,
  segment(text: string): string[] {
    return collectGraphemes(text);
  },
  count(text: string): number {
    return countGraphemes(text);
  },
};

/** Comparison normalisation policy: NFC per grapheme (canonical equivalence). */
export const COMPARISON_NORMALISATION = 'nfc-per-grapheme-v1';

/**
 * Comparison-only text preparation (TS-ENGINE-001 §4.4–4.5).
 * Normalisation NEVER rewrites stored learner input or target passage text;
 * it only prepares grapheme sequences for comparison. The textarea keeps the
 * learner's raw value; only scoring sequences are prepared.
 *
 * Policy `nfc-per-grapheme-v1`: sequences are NFC-normalised so a
 * precomposed `é` and the canonically equivalent decomposed `e` + combining
 * acute are the same user-perceived character for comparison (both are one
 * grapheme cluster). This changes representation only, never meaning.
 *
 * - `exact`: NFC only; case and whitespace matter.
 * - `prose`: line endings normalised to LF (declared equivalence), then NFC.
 * - `locale-aware`: reserved, not validated for v1.
 */
export function prepareForComparison(text: string, mode: ComparisonMode): string {
  switch (mode) {
    case 'exact':
      return text.normalize('NFC');
    case 'prose':
      return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').normalize('NFC');
    case 'locale-aware':
      throw new Error(
        'locale-aware comparison is not validated in TypeShii v1; use exact or prose',
      );
  }
}

export interface GraphemeDiff {
  /** Common grapheme index where the change starts. */
  startGraphemeIndex: number;
  deletedGraphemes: string[];
  insertedGraphemes: string[];
}

/**
 * Deterministic grapheme-level diff between the pre- and post-input buffer:
 * longest common prefix/suffix at grapheme level, middle is the change.
 * This is the reconciliation primitive of TS-ENGINE-001 §9.4 — when event
 * metadata is missing or inconsistent, this diff is the source of truth.
 */
export function diffGraphemes(
  before: string[],
  after: string[],
): GraphemeDiff {
  const minLen = Math.min(before.length, after.length);
  let prefix = 0;
  while (prefix < minLen && before[prefix] === after[prefix]) prefix++;

  let suffix = 0;
  while (
    suffix < minLen - prefix &&
    before[before.length - 1 - suffix] === after[after.length - 1 - suffix]
  ) {
    suffix++;
  }

  return {
    startGraphemeIndex: prefix,
    deletedGraphemes: before.slice(prefix, before.length - suffix),
    insertedGraphemes: after.slice(prefix, after.length - suffix),
  };
}
