import { Bot } from 'grammy';
import type { Db } from './db/database.js';
import { createUserStore } from './db/users.js';
import { texts } from './texts.js';

export interface BotOptions {
  token: string;
  db: Db;
  now?: () => Date;
  /** Diisi tes supaya bot tidak memanggil getMe ke Telegram. */
  botInfo?: Bot['botInfo'];
}

export function createBot({ token, db, now = () => new Date(), botInfo }: BotOptions): Bot {
  const bot = new Bot(token, botInfo ? { botInfo } : {});
  const users = createUserStore(db, now);

  // Semua perintah dipasang di sini: grup dan channel tidak pernah sampai ke handler.
  const privateOnly = bot.chatType('private');

  privateOnly.command('start', async (ctx) => {
    users.ensureUser(ctx.chat.id);
    await ctx.reply(texts.start);
  });

  return bot;
}
