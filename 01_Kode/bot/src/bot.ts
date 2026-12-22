import { Bot, GrammyError, InlineKeyboard } from 'grammy';
import type { Db } from './db/database.js';
import { createUserStore } from './db/users.js';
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
  const users = createUserStore(db, now);

  // Semua perintah dipasang di sini: grup dan channel tidak pernah sampai ke handler.
  const privateOnly = bot.chatType('private');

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

  return bot;
}
