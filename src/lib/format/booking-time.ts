export type TimePeriod = 'AM' | 'PM';

export function to24HourTime(
  hour12: number,
  minute: number,
  period: TimePeriod,
): string {
  const normalizedHour = hour12 % 12;
  const hour24 = period === 'PM' ? normalizedHour + 12 : normalizedHour;

  return `${String(hour24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function from24HourTime(time: string) {
  const [hours, minutes] = time.trim().split(':').map(Number);
  const period: TimePeriod = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;

  return {
    hour: hour12,
    minute: minutes,
    period,
  };
}

export function format12HourTime(time: string) {
  const { hour, minute, period } = from24HourTime(time);

  return `${hour}:${String(minute).padStart(2, '0')} ${period}`;
}

export function format12HourTimeRange(startTime: string, endTime: string) {
  return `${format12HourTime(startTime)} - ${format12HourTime(endTime)}`;
}

export function parseTimeToMinutes(time: string) {
  const [hours, minutes] = time.trim().split(':').map(Number);

  return hours * 60 + minutes;
}
