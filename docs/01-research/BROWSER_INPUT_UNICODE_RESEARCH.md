# Browser Input and Unicode Research Notes

**Date:** 2026-12-05  
**Scope:** TS-ENGINE-002

## Standards findings

### Input Events Level 2
The W3C page identifies the 20 November 2026 publication as a Working Draft. It says its test suite and implementation reports remain work in progress. It describes composition `beforeinput`/`input` events as non-cancelable during IME composition and uses `insertCompositionText`. Therefore, TypeShii must reconcile actual buffer state and must not treat this draft as proof of identical browser behaviour.

### UI Events
The W3C UI Events specification explicitly notes keyboard events are device-dependent and that some keyboard events may not be generated depending on the character generation device. It recommends considering InputEvent as an alternative or complement for editing scenarios. It also describes keyboard event ordering, but the product should not rely on this order as the only source of truth.

### KeyboardEvent key and code
The W3C published separate Recommendations on 22 April 2025:
- `key` represents the key meaning, which varies with locale/layout.
- `code` represents physical key position and does not vary with locale in the same way.
Neither tells TypeShii which finger physically pressed a key.

### Unicode
Unicode UAX #29 Revision 49 for Unicode 18.0.0 is a stable, approved Unicode Standard Annex. Official Unicode 18 GraphemeBreakTest data is available in the UCD auxiliary directory.

### Intl.Segmenter
MDN classifies Intl.Segmenter as widely available since April 2024. It is useful for locale-sensitive segmentation, but its underlying Unicode data is supplied by the runtime. For persisted TypeShii metrics, this can create browser/OS-dependent results unless the runtime data version is controlled. A bundled, versioned segmentation implementation is preferable.

## Candidate package finding

The inspected `unicode-segmenter` repository documents Unicode 17.0.0 / UAX #29 Revision 47 in the current inspected source. It claims official Unicode test-suite coverage and has a permissive MIT licence. It is promising but is not yet a Unicode 18 implementation. TypeShii must not label it Unicode 18 compliant.

## Browser compatibility research interpretation

The presence of an API in a standard or MDN baseline does not prove that every browser/OS/IME combination produces the same event sequence. A real test matrix is required. The document intentionally lists validation targets without marking any as passed.
