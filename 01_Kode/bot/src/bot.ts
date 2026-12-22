import { Bot, GrammyError, InlineKeyboard } from 'grammy';
import type { Db } from './db/database.js';
import { createPlanStore } from './db/plans.js';
import { createUserStore } from './db/users.js';
import { parseAmount } from './lib/amount.js';
import { activeDays } from './lib/plan.js';
import { DEFAULT_TIMEZONE, localDate, TIMEZONE_CODES, type TimezoneCode } from './lib/timezone.js';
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
  const users = createUserStore(db, now);
  const plans = createPlanStore(db);
  // Chat yang sedang ditanya saldo awal. Hilang saat bot dimulai ulang; cukup /setup lagi.
  const awaitingBalance = new Set<number>();

  // Semua perintah dipasang di sini: grup dan channel tidak pernah sampai ke handler.
  const privateOnly = bot.chatType('private');

  // Perintah apa pun membatalkan pertanyaan yang masih menunggu jawaban.
  privateOnly.on('message:entities:bot_command', async (ctx, next) => {
    awaitingBalance.delete(ctx.chat.id);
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
    awaitingBalance.add(ctx.chat.id);
    await ctx.reply(texts.askStartingBalance);
  });

  privateOnly.on('message:text', async (ctx) => {
    const chatId = ctx.chat.id;
    if (!awaitingBalance.has(chatId)) return;

    const amount = parseAmount(ctx.message.text);
    if (!amount.ok) {
      await ctx.reply(texts.amountError(amount.reason));
      return;
    }

    awaitingBalance.delete(chatId);
    const timezone = users.findUser(chatId)?.timezone ?? DEFAULT_TIMEZONE;
    const startDate = localDate(now(), timezone);
    const saved = plans.saveDraft(chatId, startDate, amount.value);
    await ctx.reply(
      saved ? texts.balanceSaved(amount.value, startDate, activeDays(startDate)) : texts.planLocked,
    );
  });

  return bot;
}
