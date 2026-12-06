# TypeShii — Phased Build Plan (Master Plan)

**Basis:** TypeShii Documentation v0.6.0 — all 35 documents read (PRODUCT_*, TS-ENGINE-001/002,
TS-LEARN-001, TS-CURRICULUM-001, TS-CONTENT-001, REQUIREMENTS, DECISIONS TS-D-001…048, roadmaps,
screen/UX, DB/API/security/testing).
**Status:** Plan for approval. No application code yet.
**Locked-for-build defaults (from prior decisions):**

| Decision | Value |
|---|---|
| Phase 1 target | Canonical engine + guest workspace + baseline diagnostic |
| Persistence first | Local IndexedDB first, cloud sync later |
| Theme | Obsidian dark default (`#17191C`), Chalk light toggle (`#F5F4F0`), Electric Lime accent (`#B8F36B`, exploratory — TS-D-016) |
| Initial scope | English (`en`), US QWERTY, general prose + code samples |
| Stack (proposed, TS-D-009…013) | React + Vite + TypeScript client · pure TS engine package · Vitest + Playwright · Fastify/PostgreSQL/Drizzle deferred to sync phase |

> This sequencing intentionally differs from IMPLEMENTATION_ROADMAP.md Phases 1–2
> (backend first). Recorded as a local decision: guest/local-first proves the
> typing loop (§"Do not begin with the typing workspace UI" — TYPING_ENGINE §22
> still honoured by Phase 0/1 below) before auth/ASync complexity. Architecture
> (modular monolith, Postgres) is deferred, not cancelled.

## Verdict on more research?

**No new broad desk research is needed before building.** The 35 docs are
sufficient to start. What remains open is *validation*, not reading:

1. Browser/IME matrix execution (TS-ENGINE-002 §10 — all cells currently "Must test").
2. Pinned Unicode baseline: `unicode-segmenter` documents Unicode 17.0.0/Rev 47,
   not published 18.0.0/Rev 49 (TYPING_ENGINE §23). **Recommendation: baseline
   17.0.0 for v1, record package version+hash, hide behind adapter.**
3. Mastery/progression thresholds + minimum samples — explicitly "do not invent"
   (SKILL_MODEL §16, CURRICULUM_PROGRESSION_RULES §7). Build rules versioned and
   provisional; calibrate with a pilot.
4. Latency budgets via prototype benchmarks (TYPING_ENGINE §18/21).
5. Display/UI font licensing; lime-on-Chalk contrast for WCAG 2.2 AA.
6. Physical DB schema, API endpoints, auth/hosting provider (TS-D-019/020) —
   needed only in the sync phase, not now.

User research (beginner + experienced usability, diagnostic abandonment) happens
mid-build at pilot gates — it cannot be done by reading.

## Non-negotiable invariants (every phase)

- One canonical engine for diagnostic/lessons/practice/Apply/Verify; results are
  separate dimensions (`raw_wpm`, `net_wpm`, `raw_cpm`, `net_cpm`,
  `first_attempt_accuracy`, `final_accuracy`, `completion`) — never one opaque score.
- Formulas (TS-ENGINE-001 §5): `raw = I/(5·active_min)`, `net = C_final/(5·active_min)`;
  grapheme clusters, never UTF-16 `.length`; monotonic clock; 5,000 ms active-gap
  cap, no trailing idle; `null` (not 0) when undefined.
- Post-input textarea buffer is truth; `keydown` never counts text; IME
  provisional text never counted; keystrokes processed locally, no network per key.
- No claims of observing finger/posture/gaze (TS-D-007/035). Virtual keyboard =
  instructional guidance only.
- Essential learning free/ad-free, private by default, no punitive streaks
  (TS-UX-080). Arbitrary typed text not retained by default.
- Historical results immutable and stamped with measurement/content versions.
- WCAG 2.2 AA target; colour never sole carrier of meaning.

---

## Phase 0 — Baseline lock + validation spikes (gate before production engine)

