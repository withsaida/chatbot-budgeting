import { Bot, GrammyError, InlineKeyboard } from 'grammy';
import type { Db } from './db/database.js';
import { registerAddPos, addFromLine } from './handlers/addPos.js';
import { createSession } from './handlers/context.js';
import { registerDay } from './handlers/day.js';
import { answerRecordAmount, registerUndo } from './handlers/undo.js';
import { answerEdit, registerEditPos } from './handlers/editPos.js';
import { registerLock } from './handlers/lock.js';
import { registerOrder } from './handlers/order.js';
import { answerNote, recordFromText, registerRecord } from './handlers/record.js';
import { showPlan } from './handlers/views.js';
import { parseAmount } from './lib/amount.js';
import { activeDays } from './lib/plan.js';
import { DEFAULT_TIMEZONE, TIMEZONE_CODES, type TimezoneCode } from './lib/timezone.js';
import { texts } from './texts.js';

export interface BotOptions {
  token: string;
  db: Db;
  now?: () => Date;
  /** Diisi tes supaya bot tidak memanggil getMe ke Telegram. */
  botInfo?: Bot['botInfo'];
}

const timezoneKeyboard = InlineKeyboard.from([
  TIMEZONE_CODES.map((code) => InlineKeyboard.text(code, `zona:${code}`)),
]);
const timezoneButton = new RegExp(`^zona:(${TIMEZONE_CODES.join('|')})$`);

export function createBot({ token, db, now = () => new Date(), botInfo }: BotOptions): Bot {
  const bot = new Bot(token, botInfo ? { botInfo } : {});
  const session = createSession(db, now);
  const { users, plans, posStore, questions, drafts, entries } = session;

  // Semua perintah dipasang di sini: grup dan channel tidak pernah sampai ke handler.
  const privateOnly = bot.chatType('private');

  // Perintah apa pun membatalkan pertanyaan yang masih menunggu jawaban.
  privateOnly.on('message:entities:bot_command', async (ctx, next) => {
    questions.delete(ctx.chat.id);
    drafts.delete(ctx.chat.id);
    entries.delete(ctx.chat.id);
    await next();
  });

  privateOnly.command('start', async (ctx) => {
    users.ensureUser(ctx.chat.id);
    await ctx.reply(texts.start);
  });

  privateOnly.command('zona', async (ctx) => {
    const timezone = users.findUser(ctx.chat.id)?.timezone ?? DEFAULT_TIMEZONE;
    await ctx.reply(texts.timezone(timezone), { reply_markup: timezoneKeyboard });
  });

  privateOnly.callbackQuery(timezoneButton, async (ctx) => {
    const timezone = ctx.match[1] as TimezoneCode;
    users.ensureUser(ctx.chat.id);
    users.setTimezone(ctx.chat.id, timezone);
    await ctx.answerCallbackQuery(texts.timezoneChosen(timezone));
    try {
      await ctx.editMessageText(texts.timezone(timezone), { reply_markup: timezoneKeyboard });
    } catch (error) {
      // Telegram menolak edit yang isinya sama (zona yang dipilih sudah aktif).
      const unchanged =
        error instanceof GrammyError && error.description.includes('message is not modified');
      if (!unchanged) throw error;
    }
  });

  privateOnly.command('setup', async (ctx) => {
    users.ensureUser(ctx.chat.id);
    if (session.currentPlan(ctx.chat.id)?.status === 'terkunci') {
      await ctx.reply(texts.planLocked);
      return;
    }
    questions.set(ctx.chat.id, { kind: 'saldo' });
    await ctx.reply(texts.askStartingBalance);
  });

  // /ubah untuk mengubah pos setelah dikunci menyusul di I5-03; urutan korban sudah bisa.
  privateOnly.command(['pos', 'ubah'], async (ctx) => {
    const plan = session.currentPlan(ctx.chat.id);
    if (!plan) {
      await ctx.reply(texts.noPlan);
      return;
    }
    posStore.ensureBuffer(plan.id);
    await showPlan(ctx, session, plan);
  });

  registerAddPos(privateOnly, session);
  registerEditPos(privateOnly, session);
  registerLock(privateOnly, session);
  registerOrder(privateOnly, session);
  registerRecord(privateOnly, session);
  registerDay(privateOnly, session);
  registerUndo(privateOnly, session);

  privateOnly.on('message:text', async (ctx) => {
    const chatId = ctx.chat.id;
    const text = ctx.message.text;
    // Perintah yang tidak dikenal tidak dianggap sebagai pos.
    if (text.startsWith('/')) return;

    const question = questions.get(chatId);
    if (question?.kind === 'saldo') {
      const amount = parseAmount(text);
      if (!amount.ok) {
        await ctx.reply(texts.amountError(amount.reason));
        return;
      }
      questions.delete(chatId);
      const startDate = session.today(chatId);
      if (!plans.saveDraft(chatId, startDate, amount.value)) {
        await ctx.reply(texts.planLocked);
        return;
      }
      posStore.ensureBuffer(session.currentPlan(chatId)!.id);
      await ctx.reply(texts.balanceSaved(amount.value, startDate, activeDays(startDate)));
      return;
    }

    const plan = session.currentPlan(chatId);
    if (!plan) return;
    if (plan.status === 'terkunci') {
      if (question?.kind === 'ubah') {
        await answerRecordAmount(ctx, session, plan, question.recordId, text);
      } else if (question?.kind === 'catatan') {
        await answerNote(ctx, session, plan, question.amount, text);
      } else {
        await recordFromText(ctx, session, plan, text);
      }
      return;
    }
    posStore.ensureBuffer(plan.id);
    if (question?.kind === 'nominal' || question?.kind === 'kali') {
      await answerEdit(ctx, session, plan, question, text);
      return;
    }
    await addFromLine(ctx, session, plan, text);
  });

  return bot;
}
