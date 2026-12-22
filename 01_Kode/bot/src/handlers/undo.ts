import { InlineKeyboard } from 'grammy';
import type { Plan } from '../db/plans.js';
import type { ExpenseRecord } from '../db/records.js';
import { parseAmount } from '../lib/amount.js';
import { texts } from '../texts.js';
import type { PrivateComposer, PrivateContext, Session } from './context.js';
import { lockedPlan } from './day.js';
import { editScreen } from './views.js';

/** Hanya catatan hari ini yang bisa diubah atau dihapus (K43). */
const todayRecords = (session: Session, chatId: number, plan: Plan) =>
  session.records.listByDate(plan.id, session.today(chatId));

const posName = (session: Session, plan: Plan, record: ExpenseRecord) =>
  session.posStore.find(plan.id, record.posId)!.name;

/** Daftar catatan hari ini, terbaru paling atas. */
function listKeyboard(session: Session, plan: Plan, records: ExpenseRecord[]): InlineKeyboard {
  const keyboard = new InlineKeyboard();
  for (const record of [...records].reverse()) {
    const label = texts.recordLabel(record, posName(session, plan, record));
    keyboard.text(label, `log:${record.id}`).row();
  }
  return keyboard;
}

/** Keadaan pos atau Buffer sesudah sebuah catatan diubah atau dihapus. */
function afterChange(session: Session, plan: Plan, record: ExpenseRecord): string {
  const pos = session.posStore.find(plan.id, record.posId)!;
  if (record.kind === 'lainnya') {
    return texts.bufferLine(pos.amount, session.records.otherTotal(plan.id));
  }
  const total = session.records
    .listByDate(plan.id, record.date)
    .filter((item) => item.posId === pos.id)
    .reduce((sum, item) => sum + item.amount, 0);
  return texts.dayTotal(pos.name, total);
}

/** Jawaban ketikan untuk nominal baru. */
export async function answerRecordAmount(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  recordId: number,
  text: string,
): Promise<void> {
  const chatId = ctx.chat.id;
  const record = todayRecords(session, chatId, plan).find((item) => item.id === recordId);
  if (!record) {
    session.questions.delete(chatId);
    await ctx.reply(texts.buttonExpired);
    return;
  }
  const amount = parseAmount(text);
  if (!amount.ok) {
    await ctx.reply(texts.amountError(amount.reason));
    return;
  }
  session.questions.delete(chatId);
  session.records.setAmount(record.id, amount.value);
  const changed = texts.changed(record, posName(session, plan, record), amount.value);
  await ctx.reply(`${changed}\n${afterChange(session, plan, record)}`);
}

export function registerUndo(chat: PrivateComposer, session: Session): void {
  chat.command('undo', async (ctx) => {
    const plan = await lockedPlan(ctx, session);
    if (!plan) return;
    const records = todayRecords(session, ctx.chat.id, plan);
    if (records.length === 0) {
      await ctx.reply(texts.nothingToUndo);
      return;
    }
    await ctx.reply(texts.chooseRecord, {
      reply_markup: listKeyboard(session, plan, records),
    });
  });

  chat.callbackQuery(/^(?:log:list|(log|logedit|logdel|logyes):(\d+))$/, async (ctx) => {
    await ctx.answerCallbackQuery();
    const context = ctx as unknown as PrivateContext;
    const chatId = context.chat.id;
    session.questions.delete(chatId);
    const [, action, id] = ctx.match as RegExpMatchArray;
    const plan = session.currentPlan(chatId);
    if (plan?.status !== 'terkunci') {
      await ctx.reply(texts.buttonExpired);
      return;
    }

    const records = todayRecords(session, chatId, plan);
    if (!action) {
      const text = records.length > 0 ? texts.chooseRecord : texts.nothingToUndo;
      await editScreen(context, text, listKeyboard(session, plan, records));
      return;
    }

    const record = records.find((item) => item.id === Number(id));
    if (!record) {
      await ctx.reply(texts.buttonExpired);
      return;
    }
    const name = posName(session, plan, record);

    if (action === 'log') {
      const keyboard = new InlineKeyboard()
        .text('Ubah nominal', `logedit:${record.id}`)
        .text('Hapus', `logdel:${record.id}`)
        .row()
        .text('Kembali', 'log:list');
      await editScreen(context, texts.recordDetail(record, name), keyboard);
    } else if (action === 'logedit') {
      session.questions.set(chatId, { kind: 'ubah', recordId: record.id });
      await ctx.reply(texts.askNewAmount(record, name));
    } else if (action === 'logdel') {
      const keyboard = new InlineKeyboard()
        .text('Ya, hapus', `logyes:${record.id}`)
        .text('Batal', `log:${record.id}`);
      await editScreen(context, texts.confirmDeleteRecord(record, name), keyboard);
    } else {
      session.records.remove(record.id);
      const deleted = `${texts.deleted(record, name)}\n${afterChange(session, plan, record)}`;
      await editScreen(context, deleted, new InlineKeyboard());
    }
  });
}