**In:**
- Repo scaffold decision; import the 35 docs as `docs/` source of truth (unmodified).
- Spike A: textarea rendering — (a) transparent textarea overlaid on passage
  (identical font/wrap) vs (b) passage above, textarea below. Pick on caret/wrap
  stability, IME, screen-reader behaviour. Sequential-cursor rule for scored
  tasks (backspace allowed; arbitrary caret move ⇒ first-attempt `unavailable`).
- Spike B: `unicode-segmenter` pinned; run official `GraphemeBreakTest.txt`
  for its Unicode version; adapter interface (`segment()` / diff) frozen.
- Spike C: convert golden vectors TV-001…TV-410 (TYPING_ENGINE_TEST_VECTORS.md)
  + §19 acceptance list (47 items) into executable fixtures. TV-306 expected
  output comes from pinned conformance data, not hard-coded.
- Spike D: edit-distance alignment prototype, tie-break match > substitution >
  deletion > insertion (TS-ENGINE-001 §15.1).
- Manual browser checklist started: Chrome/Edge/Firefox (desktop, Windows),
  + ⌨️/IME/dead-key cases. Safari/iOS/Android recorded as pending, not "passed".

**Exit gate:** spikes A–D demonstrated; fixtures green against a throwaway
reference core; Unicode version pinned in a decision entry.

## Phase 1 — Canonical engine (`packages/engine`, framework-free pure TS)

**In:** deterministic measurement core (formulas/accuracy/completion/alignment/
timing buckets incl. pause/idle-excluded); session lifecycle
(created→ready→active→paused/interrupted→completed→recoverable→persisted);
browser adapter (beforeinput/input/composition*/paste/focus/visibility,
pre/post buffer reconciliation, grapheme diff, metadata-degraded flags);
paste policies (`blocked|excluded|allowed`, default `excluded` for assessments);
local checkpoint shape (in-memory here; IndexedDB in Phase 4).
**Out:** any UI beyond the validation harness page (TS-ENGINE-002 §11, redacted export).
**Exit gate:** TV-001…410 + §19 suite pass in Vitest; identical results on
repeated runs; no React dependency in the package (server can reuse it later).

## Phase 2 — Guest workspace + baseline diagnostic (first vertical slice)

**In:** Vite/React/TS app; Obsidian/Chalk token theme (dark default), tabular
figures, stable metrics strip (no layout shift while typing); typing surface
using Phase 0 choice; pause/resume/exit; results screen (separate metrics +
task context + measurement version); short modular diagnostic
(`DIA-GEN-01`, `DIA-WORD-01`, `DIA-PUN-01` first; domain samples opt-in per
INITIAL_CONTENT_INVENTORY §3); provisional placement → Foundations or General,
evidence-based bypass for experienced typists; original diagnostic passages
with provenance records (`source: TypeShii original`, licence, reviewer fields).
**Out:** accounts, sync, curriculum lessons.
**Exit gate:** guest can diagnose → see separate speed/accuracy/consistency →
get recommended starting point → session survives reload via checkpoint.
Playwright happy-path + keyboard-only pass.

## Phase 3 — Foundations curriculum (12 lessons)

**In:** content schema as typed JSON (CURRICULUM_CONTENT_SCHEMA envelope:
id/version/status/difficulty-vector/skill targets/provenance/review-due);
validator (no publish without provenance, resolvable TS-SK-* refs, acyclic
prereqs); LES-FOUND-001…012 blueprints as real copy (objective→instruction→
guided→independent→feedback→check→next step); exercise templates EX-GEN-001…020
subset; lesson completion stored *separately* from proficiency.
US-QWERTY visual keyboard (guidance only), hints learner-controlled.
**Exit gate:** complete beginner path 001→012 playable end-to-end; content
validator rejects a deliberately broken item in tests.

## Phase 4 — Local-first persistence (IndexedDB)

