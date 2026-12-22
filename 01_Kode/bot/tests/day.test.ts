import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type Db } from '../src/db/database.js';
import { texts } from '../src/texts.js';
import { startChat } from './helpers/chat.js';
import { lockedChat } from './helpers/locked.js';

let db: Db;

beforeEach(() => {
  db = openDatabase(':memory:');
});

afterEach(() => db.close());

describe('I2-04 /hari', () => {
  it('total per pos dan per kategori sama dengan jumlah catatan', async () => {
    const chat = await lockedChat(db);
    await chat.send('makan 10000');
    await chat.send('makan 15000');
    await chat.send('gym 50rb');
    await chat.send('lainnya 5rb');
    await chat.send('parkir');

    await chat.send('/hari');

    const text = chat.lastText();
    expect(text).toContain('17 Des 2026');
    expect(text).toContain('POKOK  Rp 25.000');
    expect(text).toContain('Makan  Rp 25.000 (batas Rp 20.000, LEWAT Rp 5.000)');
    expect(text).toContain('SEKUNDER  Rp 55.000');
    expect(text).toContain('gym  Rp 50.000');
    expect(text).toContain('Lainnya  Rp 5.000');
    expect(text).toContain('parkir  Rp 5.000');
    expect(text).toContain('Total hari ini: Rp 80.000');
  });

  it('hanya menampilkan hari ini', async () => {
    const chat = await lockedChat(db);
    await chat.send('makan 10000');
    chat.setNow('2026-12-18T03:00:00.000Z');

    await chat.send('/hari');

    expect(chat.lastText()).toBe(texts.emptyDay);
  });

  it('tanpa rencana atau masih draf memberi petunjuk', async () => {
    const chat = startChat(db);
    await chat.send('/hari');
    expect(chat.lastText()).toBe(texts.noPlan);

    await chat.setup('2jt');
    await chat.send('/hari');
    expect(chat.lastText()).toBe(texts.lockFirst);
  });
});

describe('I2-05 /undo', () => {
  it('TC-039: catatan terakhir hilang dan total berkurang', async () => {
    const chat = await lockedChat(db);
    await chat.send('makan 10000');
    await chat.send('makan 15000');

    await chat.send('/undo');

    expect(chat.records().map((record) => record.amount)).toEqual([10_000]);
    expect(chat.lastText()).toContain('Dibatalkan: Rp 15.000 di Makan (17 Des 2026).');
    expect(chat.lastText()).toContain('Makan hari itu sekarang Rp 10.000.');
  });

  it('membatalkan Lainnya mengembalikan Buffer', async () => {
    const chat = await lockedChat(db);
    await chat.send('lainnya 25rb');
    await chat.send('pulsa');

    await chat.send('/undo');

    expect(chat.records()).toEqual([]);
    expect(chat.lastText()).toContain('Buffer sisa Rp 100.000');
  });

  it('tanpa catatan memberi tahu, dan tidak menyentuh akun lain', async () => {
    const first = await lockedChat(db);
    await first.send('makan 10000');
    const second = await lockedChat(db, 222);

    await second.send('/undo');

    expect(second.lastText()).toBe(texts.nothingToUndo);
    expect(first.records()).toHaveLength(1);
  });
});
