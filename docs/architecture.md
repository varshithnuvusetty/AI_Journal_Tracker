# Architecture

## System Context

FastAPI serves both API and built frontend assets. Business data is stored in SQLite through SQLModel. AI capabilities are provided by Gemini via direct REST calls.

```mermaid
flowchart LR
  browser[BrowserReactApp] --> api[FastAPIBackend]
  api --> db[(SQLiteJournalDb)]
  api --> gemini[GeminiApi]
```

## Backend Request Flow

```mermaid
flowchart TD
  request[HTTPRequest] --> limiter[SlowApiLimiter]
  limiter --> auth[AuthDependency]
  auth --> router[RouterHandler]
  router --> session[SQLModelSession]
  session --> db[(journal.db)]
  router --> response[HTTPResponse]
```

## Auth Flow

```mermaid
flowchart LR
  register[RegisterRequest] --> hash[HashPassword]
  hash --> saveUser[InsertUser]
  saveUser --> userResp[UserReadResponse]

  login[LoginRequest] --> verify[VerifyPassword]
  verify --> token[CreateJwt]
  token --> tokenResp[TokenResponse]
```

## Entry + LLM Flow

```mermaid
flowchart LR
  create[CreateEntry] --> classify[ClassifyMoodGemini]
  classify --> persist[PersistEntry]
  persist --> created[EntryCreated]
```

## Weekly Insight Flow

```mermaid
flowchart LR
  weeklyReq[WeeklyInsightRequest] --> checkCache[CheckWeeklySummaryCache]
  checkCache -->|hit| cachedResp[ReturnCachedInsight]
  checkCache -->|miss| analyze[AnalyzeWeekWithGemini]
  analyze --> store[StoreWeeklySummary]
  store --> freshResp[ReturnFreshInsight]
```

## Frontend Mood Calendar Flow (CHG-003)

The calendar reuses the existing entries response. Mood color mapping lives in a
single module so the calendar, legend, and entry chips never diverge. Selecting a
day filters the list via client-side state only (no extra API call).

```mermaid
flowchart LR
  entries[EntriesFromApi] --> group[GroupByLocalDate]
  group --> pick[pickDayMood_mostFrequent]
  pick --> color[getMoodColor]
  color --> cell[CalendarDayCell]
  color --> legend[MoodLegend]
  cell -->|click| select[SelectedDateState]
  select --> filter[FilteredEntryList]
```

## Frontend Component Structure

```text
frontend/src/
├── api/client.ts          # fetch + JWT handling
├── lib/moods.ts           # mood -> color/label map + helpers (single source)
├── components/
│   ├── EntryForm.tsx
│   ├── EntryList.tsx      # colored mood chips, day-filter heading
│   ├── InsightPanel.tsx
│   ├── MoodCalendar.tsx   # month grid, day coloring, click-to-filter
│   └── MoodLegend.tsx
├── pages/
│   ├── JournalPage.tsx    # holds selected-day state, composes the view
│   └── LoginPage.tsx
└── App.tsx                # auth + data fetching
```

## Folder Structure (target)

```text
FASTAPI_JOURNAL/
├── backend/
│   └── app/
├── frontend/
├── tests/
├── specs/
│   └── journal/
├── openspec/
│   └── changes/
├── docs/
│   ├── interview/
│   ├── harness-traces/
│   └── *.md
└── .cursor/
```
