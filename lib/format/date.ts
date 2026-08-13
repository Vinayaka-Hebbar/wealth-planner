import { addMonths, format } from "date-fns";

export function monthLabel(startDate: string, monthIndex: number): string {
  return format(addMonths(new Date(startDate), monthIndex), "MMM yyyy");
}

export function addMonthsIso(startDate: string, monthIndex: number): string {
  return addMonths(new Date(startDate), monthIndex).toISOString();
}

export function monthsBetweenNowAnd(targetDate: string): number {
  const now = new Date();
  const target = new Date(targetDate);
  return Math.max(
    0,
    (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth()),
  );
}

export function formatMonthYear(iso: string): string {
  return format(new Date(iso), "MMMM yyyy");
}

export function yearLabel(startDate: string, yearIndex: number): string {
  return format(addMonths(new Date(startDate), (yearIndex - 1) * 12), "yyyy");
}
