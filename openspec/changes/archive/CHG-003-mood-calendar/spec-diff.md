# Spec Diff (CHG-003)

## Added Requirements (Frontend)

For the authenticated journal view:

- The UI renders a monthly mood calendar built from the existing entries
  response; no new API call is introduced.
- Each calendar day is colored by that day's representative mood. When a day has
  multiple entries with different moods, the most frequent mood is used,
  tie-broken by the latest entry that day.
- A legend maps all 12 mood labels (`happy, excited, grateful, calm, hopeful,
  reflective, neutral, tired, anxious, sad, frustrated, angry`) to their colors.
- Clicking a calendar day filters the entry list to that day's entries; a
  "Show all" / "Clear filter" control restores the full list. Re-clicking the
  selected day clears the filter.
- Entry mood is shown as a colored chip using the same color source.

## Unchanged

- All backend endpoints, schemas, and persistence behavior are unchanged.
- Mood values continue to originate from AI classification or manual override
  (see CHG-002).
