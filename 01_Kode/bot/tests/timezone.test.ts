import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBot } from '../src/bot.js';
import { openDatabase, type Db } from '../src/db/database.js';
import { createUserStore } from '../src/db/users.js';
import { texts } from '../src/texts.js';
import {
  buttonUpdate,
  fakeBotInfo,
  groupChat,
  messageUpdate,
  privateChat,
  recordApiCalls,
} from './helpers/fakeTelegram.js';

let dir: string;
let path: string;
let db: Db;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'budgeting-'));
  path = join(dir, 'bot.db');
  db = openDatabase(path);
});

afterEach(() => {
  db.close();
  rmSync(dir, { recursive: true, force: true });
});

function setup() {
  const bot = createBot({ token: 'token-palsu', db, botInfo: fakeBotInfo });
  return { bot, calls: recordApiCalls(bot), users: createUserStore(db, () => new Date()) };
}

const me = privateChat(111);

const buttons = [
  [
    { text: 'WIB', callback_data: 'zona:WIB' },
    { text: 'WITA', callback_data: 'zona:WITA' },
    { text: 'WIT', callback_data: 'zona:WIT' },
  ],
];

describe('I1-02 zona waktu', () => {
  it('TC-068: /zona menampilkan WIB sebagai bawaan beserta tiga tombol', async () => {
    const { bot, calls } = setup();
    await bot.handleUpdate(messageUpdate(me, '/start'));

    await bot.handleUpdate(messageUpdate(me, '/zona'));

    expect(calls.at(-1)).toMatchObject({
      method: 'sendMessage',
      payload: { text: texts.timezone('WIB'), reply_markup: { inline_keyboard: buttons } },
    });
  });

  it('TC-068: memilih WITA menyimpan pilihan dan memperbarui pesan', async () => {
    const { bot, calls, users } = setup();
    await bot.handleUpdate(messageUpdate(me, '/start'));

    await bot.handleUpdate(buttonUpdate(me, 'zona:WITA'));

    expect(users.findUser(111)?.timezone).toBe('WITA');
    expect(calls.map((call) => call.method).slice(1)).toEqual([
      'answerCallbackQuery',
      'editMessageText',
    ]);
    expect(calls.at(-1)?.payload).toMatchObject({ text: texts.timezone('WITA') });

    await bot.handleUpdate(messageUpdate(me, '/zona'));
    expect(calls.at(-1)?.payload).toMatchObject({ text: texts.timezone('WITA') });
  });

  it('pilihan tetap tersimpan setelah bot dimatikan lalu dinyalakan lagi', async () => {
    const first = setup();
    await first.bot.handleUpdate(buttonUpdate(me, 'zona:WIT'));
    db.close();

    db = openDatabase(path);

    expect(createUserStore(db, () => new Date()).findUser(111)?.timezone).toBe('WIT');
  });

  it('tidak galat saat memilih zona yang sudah aktif', async () => {
    const { bot } = setup();
    bot.api.config.use((prev, method, payload, signal) =>
      method === 'editMessageText'
        ? Promise.resolve({
            ok: false,
            error_code: 400,
            description: 'Bad Request: message is not modified',
          })
        : prev(method, payload, signal),
    );

    await expect(bot.handleUpdate(buttonUpdate(me, 'zona:WIB'))).resolves.toBeUndefined();
  });

  it('mengabaikan data tombol yang tidak dikenal', async () => {
    const { bot, calls, users } = setup();
    await bot.handleUpdate(messageUpdate(me, '/start'));

    await bot.handleUpdate(buttonUpdate(me, 'zona:XYZ'));

    expect(users.findUser(111)?.timezone).toBe('WIB');
    expect(calls).toHaveLength(1);
  });

  it('diam di grup, baik perintah maupun tombol', async () => {
    const { bot, calls } = setup();

    await bot.handleUpdate(messageUpdate(groupChat, '/zona'));
    await bot.handleUpdate(buttonUpdate(groupChat, 'zona:WIT'));

    expect(calls).toEqual([]);
    expect(db.prepare('SELECT COUNT(*) FROM pengguna').pluck().get()).toBe(0);
  });
});
