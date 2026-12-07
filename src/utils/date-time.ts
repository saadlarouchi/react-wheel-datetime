export const DEFAULT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export interface DateParts {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface TimeParts {
  hour24: string; // "00".."23"
  minute: string; // "00".."59"
}

/**
 * Safely parses an ISO date string ("YYYY-MM-DD") or Date object into { year, month, day }.
 * Falls back to today's local date when the value is null, undefined, or unparseable.
 */
export function parseDateParts(value?: string | Date | null): DateParts {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return {
      year: value.getFullYear(),
      month: value.getMonth() + 1,
      day: value.getDate(),
    };
  }

  if (typeof value === 'string' && value.trim().length > 0) {
    const match = value.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (match) {
      const year = parseInt(match[1], 10);
      const month = Math.min(12, Math.max(1, parseInt(match[2], 10)));
      const maxDay = getDaysInMonth(year, month);
      const day = Math.min(maxDay, Math.max(1, parseInt(match[3], 10)));
      return { year, month, day };
    }

    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return {
        year: parsed.getFullYear(),
        month: parsed.getMonth() + 1,
        day: parsed.getDate(),
      };
    }
  }

  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

/**
 * Formats { year, month, day } into an ISO date string ("YYYY-MM-DD").
 */
export function formatDateString(year: number, month: number, day: number): string {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Formats a date for human-readable display (e.g., "Oct 25, 2026").
 */
export function formatDisplayDate(
  year: number,
  month: number,
  day: number,
  monthNames: readonly string[] = DEFAULT_MONTH_NAMES
): string {
  const monthName = monthNames[month - 1] ?? DEFAULT_MONTH_NAMES[0];
  return `${monthName} ${day}, ${year}`;
}

/**
 * Returns the number of days in a given month (1..12), accounting for leap years.
 */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/**
 * Safely parses a "HH:mm" time string into zero-padded 24-hour parts.
 */
export function parseTimeParts(value?: string | null): TimeParts {
  if (!value || !value.includes(':')) {
    return { hour24: '09', minute: '00' };
  }
  const [rawH, rawM] = value.split(':');
  const numH = Math.min(23, Math.max(0, parseInt(rawH, 10) || 0));
  const numM = Math.min(59, Math.max(0, parseInt(rawM, 10) || 0));
  return {
    hour24: String(numH).padStart(2, '0'),
    minute: String(numM).padStart(2, '0'),
  };
}

/**
 * Converts 24-hour components into 12-hour components + AM/PM period.
 */
export function to12HourParts(hour24: string): { hour12: string; period: 'AM' | 'PM' } {
  const h = parseInt(hour24, 10) || 0;
  const period: 'AM' | 'PM' = h >= 12 ? 'PM' : 'AM';
  const h12Num = h % 12 === 0 ? 12 : h % 12;
  return {
    hour12: String(h12Num).padStart(2, '0'),
    period,
  };
}

/**
 * Converts 12-hour components + AM/PM period back into zero-padded 24-hour string.
 */
export function to24HourString(hour12: string, period: 'AM' | 'PM'): string {
  let h = parseInt(hour12, 10) || 12;
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return String(h).padStart(2, '0');
}

/**
 * Formats a "HH:mm" string for display in either 24h or 12h AM/PM format.
 */
export function formatDisplayTime(value: string, use12Hours: boolean): string {
  const { hour24, minute } = parseTimeParts(value);
  if (!use12Hours) return `${hour24}:${minute}`;
  const { hour12, period } = to12HourParts(hour24);
  return `${hour12}:${minute} ${period}`;
}
