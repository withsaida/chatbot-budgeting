import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBot } from '../src/bot.js';
import { openDatabase, type Db } from '../src/db/database.js';
import { createUserStore } from '../src/db/users.js';
import { texts } from '../src/texts.js';
import {
  channelPostUpdate,
  fakeBotInfo,
  groupChat,
  messageUpdate,
  privateChat,
  recordApiCalls,
  supergroupChat,
} from './helpers/fakeTelegram.js';

const NOW = new Date('2026-12-22T03:00:00.000Z');

let db: Db;

beforeEach(() => {
  db = openDatabase(':memory:');
});

afterEach(() => db.close());

function setup() {
  const bot = createBot({ token: 'token-palsu', db, botInfo: fakeBotInfo, now: () => NOW });
  return { bot, calls: recordApiCalls(bot), users: createUserStore(db, () => NOW) };
}

const countUsers = () => db.prepare('SELECT COUNT(*) FROM pengguna').pluck().get();

describe('I1-01 pengguna', () => {
  it('membuat pengguna otomatis saat /start dengan zona WIB', async () => {
    const { bot, calls, users } = setup();

    await bot.handleUpdate(messageUpdate(privateChat(111), '/start'));

    expect(users.findUser(111)).toEqual({
      chatId: 111,
      timezone: 'WIB',
      createdAt: NOW.toISOString(),
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.payload).toMatchObject({ chat_id: 111, text: texts.start });
  });

  it('tidak membuat pengguna kedua saat /start diulang', async () => {
    const { bot } = setup();

    await bot.handleUpdate(messageUpdate(privateChat(111), '/start'));
    await bot.handleUpdate(messageUpdate(privateChat(111), '/start'));

    expect(countUsers()).toBe(1);
  });

  it('TC-074: data dua akun terpisah', async () => {
    const { bot, calls, users } = setup();
    await bot.handleUpdate(messageUpdate(privateChat(111), '/start'));
    users.setTimezone(111, 'WIT');

    await bot.handleUpdate(messageUpdate(privateChat(222), '/start'));

    expect(users.findUser(111)?.timezone).toBe('WIT');
    expect(users.findUser(222)?.timezone).toBe('WIB');
    expect(calls.map((call) => call.payload['chat_id'])).toEqual([111, 222]);
  });

  it('hanya menyimpan chat_id, zona waktu, dan waktu dibuat', async () => {
    const { bot } = setup();
    await bot.handleUpdate(messageUpdate(privateChat(111), '/start'));

    const row = db.prepare('SELECT * FROM pengguna').get();

    expect(row).toEqual({ chat_id: 111, zona_waktu: 'WIB', dibuat: NOW.toISOString() });
  });

  it.each([
    ['grup', messageUpdate(groupChat, '/start')],
    ['grup dengan nama bot', messageUpdate(groupChat, '/start@bot_tes')],
    ['supergrup', messageUpdate(supergroupChat, '/start')],
    ['channel', channelPostUpdate('/start')],
    ['teks biasa di grup', messageUpdate(groupChat, 'makan 25000')],
  ])('TC-075: diam di %s dan tidak menyimpan apa pun', async (_name, update) => {
    const { bot, calls } = setup();

    await bot.handleUpdate(update);

    expect(calls).toEqual([]);
    expect(countUsers()).toBe(0);
  });
});
