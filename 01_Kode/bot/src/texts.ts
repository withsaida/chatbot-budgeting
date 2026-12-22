import type { AmountError } from './lib/amount.js';
import { formatRupiah } from './lib/rupiah.js';
import type { TimezoneCode } from './lib/timezone.js';

/** Semua teks yang dilihat pengguna dikumpulkan di sini (bahasa Indonesia, sapaan "kamu"). */
const amountErrors: Record<AmountError, string> = {
  format: 'Nominalnya belum bisa kubaca.',
  nol: 'Nominalnya tidak boleh nol.',
  negatif: 'Nominalnya tidak boleh minus.',
  terlalu_besar: 'Nominalnya kepanjangan, maksimal 12 digit.',
};

const MONTHS = 'Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des'.split(' ');

/** "2026-12-17" menjadi "17 Des 2026". */
function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number) as [number, number, number];
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

export const texts = {
  askStartingBalance:
    'Berapa saldo awal kamu bulan ini? Ketik nominalnya, misalnya 2500000, 2.500.000, atau 2,5jt.',
  amountError: (reason: AmountError) =>
    `${amountErrors[reason]} Coba lagi, misalnya 2500000, 2.500.000, atau 2,5jt.`,
  balanceSaved: (amount: number, startDate: string, days: number) =>
    `Saldo awal ${formatRupiah(amount)} tersimpan.\nMulai ${formatDate(startDate)}, ada ${days} hari aktif sampai akhir bulan.`,
  planLocked: 'Rencana bulan ini sudah dikunci, saldo awal tidak bisa diubah.',
  timezone: (code: TimezoneCode) =>
    `Zona waktu kamu sekarang: ${code}.\nTanggal kamu dihitung mengikuti zona ini. Mau ganti? Pilih di bawah.`,
  timezoneChosen: (code: TimezoneCode) => `Zona waktu: ${code}`,
  start: 'Halo, ini Chatbot Budgeting (versi pengembangan)',
  tokenMissing:
    'BOT_TOKEN belum diisi. Salin .env.example menjadi .env, lalu isi BOT_TOKEN dengan token bot dev.',
} as const;
