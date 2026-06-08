import type { Entry } from "../api/client";
import { getMoodColor, getMoodLabel } from "../lib/moods";

type Props = {
  entries: Entry[];
  onDelete: (id: number) => Promise<void>;
  title?: string;
  emptyMessage?: string;
  onClearFilter?: () => void;
};

export default function EntryList({
  entries,
  onDelete,
  title = "Your Entries",
  emptyMessage = "No entries yet. Write your first one above.",
  onClearFilter
}: Props) {
  return (
    <section className="rounded-2xl bg-white/90 p-5 shadow-lg ring-1 ring-slate-200/70 backdrop-blur">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        {onClearFilter ? (
          <button
            type="button"
            onClick={onClearFilter}
            className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-200 active:scale-95"
          >
            Show all
          </button>
        ) : null}
      </div>
      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">{emptyMessage}</p>
      ) : null}
      <ul className="space-y-3">
        {entries.map((entry) => (
          <li
            key={entry.id}
            className="rounded-xl border border-slate-200 p-4 transition hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-medium text-slate-800">{entry.title}</h3>
              <button
                onClick={() => onDelete(entry.id)}
                className="rounded-lg bg-rose-600 px-2.5 py-1 text-sm text-white transition hover:bg-rose-700 active:scale-95"
              >
                Delete
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-700">{entry.content}</p>
            {entry.mood ? (
              <span
                className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold text-white shadow-sm"
                style={{ backgroundColor: getMoodColor(entry.mood) }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full bg-white/90"
                  aria-hidden="true"
                />
                {getMoodLabel(entry.mood)}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
