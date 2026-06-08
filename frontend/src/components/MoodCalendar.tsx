import { useMemo, useState } from "react";

import type { Entry } from "../api/client";
import {
  buildMoodByDate,
  getMoodColor,
  getMoodLabel,
  toLocalDateKey
} from "../lib/moods";

type Props = {
  entries: Entry[];
  selectedDate?: string | null;
  onSelectDay?: (dateKey: string | null) => void;
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
];

function dateKey(year: number, monthIndex: number, day: number): string {
  const month = String(monthIndex + 1).padStart(2, "0");
  const dayStr = String(day).padStart(2, "0");
  return `${year}-${month}-${dayStr}`;
}

// Convert JS Sunday-first weekday (0..6) to Monday-first offset (0..6).
function mondayFirstOffset(jsWeekday: number): number {
  return (jsWeekday + 6) % 7;
}

export default function MoodCalendar({ entries, selectedDate, onSelectDay }: Props) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const moodByDate = useMemo(() => buildMoodByDate(entries), [entries]);
  const todayKey = toLocalDateKey(today.toISOString());

  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const leadingBlanks = mondayFirstOffset(firstOfMonth.getDay());
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1)
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  function goPrev() {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function goNext() {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleDayClick(key: string) {
    if (!onSelectDay) return;
    onSelectDay(selectedDate === key ? null : key);
  }

  return (
    <section className="rounded-2xl bg-white/90 p-5 shadow-lg ring-1 ring-slate-200/70 backdrop-blur">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Mood Calendar</h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous month"
            onClick={goPrev}
            className="rounded-lg bg-slate-100 px-3 py-1 text-slate-700 transition hover:bg-slate-200 active:scale-95"
          >
            &lt;
          </button>
          <span className="min-w-[9rem] text-center text-sm font-medium text-slate-700">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            aria-label="Next month"
            onClick={goNext}
            className="rounded-lg bg-slate-100 px-3 py-1 text-slate-700 transition hover:bg-slate-200 active:scale-95"
          >
            &gt;
          </button>
        </div>
      </div>

      <div className="mb-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400">
        {WEEKDAYS.map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, index) => {
          if (day === null) {
            return <div key={`blank-${index}`} className="aspect-square" />;
          }

          const key = dateKey(viewYear, viewMonth, day);
          const info = moodByDate[key];
          const isToday = key === todayKey;
          const isSelected = selectedDate === key;
          const color = info ? getMoodColor(info.mood) : "transparent";
          const moodLabel = info ? getMoodLabel(info.mood) : "No entries";

          const borderClass = isSelected
            ? "border-indigo-600 ring-2 ring-indigo-500/50"
            : isToday
              ? "border-slate-800 ring-2 ring-slate-800/30"
              : "border-slate-200";

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleDayClick(key)}
              title={
                info
                  ? `${key}: ${moodLabel} (${info.count} entr${info.count === 1 ? "y" : "ies"})`
                  : `${key}: No entries`
              }
              aria-label={`${key} ${moodLabel}`}
              aria-pressed={isSelected}
              className={`group relative flex aspect-square items-center justify-center rounded-lg border text-sm transition hover:scale-[1.05] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-400 ${borderClass}`}
              style={info ? { backgroundColor: color, color: "#ffffff" } : undefined}
            >
              <span className={info ? "font-semibold drop-shadow-sm" : "text-slate-500"}>
                {day}
              </span>
              {info && info.count > 1 ? (
                <span className="absolute bottom-1 right-1 rounded-full bg-white/80 px-1 text-[0.6rem] font-bold text-slate-700">
                  {info.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {selectedDate ? (
        <button
          type="button"
          onClick={() => onSelectDay?.(null)}
          className="mt-4 text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
        >
          Showing {selectedDate} · Clear filter
        </button>
      ) : null}
    </section>
  );
}
