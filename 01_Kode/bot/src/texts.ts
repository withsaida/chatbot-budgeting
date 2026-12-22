import type { Plan } from './db/plans.js';
import type { StoredPos } from './db/pos.js';
import type { ExpenseRecord } from './db/records.js';
import type { AmountError, EntryResult } from './lib/amount.js';
import {
  activeDays,
  categoryTotals,
  largestRemainder,
  posTotal,
  totalAllocation,
  unallocated,
  type Category,
} from './lib/plan.js';
import type { PosLineError } from './lib/posInput.js';
import { bufferState, dayStatus } from './lib/record.js';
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

const LINE_EXAMPLE = 'makan 20rb/hari pokok, atau gym 50rb x4 sekunder';

const posLineErrors: Record<PosLineError, string> = {
  ...amountErrors,
  format: 'Aku belum bisa membaca pos itu.',
  tanpa_nama: 'Nama posnya belum ada.',
  nama_panjang: 'Nama posnya kepanjangan, maksimal 60 huruf.',
  kali: 'Jumlah kalinya harus 1 sampai 999.',
};

const CATEGORY_TITLES: Record<Category, string> = {
  pokok: 'POKOK',
  sekunder: 'SEKUNDER',
  tabungan: 'TABUNGAN',
};

function posDetail(pos: StoredPos, days: number): string {
  if (pos.system) return 'dana cadangan';
  const amount = formatRupiah(pos.amount);
  return pos.unit === 'harian' ? `${days} hari @ ${amount}` : `jatah ${pos.times} kali @ ${amount}`;
}

const posLine = (pos: StoredPos, days: number) =>
  `${pos.name}  ${formatRupiah(posTotal(pos, days))} (${posDetail(pos, days)})`;

/** Persentase di ringkasan ini adalah komposisi alokasi (aturan hitung butir 16). */
function planSummary(plan: Plan, list: readonly StoredPos[]): string {
  const days = activeDays(plan.startDate);
  const totals = categoryTotals(list, days);
  const categories = Object.keys(CATEGORY_TITLES) as Category[];
  const percents = largestRemainder(categories.map((category) => totals[category]));

  const blocks = categories.flatMap((category, index) => {
    const own = list.filter((pos) => pos.category === category);
    if (own.length === 0) return [];
    const title = `${CATEGORY_TITLES[category]}  ${formatRupiah(totals[category])} (${percents[index]}%)`;
    return [[title, ...own.map((pos) => `  ${posLine(pos, days)}`)].join('\n')];
  });

  const allocated = totalAllocation(list, days);
  const rest = unallocated({ startingBalance: plan.startingBalance, income: 0, allocated });
  return [
    `Saldo awal: ${formatRupiah(plan.startingBalance)} (${days} hari aktif)`,
    ...blocks,
    [
      `Total alokasi: ${formatRupiah(allocated)}`,
      rest >= 0 ? `Belum dialokasikan: ${formatRupiah(rest)}` : `Kurang: ${formatRupiah(-rest)}`,
    ].join('\n'),
  ].join('\n\n');
}

const ENTRY_EXAMPLE = 'makan 25000';

type EntryError = Extract<EntryResult, { ok: false }>['reason'];

const entryErrors: Record<EntryError, string> = {
  ...amountErrors,
  tanpa_nominal: 'Nominalnya belum ada.',
  tanpa_nama: 'Nama posnya belum ada.',
};

/** Balasan setelah mencatat ke pos biasa. `limit` hanya ada untuk pos tiap hari. */
function recorded(name: string, amount: number, todayTotal: number, limit?: number): string {
  const first = `Tercatat ${formatRupiah(amount)} ke ${name}.`;
  if (limit === undefined) return `${first}\nHari ini ${name} ${formatRupiah(todayTotal)}.`;

  const { over, excess } = dayStatus(todayTotal, limit);
  const status = over ? `LEWAT ${formatRupiah(excess)}` : 'aman';
  return `${first}\nHari ini ${name} ${formatRupiah(todayTotal)} dari batas ${formatRupiah(limit)} (${status}).`;
}

function bufferLine(bufferAmount: number, spent: number): string {
  const { remaining, shortfall } = bufferState(bufferAmount, spent);
  const line = `Buffer sisa ${formatRupiah(remaining)}`;
  return shortfall > 0 ? `${line}, kurang ${formatRupiah(shortfall)}.` : `${line}.`;
}

const sumOf = (records: readonly ExpenseRecord[]) =>
  records.reduce((sum, record) => sum + record.amount, 0);

