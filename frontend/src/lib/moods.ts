import type { Entry } from "../api/client";

export type Mood =
  | "happy"
  | "excited"
  | "grateful"
  | "calm"
  | "hopeful"
  | "reflective"
  | "neutral"
  | "tired"
  | "anxious"
  | "sad"
  | "frustrated"
  | "angry";

export const MOOD_ORDER: Mood[] = [
  "happy",
  "excited",
  "grateful",
  "calm",
  "hopeful",
  "reflective",
  "neutral",
  "tired",
  "anxious",
  "sad",
  "frustrated",
  "angry"
];

// Single source of truth for mood -> color. Hex values are used inline so the
// colors render reliably without configuring a Tailwind safelist.
export const MOOD_COLORS: Record<Mood, string> = {
  happy: "#f59e0b",
  excited: "#f97316",
  grateful: "#14b8a6",
  calm: "#0ea5e9",
  hopeful: "#10b981",
  reflective: "#6366f1",
  neutral: "#64748b",
  tired: "#71717a",
  anxious: "#8b5cf6",
  sad: "#3b82f6",
  frustrated: "#f43f5e",
  angry: "#ef4444"
};

export const MOOD_LABELS: Record<Mood, string> = {
  happy: "Happy",
  excited: "Excited",
  grateful: "Grateful",
  calm: "Calm",
  hopeful: "Hopeful",
  reflective: "Reflective",
  neutral: "Neutral",
  tired: "Tired",
  anxious: "Anxious",
  sad: "Sad",
  frustrated: "Frustrated",
  angry: "Angry"
};

const EMPTY_COLOR = "#e2e8f0";

export function isMood(value: string | null | undefined): value is Mood {
  return value != null && value in MOOD_COLORS;
}

export function getMoodColor(mood: string | null | undefined): string {
  return isMood(mood) ? MOOD_COLORS[mood] : EMPTY_COLOR;
}

export function getMoodLabel(mood: string | null | undefined): string {
  return isMood(mood) ? MOOD_LABELS[mood] : "No mood";
}

// Convert an entry timestamp to a local YYYY-MM-DD key.
export function toLocalDateKey(timestamp: string): string {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Pick the representative mood for a set of entries on a single day:
// most frequent mood, tie-broken by the latest entry.
export function pickDayMood(entries: Entry[]): Mood | null {
  const moods = entries.filter((entry): entry is Entry & { mood: Mood } =>
    isMood(entry.mood)
  );
  if (moods.length === 0) return null;

  const counts = new Map<Mood, number>();
  for (const entry of moods) {
    counts.set(entry.mood, (counts.get(entry.mood) ?? 0) + 1);
  }

  const latestFirst = [...moods].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  let best: Mood = latestFirst[0].mood;
  let bestCount = counts.get(best) ?? 0;
  for (const entry of latestFirst) {
    const count = counts.get(entry.mood) ?? 0;
    if (count > bestCount) {
      best = entry.mood;
      bestCount = count;
    }
  }
  return best;
}

export type DayMoodInfo = {
  mood: Mood | null;
  count: number;
};

// Group entries by local date key and resolve a representative mood per day.
export function buildMoodByDate(entries: Entry[]): Record<string, DayMoodInfo> {
  const grouped = new Map<string, Entry[]>();
  for (const entry of entries) {
    const key = toLocalDateKey(entry.created_at);
    const bucket = grouped.get(key);
    if (bucket) {
      bucket.push(entry);
    } else {
      grouped.set(key, [entry]);
    }
  }

  const result: Record<string, DayMoodInfo> = {};
  for (const [key, dayEntries] of grouped.entries()) {
    result[key] = {
      mood: pickDayMood(dayEntries),
      count: dayEntries.length
    };
  }
  return result;
}
