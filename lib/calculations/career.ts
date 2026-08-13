import type { CareerEntry } from "@/types/finance";

/** Picks the latest dated revision on or before `date`; falls back to startingMonthlySalary before the first revision. */
export function monthlySalaryAt(entry: CareerEntry, date: Date): number {
  const applicable = entry.revisions
    .filter((revision) => new Date(revision.date) <= date)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return applicable[0]?.monthlySalary ?? entry.startingMonthlySalary;
}

export function currentSalaryForEntry(entry: CareerEntry, today: Date = new Date()): number {
  const asOf = entry.endDate ? new Date(entry.endDate) : today;
  return monthlySalaryAt(entry, asOf);
}

export interface CareerTimelinePoint {
  date: string;
  company: string;
  monthlySalary: number;
}

/** Normalizes a date to its calendar-month boundary for tenure coverage checks. */
function startOfCalendarMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

/** Walks calendar-month boundaries from the earliest entry through today, picking whichever entry
 * covers each month (most-recently-started entry wins on overlap); months with no covering entry are skipped. */
export function buildCareerTimeline(entries: CareerEntry[], today: Date = new Date()): CareerTimelinePoint[] {
  if (entries.length === 0) return [];

  const sorted = [...entries].sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime(),
  );
  const earliestMonth = startOfCalendarMonth(new Date(sorted[0].startDate));
  const currentMonth = startOfCalendarMonth(today);

  const points: CareerTimelinePoint[] = [];
  const addPointForDate = (date: Date) => {
    const coverageMonth = startOfCalendarMonth(date);

    const covering = sorted
      .filter((entry) => {
        const start = startOfCalendarMonth(new Date(entry.startDate));
        const end = startOfCalendarMonth(entry.endDate ? new Date(entry.endDate) : today);
        return coverageMonth >= start && coverageMonth <= end;
      })
      .at(-1);

    if (covering) {
      points.push({ date: date.toISOString(), company: covering.company, monthlySalary: monthlySalaryAt(covering, date) });
    }
  };

  for (const date = new Date(earliestMonth); date <= currentMonth; date.setMonth(date.getMonth() + 1)) {
    addPointForDate(date);
  }

  // Preserve the exact current date so late-month revisions are never omitted before the next month boundary.
  if (today.getDate() !== 1) {
    addPointForDate(today);
  }

  return points;
}
