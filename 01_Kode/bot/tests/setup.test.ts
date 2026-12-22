import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBot } from '../src/bot.js';
import { openDatabase, type Db } from '../src/db/database.js';
import { createPlanStore } from '../src/db/plans.js';
import { createUserStore } from '../src/db/users.js';
import { localDate } from '../src/lib/timezone.js';
import { texts } from '../src/texts.js';
import {
  fakeBotInfo,
  groupChat,
  messageUpdate,
  privateChat,
  recordApiCalls,
} from './helpers/fakeTelegram.js';

let db: Db;
let now: Date;

beforeEach(() => {
  db = openDatabase(':memory:');
  now = new Date('2026-12-17T03:00:00.000Z'); // 17 Des 10.00 WIB
});

afterEach(() => db.close());

function setup() {
  const bot = createBot({ token: 'token-palsu', db, botInfo: fakeBotInfo, now: () => now });
  const calls = recordApiCalls(bot);
  const send = (text: string, chat = me) => bot.handleUpdate(messageUpdate(chat, text));
  const lastText = () => calls.at(-1)?.payload['text'];
  return {
    calls,
    send,
    lastText,
    plans: createPlanStore(db),
    users: createUserStore(db, () => now),
  };
}

const me = privateChat(111);

describe('localDate', () => {
  it('mengikuti tanggal di zona waktu pengguna', () => {
    const instant = new Date('2026-12-16T16:30:00.000Z');
    expect(localDate(instant, 'WIB')).toBe('2026-12-16');
    expect(localDate(instant, 'WITA')).toBe('2026-12-17');
    expect(localDate(instant, 'WIT')).toBe('2026-12-17');
  });
});

describe('I1-03 /setup', () => {
  it('meminta saldo awal', async () => {
    const { send, lastText } = setup();

    await send('/setup');

    expect(lastText()).toBe(texts.askStartingBalance);
  });

  it.each(['2500000', '2.500.000', '2,5jt'])(
    'menerima saldo "%s" dan menampilkan 15 hari aktif',
    async (input) => {
      const { send, lastText, plans } = setup();
      await send('/setup');

      await send(input);

      expect(plans.findPlan(111, '2026-12')).toMatchObject({
        month: '2026-12',
        startingBalance: 2_500_000,
        startDate: '2026-12-17',
        status: 'draf',
      });
      expect(lastText()).toBe(texts.balanceSaved(2_500_000, '2026-12-17', 15));
      expect(lastText()).toContain('Rp 2.500.000');
      expect(lastText()).toContain('15 hari');
    },
  );

  it('tanggal mulai dan bulan mengikuti zona pengguna', async () => {
    const { send, plans, users } = setup();
    users.ensureUser(111);
    users.setTimezone(111, 'WIT');
    now = new Date('2026-12-31T16:00:00.000Z'); // 1 Jan 01.00 WIT

    await send('/setup');
    await send('1jt');

    expect(plans.findPlan(111, '2027-01')?.startDate).toBe('2027-01-01');
  });

  it('menolak nominal yang salah lalu tetap menunggu', async () => {
    const { send, lastText, plans } = setup();
    await send('/setup');

    await send('dua juta');
    expect(lastText()).toBe(texts.amountError('format'));
    await send('0');
    expect(lastText()).toBe(texts.amountError('nol'));
    expect(plans.findPlan(111, '2026-12')).toBeUndefined();

    await send('2jt');
    expect(plans.findPlan(111, '2026-12')?.startingBalance).toBe(2_000_000);
  });

  it('mengulang /setup sebelum dikunci mengganti saldo, bukan menambah rencana', async () => {
    const { send, plans } = setup();
    await send('/setup');
    await send('2jt');
    await send('/setup');
    await send('3jt');

    expect(plans.findPlan(111, '2026-12')?.startingBalance).toBe(3_000_000);
    expect(db.prepare('SELECT COUNT(*) FROM rencana').pluck().get()).toBe(1);
  });

  it('perintah lain membatalkan pertanyaan saldo', async () => {
    const { send, plans } = setup();
    await send('/setup');
    await send('/zona');

    await send('2jt');

    expect(plans.findPlan(111, '2026-12')).toBeUndefined();
  });

  it('angka tanpa /setup tidak disimpan; grup tetap diabaikan', async () => {
    const { send, calls, plans } = setup();
    await send('2jt');
    await send('/setup', groupChat as never);

    expect(calls).toEqual([]);
    expect(plans.findPlan(111, '2026-12')).toBeUndefined();
  });

  it('saldo satu akun tidak tercatat untuk akun lain', async () => {
    const { send, plans } = setup();
    await send('/setup');

    await send('2jt', privateChat(222));

    expect(plans.findPlan(222, '2026-12')).toBeUndefined();
  });
});
