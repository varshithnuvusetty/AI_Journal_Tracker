# Tasks (CHG-003)

1. Add `frontend/src/lib/moods.ts` with mood -> color/label map and helpers
   (`getMoodColor`, `getMoodLabel`, `pickDayMood`, `buildMoodByDate`,
   `toLocalDateKey`).
2. Build `MoodCalendar.tsx` (month grid, Mon-first, today ring, prev/next
   navigation, day coloring, multi-entry count badge).
3. Build `MoodLegend.tsx` (12 colored mood chips).
4. Wire calendar + legend into `JournalPage.tsx`; color mood chips in
   `EntryList.tsx`.
5. Add click-to-filter: selecting a day filters the entry list; provide a
   clear/show-all control and toggle-off behavior.
6. Modernize styling (gradient background, rounded cards, transitions).
7. Add `MoodCalendar.test.tsx` (day coloring, mixed-mood selection, click
   callback, toggle-off).
8. Add `scripts/seed_entries.py` for local demo data across dates/moods.
9. Verify with `npm run test` and `npm run build`.
