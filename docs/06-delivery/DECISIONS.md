# Decision Register

**Status:** Consolidated draft decisions. Entries marked provisional are not final approvals.

| ID | Decision / direction | Status | Rationale / notes |
|---|---|---|---|
| TS-D-001 | TypeShii is a web-first typing mastery platform | Confirmed direction | Supports broad access and a single initial client |
| TS-D-002 | Primary audience is adults and professionals, while remaining beginner-friendly | Confirmed direction | Mature product identity without excluding learners |
| TS-D-003 | Essential learning is free and ad-free | Confirmed product principle | Protects trust and access |
| TS-D-004 | Five environments: Discover, Learn, Improve, Apply, Verify | Confirmed product model | Connects diagnosis to durable skill |
| TS-D-005 | Speed, accuracy, consistency and other capabilities remain separate metrics | Confirmed product principle | Avoids opaque single-score claims |
| TS-D-006 | One canonical typing engine serves all typing features | Confirmed architecture direction | Prevents inconsistent scoring |
| TS-D-007 | Browser events cannot reliably prove physical finger usage | Confirmed technical constraint | Finger guidance is instructional, not observed |
| TS-D-008 | Initial adaptive recommendations are rules-based | Proposed | Explainable and testable before ML |
| TS-D-009 | Use a modular monolith initially | Proposed | Reduces operational complexity |
| TS-D-010 | PostgreSQL is the proposed primary relational database | Proposed | Strong relational integrity and mature ecosystem |
| TS-D-011 | React + Vite + TypeScript client | Proposed | Familiar web stack and fast iteration |
| TS-D-012 | Node.js + Fastify API | Proposed | TypeScript ecosystem alignment |
| TS-D-013 | Drizzle ORM | Provisional | Compare with Prisma using a small proof of concept |
| TS-D-014 | IndexedDB for local recoverable session state | Proposed | Supports local interaction and resilience |
| TS-D-015 | WCAG 2.2 AA is the accessibility target | Proposed target | Provides a concrete accessibility baseline |
| TS-D-016 | Initial visual palette is exploratory, not locked | Confirmed caveat | Contrast and usability testing still required |
| TS-D-017 | Full offline curriculum is deferred | Proposed scope boundary | Avoids premature complexity |
| TS-D-018 | Multiplayer and social features are deferred | Proposed scope boundary | Core mastery experience comes first |
| TS-D-019 | Hosting provider is undecided | Open | Requires cost, region, reliability and operational review |
| TS-D-020 | Authentication provider is undecided | Open | Select established provider/library after requirements and cost review |
| TS-D-021 | Raw/net WPM and correction formulas are unresolved | Blocking open item | Must be specified before measurement implementation |
| TS-D-022 | RPO 24h / RTO 8h are initial planning targets | Provisional | Validate against service expectations and budget |
| TS-D-023 | Market opportunity is a hypothesis, not proven demand | Confirmed caveat | Validate with interviews and usability testing |

## Change control

For each new decision, record:
- ID;
- date;
- status;
- context;
- decision;
- alternatives considered;
- consequences;
- affected documents;
- validation or review date.

Do not silently overwrite a confirmed decision. Record the change and update dependent documents.


| TS-D-024 | TypeShii v1 raw WPM uses committed inserted graphemes / 5 / active minutes | Proposed in TS-ENGINE-001 | Includes correction activity; transparent activity metric |
| TS-D-025 | TypeShii v1 net WPM uses correct final target graphemes / 5 / active minutes | Proposed in TS-ENGINE-001 | Directly measures correct output without a second error penalty |
| TS-D-026 | TypeShii uses Unicode grapheme clusters as its canonical user-perceived character unit | Proposed in TS-ENGINE-001 | Avoids UTF-16 code-unit errors for international text |
| TS-D-027 | Active-time gaps are capped at five seconds between committed input transactions | Proposed in TS-ENGINE-001 | Avoids counting long idle gaps; validate with usability data |
| TS-D-028 | The actual post-input text buffer is the source of truth | Proposed in TS-ENGINE-001 | Supports paste, IME, autocorrect and editing operations |


| TS-D-029 | Use a native textarea as the canonical scored editing host for sequential plain-text tasks | Proposed in TS-ENGINE-002 | Native value/selection and IME integration are simpler and more reliable than contenteditable for v1 |
| TS-D-030 | Actual post-input buffer is authoritative; beforeinput and keyboard events are supplementary | Proposed in TS-ENGINE-002 | Supports paste, IME, autocorrect and device-dependent keyboard events |
| TS-D-031 | Use a version-pinned bundled grapheme segmentation adapter for authoritative metrics; do not rely solely on runtime Intl.Segmenter | Proposed in TS-ENGINE-002 | Avoids cross-runtime Unicode data drift |
| TS-D-032 | Browser compatibility matrix is a release validation target, not assumed evidence | Proposed in TS-ENGINE-002 | Avoids claiming unexecuted cross-browser testing |