/** Catatan satu hari, dikelompokkan per kategori lalu per pos. */
function daySummary(
  date: string,
  list: readonly StoredPos[],
  records: readonly ExpenseRecord[],
): string {
  const blocks = (Object.keys(CATEGORY_TITLES) as Category[]).flatMap((category) => {
    const used = list
      .filter((pos) => pos.category === category)
      .map((pos) => ({ pos, own: records.filter((record) => record.posId === pos.id) }))
      .filter((item) => item.own.length > 0);
    if (used.length === 0) return [];

    const total = sumOf(used.flatMap((item) => item.own));
    const lines = used.flatMap(({ pos, own }) => {
      const spent = sumOf(own);
      // Catatan di Buffer adalah pengeluaran Lainnya (K24).
      if (pos.system) {
        const notes = own.map((record) => `    ${record.note}  ${formatRupiah(record.amount)}`);
        return [`  Lainnya  ${formatRupiah(spent)}`, ...notes];
      }
      if (pos.unit !== 'harian') return [`  ${pos.name}  ${formatRupiah(spent)}`];
      const { over, excess } = dayStatus(spent, pos.amount);
      const status = over ? `LEWAT ${formatRupiah(excess)}` : 'aman';
      return [
        `  ${pos.name}  ${formatRupiah(spent)} (batas ${formatRupiah(pos.amount)}, ${status})`,
      ];
    });
    return [[`${CATEGORY_TITLES[category]}  ${formatRupiah(total)}`, ...lines].join('\n')];
  });

  return [
    `Pengeluaran ${formatDate(date)}`,
    ...blocks,
    `Total hari ini: ${formatRupiah(sumOf(records))}`,
  ].join('\n\n');
}

const MAX_LABEL_NOTE = 30;

const nameOf = (record: ExpenseRecord, posName: string) =>
  record.kind === 'lainnya' ? `Lainnya (${record.note})` : posName;

/** Label tombol; catatan panjang dipotong supaya nominalnya tetap terbaca. */
function recordLabel(record: ExpenseRecord, posName: string): string {
  const note = record.note ?? '';
  const short = note.length > MAX_LABEL_NOTE ? `${note.slice(0, MAX_LABEL_NOTE)}...` : note;
  const name = record.kind === 'lainnya' ? `Lainnya (${short})` : posName;
  return `${name} ${formatRupiah(record.amount)}`;
}

const describeRecord = (record: ExpenseRecord, posName: string) =>
  `${formatRupiah(record.amount)} di ${nameOf(record, posName)} (${formatDate(record.date)})`;

