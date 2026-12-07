/**
 * Official Unicode conformance: `GraphemeBreakTest-17.0.0.txt`
 * (UAX #29 Rev 47 corpus, https://www.unicode.org/Public/17.0.0/ucd/auxiliary/)
 * run against the pinned v1 segmenter (`unicode-segmenter@0.17.3`, which
 * documents Unicode 17.0.0). This is the OD-01 / UC-010 evidence for
 * FIRST_BUILD_MILESTONE Slice C — spot fixtures (TV-301…308) alone do not
 * prove conformance.
 *
 * Format per test line: code points separated by ÷ (break) or × (no break),
 * e.g. `÷ 0061 × 0301 ÷ # comment`. Boundaries are compared in code-point
 * index space so multi-unit clusters (emoji ZWJ, flags, Indic conjuncts)
 * are exercised exactly as the corpus specifies.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { bundledSegmenter } from './index.js';

const corpusPath = fileURLToPath(
  new URL('../tests/fixtures/GraphemeBreakTest-17.0.0.txt', import.meta.url),
);

interface CorpusCase {
  line: number;
  text: string;
  /** Expected break positions in code-point indices (excluding 0 and end). */
  breaks: number[];
}

function parseCorpus(raw: string): CorpusCase[] {
  const cases: CorpusCase[] = [];
  raw.split(/\r?\n/).forEach((rawLine, idx) => {
    const line = rawLine.split('#')[0]!.trim();
    if (!line) return;
    const tokens = line.split(/\s+/);
    const codePoints: number[] = [];
    const breaks: number[] = [];
    for (const token of tokens) {
      if (token === '÷') {
        // Break before the next code point (position = code points so far).
        if (codePoints.length > 0) breaks.push(codePoints.length);
      } else if (token === '×') {
        // Explicit no-break: nothing to record.
      } else {
        codePoints.push(Number.parseInt(token, 16));
      }
    }
    cases.push({
      line: idx + 1,
      text: String.fromCodePoint(...codePoints),
      // The final ÷ is the terminal boundary (end of text), not an
      // internal break — exclude position == total code points.
      breaks: breaks.filter((b) => b < codePoints.length),
    });
  });
  return cases;
}

function actualBreaks(text: string): number[] {
  const breaks: number[] = [];
  let cpIndex = 0;
  for (const segment of bundledSegmenter.segment(text)) {
    cpIndex += [...segment].length;
    breaks.push(cpIndex);
  }
  // Drop the terminal boundary (end of text); corpus breaks are internal.
  breaks.pop();
  return breaks;
}

describe('Unicode 17.0.0 GraphemeBreakTest conformance (UC-010)', () => {
  it('pinned segmenter passes the official corpus for its Unicode version', () => {
    expect(bundledSegmenter.version).toContain('unicode-17.0.0');
    const cases = parseCorpus(readFileSync(corpusPath, 'utf8'));
    // Sanity: the corpus really loaded (guards against an empty/moved fixture
    // silently passing with zero cases).
    expect(cases.length).toBeGreaterThan(600);

    const failures: string[] = [];
    for (const c of cases) {
      const actual = actualBreaks(c.text);
      if (JSON.stringify(actual) !== JSON.stringify(c.breaks)) {
        failures.push(
          `line ${c.line}: U+${[...c.text]
            .map((ch) => ch.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0'))
            .join(' ')} expected breaks [${c.breaks}] got [${actual}]`,
        );
        if (failures.length >= 10) break;
      }
    }
    expect(failures).toEqual([]);
  });
});
