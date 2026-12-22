export const TIMEZONE_CODES = ['WIB', 'WITA', 'WIT'] as const;

export type TimezoneCode = (typeof TIMEZONE_CODES)[number];

export const DEFAULT_TIMEZONE: TimezoneCode = 'WIB';

const IANA: Record<TimezoneCode, string> = {
  WIB: 'Asia/Jakarta',
  WITA: 'Asia/Makassar',
  WIT: 'Asia/Jayapura',
};

/** Tanggal (YYYY-MM-DD) pada zona waktu pengguna. */
export function localDate(instant: Date, timezone: TimezoneCode): string {
  // Locale en-CA menulis tanggal dalam urutan tahun-bulan-hari.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: IANA[timezone],
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant);
}
