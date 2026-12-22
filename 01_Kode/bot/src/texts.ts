import type { TimezoneCode } from './lib/timezone.js';

/** Semua teks yang dilihat pengguna dikumpulkan di sini (bahasa Indonesia, sapaan "kamu"). */
export const texts = {
  timezone: (code: TimezoneCode) =>
    `Zona waktu kamu sekarang: ${code}.\nTanggal kamu dihitung mengikuti zona ini. Mau ganti? Pilih di bawah.`,
  timezoneChosen: (code: TimezoneCode) => `Zona waktu: ${code}`,
  start: 'Halo, ini Chatbot Budgeting (versi pengembangan)',
  tokenMissing:
    'BOT_TOKEN belum diisi. Salin .env.example menjadi .env, lalu isi BOT_TOKEN dengan token bot dev.',
} as const;
