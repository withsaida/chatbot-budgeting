export const TIMEZONE_CODES = ['WIB', 'WITA', 'WIT'] as const;

export type TimezoneCode = (typeof TIMEZONE_CODES)[number];

export const DEFAULT_TIMEZONE: TimezoneCode = 'WIB';
