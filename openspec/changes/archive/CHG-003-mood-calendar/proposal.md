# CHG-003: Mood Calendar and Modern UI

## Type

Additive frontend feature

## Summary

Add an interactive monthly mood calendar to the React frontend that colors each
day by that day's mood, a mood-to-color legend, and click-to-filter so selecting
a day shows only that day's entries. Modernize the overall UI (gradient
background, rounded cards, transitions, colored mood chips).

## Why

The journal already captures `mood` and `created_at` per entry, but the UI only
showed entries as a flat list. A calendar makes emotional patterns visible at a
glance and makes the product feel modern and interactive, improving the demo and
interview walkthrough.

## Scope

- New frontend module `frontend/src/lib/moods.ts` (single source of truth for
  mood -> color/label mapping and helpers).
- New components `frontend/src/components/MoodCalendar.tsx` and
  `frontend/src/components/MoodLegend.tsx`.
- Integration in `frontend/src/pages/JournalPage.tsx` (calendar + legend +
  selected-day filter state) and colored mood chips in
  `frontend/src/components/EntryList.tsx`.
- UI polish in `frontend/src/styles.css`, `EntryForm.tsx`, `InsightPanel.tsx`.
- Frontend tests in `frontend/src/__tests__/MoodCalendar.test.tsx`.
- Local demo data helper `scripts/seed_entries.py` (varied dates and moods).

## Non-Goals

- No backend or API changes (uses the existing `listEntries()` payload).
- No new heavy calendar/date dependency (lightweight custom grid).
- No persistence of calendar interactions (selection is client-side only).
