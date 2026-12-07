# UX and Design Direction

**Status:** Directional design brief; not a final visual system.

## Design intent

TypeShii should feel like a carefully designed professional instrument for developing a skill: focused, precise, mature, confident and calm.

The interface should combine:
- editorial clarity;
- a focused typing workspace;
- high-quality data visualisation;
- restrained, purposeful interaction;
- clear instructional hierarchy; and
- a distinctive visual identity.

Avoid:
- childish or cartoon-like educational visuals;
- generic SaaS dashboard templates;
- obvious AI-generated gradients and decorative clutter;
- copying Monkeytype's identity;
- excessive badges, gamification and celebratory noise;
- oversized icons that displace useful information;
- dense analytics shown before they are useful.

## Exploratory visual direction

The following palette is a starting hypothesis only and must pass contrast and usability checks before approval:

| Token | Exploratory value | Intended role |
|---|---|---|
| Obsidian | `#17191C` | Dark surfaces / primary ink |
| Chalk | `#F5F4F0` | Light surface |
| Slate | `#777B82` | Secondary text / neutral |
| Electric lime | `#B8F36B` | Focused accent / positive progress |

Do not treat these values as locked. Confirm light and dark theme contrast, semantic states, focus indicators and chart accessibility.

## Typography roles

- Display typeface: distinctive but restrained, for product identity and major headings.
- UI typeface: highly readable sans-serif.
- Numeric typography: tabular figures for WPM, time and analytics.
- Typing passage: highly legible text with adjustable size and line height.
- Code passages: monospaced font with careful whitespace handling.
- Labels: compact and clear; avoid excessive uppercase microcopy.

Font selection and licensing must be checked before production.

## Layout and interaction principles

- Prioritise the typing passage and input focus.
- Keep session metrics stable; avoid layout shifts during typing.
- Use consistent spacing, grid and alignment.
- Use restrained borders and shadows.
- Avoid motion that competes with typing.
- Support reduced-motion preferences.
- Provide clear loading, empty, error, offline and success states.
- Keep navigation understandable without forcing the five learning environments into five top-level tabs.

## Typing workspace

Recommended structure:
1. compact session header and task context;
2. concise objective or mode label;
3. optional metric strip;
4. central passage and input experience;
5. optional virtual keyboard or guidance panel;
6. pause/exit controls;
7. post-session result and next action.

During assessment, avoid revealing answers or guidance that invalidates the assessment. Learners should be able to choose practice feedback settings where appropriate.

## Dashboard

The first screen after login should answer:
- How am I doing?
- What has improved?
- What should I do next?

Show a concise summary first. Put detailed analytics behind deliberate navigation rather than displaying every metric at once.

## Screen inventory

- Public landing / product explanation.
- Sign-up, login and recovery.
- Onboarding and preference setup.
- Diagnostic setup, active assessment and results.
- Learner home / overview.
- Learning path, lesson and lesson completion.
- Practice recommendation and practice workspace.
- Professional domain and passage selection.
- Session result.
- Progress analytics and history.
- Profile, goals, layout and accessibility settings.
- Data export and deletion controls.
- Admin content management and platform operations.

## Design system components

Buttons, fields, navigation, cards, tabs, dialogs, tooltips, progress indicators, metric displays, charts, keyboard keys, virtual keyboard, passage renderer, error markers, session controls, skeletons, notifications, empty states and accessible feedback components.

## Accessibility

Target WCAG 2.2 AA. Include keyboard navigation, visible focus, semantic structure, accessible names, screen-reader announcements, sufficient contrast, text resizing, reduced motion, sound controls and non-colour-only indicators. Charts and keyboard heatmaps require text or tabular alternatives.

## Required design validation

Before finalising the design:
- test the typing workspace with beginners and experienced typists;
- test narrow viewports and touch-only devices;
- verify light and dark theme contrast;
- test keyboard-only operation;
- test screen-reader announcements;
- validate chart and heatmap alternatives;
- ensure the visual system feels distinctive rather than template-generated.
