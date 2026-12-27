export interface CalendarEvent {
  slug: string;
  title: string;
  summary?: string;
  startAt: string;
  endAt?: string;
  city: string;
  country: string;
  venueName?: string;
}

const DEFAULT_DURATION_MS = 2 * 60 * 60 * 1000;

function toIcsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function escapeText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/** RFC 5545 limits a content line to 75 octets; continuation lines start with a space. */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = '';
  let size = 0;
  for (const char of line) {
    const charSize = encoder.encode(char).length;
    if (size + charSize > 74) {
      parts.push(current);
      current = '';
      size = 0;
    }
    current += char;
    size += charSize;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

export function buildIcs(event: CalendarEvent, eventUrl: string, now = new Date()): string {
  const start = new Date(event.startAt);
  const end = event.endAt ? new Date(event.endAt) : new Date(start.getTime() + DEFAULT_DURATION_MS);
  const location = [event.venueName, event.city, event.country].filter(Boolean).join(', ');

  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//FranchiseDunia//Events//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${event.slug}@franchisedunia`,
      `DTSTAMP:${toIcsDate(now)}`,
      `DTSTART:${toIcsDate(start)}`,
      `DTEND:${toIcsDate(end)}`,
      `SUMMARY:${escapeText(event.title)}`,
      `DESCRIPTION:${escapeText([event.summary, eventUrl].filter(Boolean).join('\n\n'))}`,
      `LOCATION:${escapeText(location)}`,
      `URL:${eventUrl}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Event reminder',
      'TRIGGER:-P1D',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .map(foldLine)
      .join('\r\n') + '\r\n'
  );
}

export function downloadIcs(event: CalendarEvent): void {
  const eventUrl = `${window.location.origin}/events?event=${encodeURIComponent(event.slug)}`;
  const blob = new Blob([buildIcs(event, eventUrl)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.slug}.ics`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return (
    Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second')) -
    instant.getTime()
  );
}

/** The reverse of zonedTimeToUtc: a UTC time as a datetime-local value in the given IANA zone. */
export function utcToZonedTime(utcIso: string, timeZone: string): string {
  const instant = new Date(utcIso);
  instant.setUTCSeconds(0, 0);
  return new Date(instant.getTime() + zoneOffsetMs(instant, timeZone)).toISOString().slice(0, 16);
}

/** Converts a datetime-local value ("2027-03-18T10:00") in the given IANA zone to a UTC Date. */
export function zonedTimeToUtc(localValue: string, timeZone: string): Date {
  const asUtc = new Date(`${localValue}:00Z`);
  const firstPass = new Date(asUtc.getTime() - zoneOffsetMs(asUtc, timeZone));
  // Second pass corrects times that sit next to a daylight-saving change.
  return new Date(asUtc.getTime() - zoneOffsetMs(firstPass, timeZone));
}
