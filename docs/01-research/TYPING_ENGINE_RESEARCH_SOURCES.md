# Typing Engine Research Sources

These sources informed TS-ENGINE-001. Standards status is identified explicitly.

1. **Unicode Consortium — Unicode Standard Annex #29: Unicode Text Segmentation.** Stable Unicode annex; defines default grapheme, word and sentence boundaries.
   https://www.unicode.org/reports/tr29/

2. **W3C — Input Events Level 2.** Working Draft dated 20 November 2026 at time of research; defines editing input types and IME composition event behaviour. It is not a W3C Recommendation, and browser implementations must be feature-tested.
   https://www.w3.org/TR/input-events-2/

3. **W3C — UI Events KeyboardEvent key Values.** W3C Recommendation, 22 April 2025; describes key values reflecting the meaning of a key under the current layout.
   https://www.w3.org/TR/uievents-key/

4. **W3C — UI Events KeyboardEvent code Values.** W3C Recommendation, 22 April 2025; describes physical key-position identifiers that do not vary with locale in the same way as `key`.
   https://www.w3.org/TR/uievents-code/

5. **MDN — InputEvent.** Documentation for `data`, `inputType`, `isComposing` and related properties; notes that some feature support varies.
   https://developer.mozilla.org/en-US/docs/Web/API/InputEvent

6. **Central Board of Secondary Education — Typing Test Formula and Illustrations.** Example of a gross/net word-based assessment formula where net words are correct words divided by time. This illustrates that institutional typing tests may use a different scoring model from character-based WPM.
   https://www.cbse.gov.in/cbsenew/documents/Typing%20Test%20Formula%20and%20Illustration.pdf

## Interpretation

- Unicode UAX #29 is the normative basis for grapheme segmentation policy.
- W3C UI Events Recommendations provide the conceptual distinction between key meaning and physical key position.
- Input Events Level 2 is a Working Draft; it is informative guidance for implementation and must not be treated as a guaranteed identical browser event sequence.
- The CBSE document is an example of one assessment formula, not a universal standard.
- TypeShii's five-grapheme WPM convention and net-WPM definition are explicit product choices.
