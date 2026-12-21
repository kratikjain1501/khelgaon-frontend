const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(value: number) {
  return String(value).padStart(2, '0');
}

/** Formats a date-only (`yyyy-mm-dd`) or timestamp value as `dd/mm/yyyy`. */
export function formatDate(
  value: string | Date | null | undefined,
  fallback = '—',
) {
  if (!value) {
    return fallback;
  }

  if (typeof value === 'string') {
    // Date-only values are rearranged as text so the day never shifts with the timezone.
    const dateOnly = DATE_ONLY_PATTERN.exec(value.trim());

    if (dateOnly) {
      return `${dateOnly[3]}/${dateOnly[2]}/${dateOnly[1]}`;
    }
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return typeof value === 'string' ? value : fallback;
  }

  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/** Formats a timestamp as `dd/mm/yyyy, hh:mm AM/PM` in the viewer's local time. */
export function formatDateTime(
  value: string | Date | null | undefined,
  fallback = '—',
) {
  if (!value) {
    return fallback;
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return typeof value === 'string' ? value : fallback;
  }

  const hours = date.getHours();
  const period = hours < 12 ? 'AM' : 'PM';

  return `${formatDate(date)}, ${pad(hours % 12 || 12)}:${pad(date.getMinutes())} ${period}`;
}