**In:** guest profile + preferences (theme, layout=en-US-QWERTY, text size,
motion/sound/feedback, goals); session history; recoverable checkpoints;
skill observations log (immutable, versioned); JSON/CSV export + local
wipe/delete; "saved / pending / unsaved" states honest in UI.
Library choice by spike: Dexie vs hand-rolled idb wrapper (keep thin either way).
**Exit gate:** kill-tab/reload recovery test; export re-imports; no server exists yet.

## Phase 5 — Skill model + explainable adaptive practice

**In:** 23-skill catalogue (TS-SK-ACC/FLU/RHY/KBD/DOM/END/TRN/RET) as data;
evidence aggregation (opportunities, recency, task context, familiarity);
proficiency states (Not assessed→Mastered) **separate from** confidence
(Low/Moderate/High); rules-based recommender per CURRICULUM_PROGRESSION_RULES
§8 priority order, always with rationale + defer/alternative; accuracy/fluency
interventions EX-ACC-001…008 / EX-FLU-001…008; all §14 validation scenarios
as tests (fast-but-inaccurate, stale-evidence-no-demote, defer-recommendation…).
Thresholds shipped as versioned *provisional* config — no universal WPM/95% rule.
**Exit gate:** every recommendation traceable to evidence refs + policy version.

## Phase 6 — Apply + Verify

**In:** original passages — general prose (10), academic (5), business (5),
code (4, `exact` comparison, monospaced), CLI (3), numeric (3), each with
rights/difficulty metadata; transfer pool AS-TRN-001…012 (unfamiliar only),
retention AS-RET-001…008, optional endurance. Virtual-keyboard heatmaps only
where sample sufficiency met, with tabular alternative.
**Exit gate:** transfer check on unseen text differs from memorised-drill
result in UI copy and evidence flags.

## Phase 7 — Progress analytics

**In:** history & trends over *comparable* sessions only (warn on unlike tasks);
per-skill/domain views; segmented endurance drift; accessible charts +
data-table equivalents; personal records stamped with task conditions.
**Exit gate:** no chart compares sessions across measurement/content versions silently.

## Phase 8 — Backend sync + accounts (deferred P0 completion)

**In:** Fastify + PostgreSQL + Drizzle modular monolith (decide Drizzle vs
Prisma by then-current PoC, TS-D-013); physical schema from DATABASE_DESIGN;
versioned REST `/api/v1` with idempotent session submission + server-side
re-validation using shared `packages/engine`; auth via established provider
(TS-D-020 decision at this phase); admin content workflow
(draft→review→published/retired, audited); export/deletion server workflows.
**Exit gate:** guest→account merge without losing local history; duplicate
submit is a no-op in tests.

## Phase 9 — Hardening, pilot calibration, controlled launch

**In:** full browser matrix evidence attached (browsers/OS/builds named);
WCAG 2.2 AA audit incl. screen-reader/manual AT; security threat model +
OWASP checks; Kenya Data Protection Act legal review (TS-LEGAL-001);
backup/restore drill (RPO 24h / RTO 8h planning targets); Playwright e2e
(guest, diagnostic, lesson, recommendation, export); beginner+experienced
pilot → calibrate thresholds/minimum samples, bump policy versions, publish
calibration notes. No public claims beyond what pilot supports.
**Exit gate:** release-readiness review against REQUIREMENTS_TRACEABILITY.md.

## Proposed repo layout

```
typeshii/
  docs/                 # the 35 source documents, unmodified
  BUILD_PLAN.md
  apps/web/             # React+Vite+TS (Phases 2+)
  packages/engine/      # pure deterministic core + browser adapter (Phase 1)
  packages/content/     # schema, validator, original passages/lessons (Phase 3+)
  packages/skills/      # catalogue, evidence, recommender (Phase 5)
  apps/api/             # Fastify monolith (Phase 8)
```

## Still to decide at each gate (not blockers for Phase 0)

Auth/hosting providers, exact fonts, IndexedDB library, assessment pool
exposure rules, whether technique self-report is collected.
