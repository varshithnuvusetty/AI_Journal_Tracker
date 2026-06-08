import { MOOD_COLORS, MOOD_LABELS, MOOD_ORDER } from "../lib/moods";

export default function MoodLegend() {
  return (
    <div className="flex flex-wrap gap-2" aria-label="Mood color legend">
      {MOOD_ORDER.map((mood) => (
        <span
          key={mood}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm ring-1 ring-slate-200/70"
        >
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: MOOD_COLORS[mood] }}
            aria-hidden="true"
          />
          {MOOD_LABELS[mood]}
        </span>
      ))}
    </div>
  );
}
