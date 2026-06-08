import { useMemo, useState } from "react";

import type { Entry } from "../api/client";
import EntryForm from "../components/EntryForm";
import EntryList from "../components/EntryList";
import InsightPanel from "../components/InsightPanel";
import MoodCalendar from "../components/MoodCalendar";
import MoodLegend from "../components/MoodLegend";
import { toLocalDateKey } from "../lib/moods";

type Insight = {
  gist: string;
  overall_sentiment: string;
  themes: string[];
  cached: boolean;
};

type Props = {
  entries: Entry[];
  insight: Insight | null;
  onCreateEntry: (title: string, content: string) => Promise<void>;
  onDeleteEntry: (id: number) => Promise<void>;
  onRefreshInsight: () => Promise<void>;
  onLogout: () => void;
};

export default function JournalPage({
  entries,
  insight,
  onCreateEntry,
  onDeleteEntry,
  onRefreshInsight,
  onLogout
}: Props) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const visibleEntries = useMemo(() => {
    if (!selectedDate) return entries;
    return entries.filter((entry) => toLocalDateKey(entry.created_at) === selectedDate);
  }, [entries, selectedDate]);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-400 shadow-md" />
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Journal</h1>
            <p className="text-sm text-slate-500">Track your days and moods</p>
          </div>
        </div>
        <button
          className="rounded-xl bg-slate-800 px-4 py-2 text-white transition hover:bg-slate-900 active:scale-95"
          onClick={onLogout}
        >
          Logout
        </button>
      </header>

      <div className="mb-4">
        <MoodCalendar
          entries={entries}
          selectedDate={selectedDate}
          onSelectDay={setSelectedDate}
        />
        <div className="mt-3">
          <MoodLegend />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <EntryForm onSubmit={onCreateEntry} />
        <InsightPanel insight={insight} onRefresh={onRefreshInsight} />
        <div className="md:col-span-2">
          <EntryList
            entries={visibleEntries}
            onDelete={onDeleteEntry}
            title={selectedDate ? `Entries on ${selectedDate}` : "Your Entries"}
            emptyMessage={
              selectedDate
                ? "No entries on this day."
                : "No entries yet. Write your first one above."
            }
            onClearFilter={selectedDate ? () => setSelectedDate(null) : undefined}
          />
        </div>
      </div>
    </main>
  );
}