export const texts = {
  bufferLine,
  recordLabel,
  chooseRecord: 'Catatan hari ini. Pilih yang mau diubah atau dihapus.',
  nothingToUndo: 'Belum ada catatan hari ini.',
  recordDetail: (record: ExpenseRecord, posName: string) => `${describeRecord(record, posName)}.`,
  askNewAmount: (record: ExpenseRecord, posName: string) =>
    `Berapa nominal yang benar untuk ${nameOf(record, posName)}?`,
  confirmDeleteRecord: (record: ExpenseRecord, posName: string) =>
    `Hapus ${describeRecord(record, posName)}?`,
  deleted: (record: ExpenseRecord, posName: string) =>
    `Dihapus: ${describeRecord(record, posName)}.`,
  changed: (record: ExpenseRecord, posName: string, amount: number) =>
    `Diubah: ${formatRupiah(record.amount)} menjadi ${formatRupiah(amount)} di ${nameOf(record, posName)} (${formatDate(record.date)}).`,
  dayTotal: (posName: string, total: number) =>
    `${posName} hari itu sekarang ${formatRupiah(total)}.`,
  daySummary,
  emptyDay: 'Belum ada pengeluaran tercatat hari ini.',
  lockFirst: 'Kunci dulu rencana kamu lewat /pos, baru pengeluaran bisa dicatat.',
  recorded,
  recordedOther: (amount: number, note: string, bufferAmount: number, spent: number) =>
    `Tercatat ${formatRupiah(amount)} sebagai Lainnya (${note}), diambil dari Buffer.\n${bufferLine(bufferAmount, spent)}`,
  entryError: (reason: EntryError) => `${entryErrors[reason]} Contoh: ${ENTRY_EXAMPLE}.`,
  choosePosFor: (name: string, amount: number) =>
    name
      ? `Pos "${name}" belum ada. ${formatRupiah(amount)} masuk ke mana?`
      : `${formatRupiah(amount)} masuk ke mana?`,
  askNote: (amount: number) => `${formatRupiah(amount)} itu untuk beli apa? Ketik catatannya.`,
  noteRequired: 'Catatannya wajib diisi. Beli apa?',
  noteTooLong: 'Catatannya kepanjangan, maksimal 200 huruf.',
  savingsNotRecorded: 'Pos Tabungan tidak menerima catatan harian karena uangnya sudah dipisahkan.',
  planSummary,
  victimOrder: (names: readonly string[]) =>
    names.length === 0
      ? 'Belum ada pos Sekunder selain Buffer.'
      : [
          'Urutan korban: kalau Buffer tidak cukup, pos nomor 1 dipotong lebih dulu.',
          ...names.map((name, index) => `${index + 1}. ${name}`),
          'Tekan ⬆ untuk memajukan pos.',
        ].join('\n'),
  rupiah: formatRupiah,
  overBudget: (shortfall: number, lines: readonly string[]) =>
    [
      `Belum bisa dikunci, kurang ${formatRupiah(shortfall)}.`,
      'Pilih pos yang mau kamu kurangi:',
      ...lines,
    ].join('\n'),
  unallocated: (rest: number) =>
    `Dana sebesar ${formatRupiah(rest)} belum dialokasikan.\nKalau pilih "Biarkan", rencana langsung dikunci dengan dana itu tetap belum dialokasikan, dan saldo awal tidak bisa diubah lagi.`,
  chooseToAdd: 'Pilih pos yang mau kamu tambah, lalu ubah nominal atau jumlah kalinya.',
  locked: 'Rencana terkunci.',
  setAsideSavings: (amount: number) =>
    `Sekarang silakan langsung sisihkan ${formatRupiah(amount)} ke celengan/rekening tabungan kamu.`,
  savingsDone: 'Sip, tabungan kamu sudah dipisahkan.',
  posLine,
  posAdded: (name: string) => `Pos ${name} tersimpan.`,
  posUpdated: 'Pos diperbarui.',
  choosePos: 'Pilih pos yang mau diubah.',
  confirmDelete: (name: string) => `Hapus pos ${name}?`,
  posRemoved: (name: string) => `Pos ${name} dihapus.`,
  timesError: 'Jumlah kalinya harus angka 1 sampai 999.',
  askEdit: {
    nominal: (name: string) => `Berapa nominal baru untuk ${name}?`,
    kali: (name: string) => `${name} mau berapa kali sebulan? Ketik angkanya.`,
  },
  nameTaken: 'Nama pos sudah ada.',
  posLineError: (reason: PosLineError) => `${posLineErrors[reason]} Contoh: ${LINE_EXAMPLE}.`,
  askCategory: (name: string, amount: number) =>
    `${name} ${formatRupiah(amount)} masuk kategori apa?`,
  askUnit: (name: string, amount: number) =>
    `${name} ${formatRupiah(amount)} itu tiap hari atau per kali? "Per kali" berarti 1 kali; kalau lebih, ketik misalnya x4.`,
  buttonExpired: 'Tombol itu sudah tidak berlaku.',
  noPlan: 'Kamu belum punya rencana bulan ini. Mulai dengan /setup.',
  askStartingBalance:
    'Berapa saldo awal kamu bulan ini? Ketik nominalnya, misalnya 2500000, 2.500.000, atau 2,5jt.',
  amountError: (reason: AmountError) =>
    `${amountErrors[reason]} Coba lagi, misalnya 2500000, 2.500.000, atau 2,5jt.`,
  balanceSaved: (amount: number, startDate: string, days: number) =>
    `Saldo awal ${formatRupiah(amount)} tersimpan.\nMulai ${formatDate(startDate)}, ada ${days} hari aktif sampai akhir bulan.\n\nSekarang tambahkan pos satu per satu, misalnya ${LINE_EXAMPLE}. Lihat daftarnya dengan /pos.`,
  planLocked: 'Rencana bulan ini sudah dikunci, saldo awal tidak bisa diubah.',
  timezone: (code: TimezoneCode) =>
    `Zona waktu kamu sekarang: ${code}.\nTanggal kamu dihitung mengikuti zona ini. Mau ganti? Pilih di bawah.`,
  timezoneChosen: (code: TimezoneCode) => `Zona waktu: ${code}`,
  start: 'Halo, ini Chatbot Budgeting (versi pengembangan)',
  tokenMissing:
    'BOT_TOKEN belum diisi. Salin .env.example menjadi .env, lalu isi BOT_TOKEN dengan token bot dev.',
} as const;
