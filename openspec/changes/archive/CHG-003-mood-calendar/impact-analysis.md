# Impact Analysis (CHG-003)

## API

- No change. The calendar is derived entirely from the existing
  `GET /entries/` response (`mood`, `created_at`).

## Data

- No schema change. No new persistence; day selection is client-side state only.

## Frontend

- New `lib/moods.ts` is the single source of truth for mood colors/labels, used
  by the calendar, legend, and entry chips to avoid divergence.
- Mood colors are applied via inline `style={{ backgroundColor }}` (not dynamic
  Tailwind classes) so colors render reliably without a Tailwind safelist.

## Risks

- Timezone handling: entry timestamps are grouped by local date key; demo data
  is anchored at local noon to avoid day-boundary shifts.
- Multiple entries on one day collapse to a single representative color; the
  per-day count badge and click-to-filter mitigate information loss.

## Validation

- `frontend/src/__tests__/MoodCalendar.test.tsx` covers day coloring,
  most-frequent-mood selection, the click callback, and toggle-off.
- `npm run test` (6 tests passing) and `npm run build` succeed.
