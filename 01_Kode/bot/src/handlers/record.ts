import { InlineKeyboard } from 'grammy';
import type { Plan } from '../db/plans.js';
import type { StoredPos } from '../db/pos.js';
import { parseEntry } from '../lib/amount.js';
import { texts } from '../texts.js';
import type { PrivateComposer, PrivateContext, Session } from './context.js';
import { editScreen } from './views.js';

const MAX_NOTE_LENGTH = 200;
/** Nama yang berarti "di luar pos" (K11, K24). */
const OTHER_NAMES = ['lainnya', 'buffer'];

let entrySeq = 0;

/** Pos yang bisa dipilih: bukan Tabungan (aturan 8) dan bukan Buffer. */
const choices = (list: readonly StoredPos[]) =>
  list.filter((pos) => !pos.system && pos.category !== 'tabungan');

/** Menyimpan catatan ke pos biasa dan menyusun balasannya. */
function saveToPos(
  session: Session,
  chatId: number,
  plan: Plan,
  pos: StoredPos,
  amount: number,
): string {
  const date = session.today(chatId);
  session.records.add({ posId: pos.id, date, amount, note: null, kind: 'pos' });
  const todayTotal = session.records
    .listByDate(plan.id, date)
    .filter((record) => record.posId === pos.id)
    .reduce((sum, record) => sum + record.amount, 0);
  return texts.recorded(
    pos.name,
    amount,
    todayTotal,
    pos.unit === 'harian' ? pos.amount : undefined,
  );
}

/** Menyimpan pengeluaran Lainnya, diambil dari Buffer, dan menyusun balasannya. */
function saveOther(
  session: Session,
  chatId: number,
  plan: Plan,
  amount: number,
  note: string,
): string {
  const buffer = session.posStore.list(plan.id).find((pos) => pos.system)!;
  const date = session.today(chatId);
  session.records.add({ posId: buffer.id, date, amount, note, kind: 'lainnya' });
  return texts.recordedOther(amount, note, buffer.amount, session.records.otherTotal(plan.id));
}

export async function recordFromText(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  text: string,
): Promise<void> {
  const chatId = ctx.chat.id;
  session.entries.delete(chatId);

  const entry = parseEntry(text);
  // Angka saja tetap bisa dicatat: posnya dipilih lewat tombol.
  const bare = !entry.ok && entry.reason === 'tanpa_nama' ? parseEntry(`x ${text}`) : undefined;
  const parsed = bare?.ok ? { ...bare, name: '' } : entry;
  if (!parsed.ok) {
    await ctx.reply(texts.entryError(parsed.reason));
    return;
  }

  const { name, amount } = parsed;
  const wanted = name.toLocaleLowerCase('id');
  if (OTHER_NAMES.includes(wanted)) {
    session.questions.set(chatId, { kind: 'catatan', amount });
    await ctx.reply(texts.askNote(amount));
    return;
  }

  const list = session.posStore.list(plan.id);
  const match = list.find((pos) => pos.name.toLocaleLowerCase('id') === wanted);
  if (match?.category === 'tabungan') {
    await ctx.reply(texts.savingsNotRecorded);
    return;
  }
  if (match) {
    await ctx.reply(saveToPos(session, chatId, plan, match, amount));
    return;
  }

  entrySeq += 1;
  session.entries.set(chatId, { seq: entrySeq, amount, name: name.slice(0, MAX_NOTE_LENGTH) });
  const keyboard = new InlineKeyboard();
  for (const pos of choices(list)) keyboard.text(pos.name, `rec:${entrySeq}:${pos.id}`).row();
  keyboard.text('Lainnya (di luar pos)', `rec:${entrySeq}:lain`);
  await ctx.reply(texts.choosePosFor(name, amount), { reply_markup: keyboard });
}

export async function answerNote(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  amount: number,
  text: string,
): Promise<void> {
  const note = text.trim();
  if (!note || note.length > MAX_NOTE_LENGTH) {
    await ctx.reply(note ? texts.noteTooLong : texts.noteRequired);
    return;
  }
  session.questions.delete(ctx.chat.id);
  await ctx.reply(saveOther(session, ctx.chat.id, plan, amount, note));
}

export function registerRecord(chat: PrivateComposer, session: Session): void {
  chat.callbackQuery(/^rec:(\d+):(\d+|lain)$/, async (ctx) => {
    await ctx.answerCallbackQuery();
    const context = ctx as unknown as PrivateContext;
    const chatId = context.chat.id;
    const [, seq, choice] = ctx.match as RegExpMatchArray;
    const entry = session.entries.get(chatId);
    const plan = session.currentPlan(chatId);
    if (!entry || entry.seq !== Number(seq) || plan?.status !== 'terkunci') {
      await ctx.reply(texts.buttonExpired);
      return;
    }
    const pos = choices(session.posStore.list(plan.id)).find((item) => item.id === Number(choice));
    if (choice !== 'lain' && !pos) return;

    // Dihapus dulu supaya tombol yang ditekan dua kali tidak mencatat dua kali.
    session.entries.delete(chatId);
    const empty = new InlineKeyboard();
    if (pos) {
      await editScreen(context, saveToPos(session, chatId, plan, pos, entry.amount), empty);
    } else if (entry.name) {
      await editScreen(context, saveOther(session, chatId, plan, entry.amount, entry.name), empty);
    } else {
      session.questions.set(chatId, { kind: 'catatan', amount: entry.amount });
      await editScreen(context, texts.askNote(entry.amount), empty);
    }
  });
}
