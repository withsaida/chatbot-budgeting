import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type Db } from '../src/db/database.js';
import { bufferState, dayStatus } from '../src/lib/record.js';
import { texts } from '../src/texts.js';
import { lockedChat } from './helpers/locked.js';

let db: Db;

beforeEach(() => {
  db = openDatabase(':memory:');
});

afterEach(() => db.close());

const LAINNYA = 'Lainnya (di luar pos)';

describe('hitungan catatan', () => {
  it('TC-028: tepat di batas masih aman, lewat hanya bila lebih', () => {
    expect(dayStatus(20_000, 20_000)).toEqual({ over: false, excess: 0 });
    expect(dayStatus(25_000, 20_000)).toEqual({ over: true, excess: 5_000 });
  });

  it('TC-034: Buffer Rp 0 tidak menolak, kekurangannya dihitung', () => {
    expect(bufferState(0, 50_000)).toEqual({ remaining: 0, shortfall: 50_000 });
    expect(bufferState(100_000, 25_000)).toEqual({ remaining: 75_000, shortfall: 0 });
  });
});

describe('I2-01 catat lewat teks', () => {
  it('TC-027: total hari terhadap batas, LEWAT 5.000', async () => {
    const chat = await lockedChat(db);

    await chat.send('makan 10000');
    expect(chat.lastText()).toContain('Hari ini Makan Rp 10.000 dari batas Rp 20.000 (aman).');
    await chat.send('makan 15000');

    expect(chat.lastText()).toContain(
      'Hari ini Makan Rp 25.000 dari batas Rp 20.000 (LEWAT Rp 5.000).',
    );
  });

  it('TC-008: nama boleh di depan atau belakang', async () => {
    const chat = await lockedChat(db);

    await chat.send('makan 25000');
    await chat.send('25.000 MAKAN');

    expect(chat.records()).toMatchObject([
      { pos: 'Makan', amount: 25_000, kind: 'pos' },
      { pos: 'Makan', amount: 25_000, kind: 'pos' },
    ]);
  });

  it('pos per kali tidak punya batas harian', async () => {
    const chat = await lockedChat(db);

    await chat.send('gym 50rb');

    expect(chat.lastText()).toBe(texts.recorded('gym', 50_000, 50_000));
  });
});

describe('I2-02 pos tidak dikenali', () => {
  it('TC-029 dan TC-030: tombol pos tanpa Tabungan dan Buffer, terakhir Lainnya', async () => {
    const chat = await lockedChat(db);

    await chat.send('kopi 15000');

    expect(chat.lastButtons()).toEqual(['Makan', 'gym', LAINNYA]);
    expect(chat.records()).toEqual([]);
  });

  it('memilih pos mencatat sekali walau tombol ditekan dua kali', async () => {
    const chat = await lockedChat(db);
    await chat.send('sarapan 15000');

    await chat.press('Makan');
    await chat.press('Makan');

    expect(chat.records()).toMatchObject([{ pos: 'Makan', amount: 15_000, note: null }]);
  });

  it('angka saja menampilkan tombol; Lainnya lalu meminta catatan', async () => {
    const chat = await lockedChat(db);
    await chat.send('15rb');

    await chat.press(LAINNYA);
    expect(chat.lastText()).toBe(texts.askNote(15_000));
    await chat.send('parkir');

    expect(chat.records()).toMatchObject([{ kind: 'lainnya', note: 'parkir', amount: 15_000 }]);
  });

  it('nama pos Tabungan ditolak', async () => {
    const chat = await lockedChat(db);

    await chat.send('nabung 10rb');

    expect(chat.lastText()).toBe(texts.savingsNotRecorded);
    expect(chat.records()).toEqual([]);
  });
});

describe('I2-03 nominal tidak valid', () => {
  it.each([
    ['TC-005', 'makan 0', 'nol'],
    ['TC-005', 'makan -5000', 'negatif'],
    ['TC-006', 'makan 9999999999999', 'terlalu_besar'],
    ['TC-007', 'makan', 'tanpa_nominal'],
  ] as const)('%s: "%s" ditolak', async (_id, input, reason) => {
    const chat = await lockedChat(db);

    await chat.send(input);

    expect(chat.lastText()).toBe(texts.entryError(reason));
    expect(chat.records()).toEqual([]);
  });
});

describe('I2-06 tanggal lokal', () => {
  it('TC-069: 23.30 WIB masuk hari itu, 00.30 WIB masuk hari berikutnya', async () => {
    const chat = await lockedChat(db);

    chat.setNow('2026-12-17T16:30:00.000Z');
    await chat.send('makan 1000');
    chat.setNow('2026-12-17T17:30:00.000Z');
    await chat.send('makan 2000');

    expect(chat.records().map((record) => record.date)).toEqual(['2026-12-17', '2026-12-18']);
  });
});

describe('I2-07 Lainnya', () => {
  it('TC-032: teks asal jadi catatan dan Buffer berkurang', async () => {
    const chat = await lockedChat(db);
    await chat.send('sawer streamer 25000');

    await chat.press(LAINNYA);

    expect(chat.records()).toMatchObject([
      { pos: 'Buffer', kind: 'lainnya', note: 'sawer streamer', amount: 25_000 },
    ]);
    expect(chat.lastText()).toContain('Buffer sisa Rp 75.000');
  });

  it.each(['lainnya 25000', 'buffer 25000'])('TC-033: "%s" meminta catatan', async (input) => {
    const chat = await lockedChat(db);

    await chat.send(input);
    expect(chat.lastText()).toBe(texts.askNote(25_000));
    expect(chat.records()).toEqual([]);
    await chat.send('beli baju');

    expect(chat.records()).toMatchObject([{ kind: 'lainnya', note: 'beli baju' }]);
  });

  it('TC-031: catatan kosong ditolak lalu tetap ditanya', async () => {
    const chat = await lockedChat(db);
    await chat.send('lainnya 25000');

    await chat.send('   ');
    expect(chat.lastText()).toBe(texts.noteRequired);
    expect(chat.records()).toEqual([]);

    await chat.send('pulsa');
    expect(chat.records()).toHaveLength(1);
  });

  it('TC-034: melebihi Buffer tetap dicatat dengan keterangan kurang', async () => {
    const chat = await lockedChat(db);
    await chat.send('lainnya 150rb');

    await chat.send('servis motor');

    expect(chat.records()).toHaveLength(1);
    expect(chat.lastText()).toContain('kurang Rp 50.000');
  });
});

it('tombol catat milik akun lain tidak berlaku', async () => {
  const first = await lockedChat(db);
  const second = await lockedChat(db, 222);
  await first.send('kopi 15000');

  await second.click('rec:1:lain');

  expect(second.records()).toEqual([]);
});
