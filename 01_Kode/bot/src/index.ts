import { createBot } from './bot.js';
import { openDatabase } from './db/database.js';
import { texts } from './texts.js';

const token = process.env['BOT_TOKEN']?.trim();
if (!token) {
  console.error(texts.tokenMissing);
  process.exit(1);
}

const db = openDatabase(process.env['DATABASE_PATH']?.trim() || 'data/bot.db');
const bot = createBot({ token, db });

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
db.close();
