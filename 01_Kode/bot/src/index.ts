import { Bot } from 'grammy';
import { texts } from './texts.js';

const token = process.env['BOT_TOKEN']?.trim();
if (!token) {
  console.error(texts.tokenMissing);
  process.exit(1);
}

const bot = new Bot(token);

bot.command('start', (ctx) => ctx.reply(texts.start));

bot.catch((err) => {
  // Hanya cetak pesan galat; objek galat grammY bisa memuat URL API yang berisi token.
  console.error(
    'Galat saat memproses pembaruan:',
    err.error instanceof Error ? err.error.message : 'tidak diketahui',
  );
});

process.once('SIGINT', () => void bot.stop());
process.once('SIGTERM', () => void bot.stop());

await bot.start({ onStart: (me) => console.log(`Bot berjalan sebagai @${me.username}`) });