| TS-D-033 | Model typing mastery as multidimensional capability, not one composite score | Proposed in TS-LEARN-001 | Preserves distinct accuracy, fluency, timing, coverage, range, endurance, transfer and retention |
| TS-D-034 | Separate proficiency state from evidence confidence | Proposed in TS-LEARN-001 | Prevents sparse evidence from appearing certain |
| TS-D-035 | Do not infer finger use, posture or gaze from browser events | Proposed in TS-LEARN-001 | These behaviours are not directly observable through the browser typing engine |
| TS-D-036 | Use transparent rules-based proficiency and recommendation inputs for v1; defer ML | Proposed in TS-LEARN-001 | Avoids premature opaque modelling without representative data |
| TS-D-037 | Keep initial skill catalogue compact; store individual key/sequence observations as evidence dimensions | Proposed in TS-LEARN-001 | Avoids an unmanageable permanent skill taxonomy |


| TS-D-038 | Model curriculum as paths → stages/modules → lessons/exercises/assessments, with practice sessions as a separate learner activity | Proposed in TS-CURRICULUM-001 | Keeps instructional content, practice and evidence gathering distinct |
| TS-D-039 | Use four capability stages (Foundations, Development, Proficiency, Mastery) without fixed WPM bands | Proposed in TS-CURRICULUM-001 | Progression should reflect multidimensional evidence and learner goals |
| TS-D-040 | Allow experienced learners to bypass instruction when current evidence satisfies prerequisites | Proposed in TS-CURRICULUM-001 | Avoids forcing capable learners through unnecessary linear lessons |
| TS-D-041 | Represent task difficulty as a multidimensional vector; defer universal scalar difficulty | Proposed in TS-CURRICULUM-001 | Separates typing challenge from linguistic and domain complexity |
| TS-D-042 | Require passage-level provenance and licence metadata before publication | Proposed in TS-CURRICULUM-001 | Prevents unlicensed content reuse and preserves source traceability |
| TS-D-043 | Keep progression and recommendation logic deterministic, explainable and versioned in v1 | Proposed in TS-CURRICULUM-001 | Supports auditability and avoids premature opaque adaptation |


| TS-D-044 | Treat curriculum content as versioned product data with distinct lesson, exercise, passage and assessment entities | Proposed in TS-CONTENT-001 | Prevents duplicated scoring/content logic and preserves historical interpretation |
| TS-D-045 | Require passage-level provenance and licence evidence before publication | Proposed in TS-CONTENT-001 | Protects against unlicensed content reuse |
| TS-D-046 | Launch with a compact, quality-reviewed content library and expand after pilot | Proposed in TS-CONTENT-001 | Prioritises learning quality and validates the content model before scaling |
| TS-D-047 | Use human editorial/pedagogical review alongside automated content validation | Proposed in TS-CONTENT-001 | Automated checks cannot establish naturalness, pedagogy or legal rights |
| TS-D-048 | Manage assessment passage familiarity and preserve immutable content versions | Proposed in TS-CONTENT-001 | Prevents memorised content and silent version changes from distorting evidence |


| TS-D-049 | Keep assessment purposes distinct and use one canonical scoring engine | Proposed in TS-ASSESS-001 | Prevents inconsistent or misleading measurement |
| TS-D-050 | Entry diagnostic is optional | Proposed in TS-ASSESS-001 | Avoids making an assessment a barrier to learning |
| TS-D-051 | Experienced learner bypass is objective-specific and evidence-based | Proposed in TS-ASSESS-001 | Respects existing capability without assuming global mastery |
| TS-D-052 | Do not publish population percentiles without a validated reference sample | Proposed in TS-ASSESS-001 | Avoids unsupported comparative claims |
| TS-D-053 | V1 recommendations are deterministic, explainable and versioned | Proposed in TS-ADAPT-001 | Enables auditability and validation before ML |
| TS-D-054 | Analytics never create an opaque composite typing score | Proposed in TS-ANALYTICS-001 | Preserves meaningful capability dimensions |
| TS-D-055 | Alternative input modalities remain supported for general learning, with task-specific interpretation | Proposed in TS-ACCESS-001 | Avoids excluding assistive technology users or mislabelling physical keyboard performance |
| TS-D-056 | Raw learner-entered text is not retained by default | Proposed in TS-LOCAL-001 | Minimises privacy risk and data exposure |
| TS-D-057 | Full offline curriculum is deferred; local session recovery and resilient submission are required | Proposed in TS-LOCAL-001 | Delivers resilience without premature offline-content complexity |

| TS-D-058 | Use explicit modular-monolith module ownership and dependency direction | Proposed in architecture refinement | Limits coupling and prevents UI/data-layer leakage |
| TS-D-059 | Preserve immutable session results and versioned content/measurement references | Proposed in schema/API refinement | Protects historical interpretation and retry safety |
| TS-D-060 | Scope all private learner records to authenticated user identity server-side | Proposed in security refinement | Prevents insecure direct object references and cross-user access |
| TS-D-061 | Do not store raw typing transcripts or event streams by default | Proposed in privacy refinement | Minimises sensitive data collection and exposure |
| TS-D-062 | Use idempotent session submission with request fingerprint conflict detection | Proposed in API refinement | Makes retries safe and prevents duplicate results |
