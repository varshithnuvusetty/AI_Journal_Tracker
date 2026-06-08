import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { Entry } from "../api/client";
import MoodCalendar from "../components/MoodCalendar";
import { MOOD_COLORS } from "../lib/moods";

function makeEntry(id: number, mood: string, date: Date): Entry {
  return {
    id,
    title: `Entry ${id}`,
    content: "content",
    mood,
    created_at: date.toISOString(),
    updated_at: date.toISOString()
  };
}

// Build a local date inside the currently displayed month so the calendar
// (which opens on today's month) renders the cell on initial mount.
function dayInCurrentMonth(day: number, hour = 12): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), day, hour, 0, 0);
}

function dateKeyFor(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

describe("MoodCalendar", () => {
  it("colors a day cell by its entry mood", () => {
    const date = dayInCurrentMonth(10);
    const entries = [makeEntry(1, "happy", date)];

    render(<MoodCalendar entries={entries} />);

    const cell = screen.getByLabelText(`${dateKeyFor(date)} Happy`);
    expect(cell).toHaveStyle({ backgroundColor: MOOD_COLORS.happy });
  });

  it("picks the most frequent mood when a day has mixed moods", () => {
    const date = dayInCurrentMonth(12);
    const entries = [
      makeEntry(1, "sad", date),
      makeEntry(2, "happy", new Date(date.getTime() + 1000)),
      makeEntry(3, "happy", new Date(date.getTime() + 2000))
    ];

    render(<MoodCalendar entries={entries} />);

    const cell = screen.getByLabelText(`${dateKeyFor(date)} Happy`);
    expect(cell).toHaveStyle({ backgroundColor: MOOD_COLORS.happy });
  });

  it("invokes onSelectDay with the clicked day's date key", () => {
    const date = dayInCurrentMonth(8);
    const entries = [makeEntry(1, "calm", date)];
    const onSelectDay = vi.fn();

    render(<MoodCalendar entries={entries} onSelectDay={onSelectDay} />);

    fireEvent.click(screen.getByLabelText(`${dateKeyFor(date)} Calm`));
    expect(onSelectDay).toHaveBeenCalledWith(dateKeyFor(date));
  });

  it("toggles the selection off when the selected day is clicked again", () => {
    const date = dayInCurrentMonth(8);
    const key = dateKeyFor(date);
    const entries = [makeEntry(1, "calm", date)];
    const onSelectDay = vi.fn();

    render(
      <MoodCalendar entries={entries} selectedDate={key} onSelectDay={onSelectDay} />
    );

    fireEvent.click(screen.getByLabelText(`${key} Calm`));
    expect(onSelectDay).toHaveBeenCalledWith(null);
  });
});
