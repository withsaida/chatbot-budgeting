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
  async function twoRecords() {
    const chat = await lockedChat(db);
    await chat.send('makan 10000');
    await chat.send('gym 50rb');
    await chat.send('/undo');
    return chat;
  }
  const amounts = (chat: Awaited<ReturnType<typeof twoRecords>>) =>
    chat.records().map((record) => record.amount);

  it('menampilkan catatan hari ini sebagai tombol, terbaru paling atas, tanpa menghapus', async () => {
    const chat = await twoRecords();

    expect(chat.lastText()).toBe(texts.chooseRecord);
    expect(chat.lastButtons()).toEqual(['gym Rp 50.000', 'Makan Rp 10.000']);
    expect(amounts(chat)).toEqual([10_000, 50_000]);
  });

  it('pilih catatan lalu Kembali, semuanya di pesan yang sama', async () => {
    const chat = await twoRecords();
    const start = chat.calls.length;

    await chat.press('Makan Rp 10.000');
    expect(chat.lastButtons()).toEqual(['Ubah nominal', 'Hapus', 'Kembali']);
    await chat.press('Kembali');
    expect(chat.lastButtons()).toEqual(['gym Rp 50.000', 'Makan Rp 10.000']);

    expect(chat.calls.slice(start).map((call) => call.method)).not.toContain('sendMessage');
  });

  it('TC-039: Hapus minta konfirmasi, lalu total berkurang', async () => {
    const chat = await twoRecords();
    await chat.press('Makan Rp 10.000');

    await chat.press('Hapus');
    expect(chat.lastButtons()).toEqual(['Ya, hapus', 'Batal']);
    await chat.press('Batal');
    expect(amounts(chat)).toEqual([10_000, 50_000]);

    await chat.press('Hapus');
    await chat.press('Ya, hapus');

    expect(amounts(chat)).toEqual([50_000]);
    expect(chat.lastText()).toContain('Dihapus: Rp 10.000 di Makan (17 Des 2026).');
    expect(chat.lastText()).toContain('Makan hari itu sekarang Rp 0.');
  });

  it('Ubah nominal mengganti angka; nominal salah ditanya lagi', async () => {
    const chat = await twoRecords();
    await chat.press('Makan Rp 10.000');
    await chat.press('Ubah nominal');

    await chat.send('0');
    expect(chat.lastText()).toBe(texts.amountError('nol'));
    await chat.send('25rb');

    expect(amounts(chat)).toEqual([25_000, 50_000]);
    expect(chat.lastText()).toContain('Diubah: Rp 10.000 menjadi Rp 25.000 di Makan');
    expect(chat.lastText()).toContain('Makan hari itu sekarang Rp 25.000.');
  });

  it('menghapus Lainnya mengembalikan Buffer', async () => {
    const chat = await lockedChat(db);
    await chat.send('lainnya 25rb');
    await chat.send('pulsa');
    await chat.send('/undo');

    await chat.press('Lainnya (pulsa) Rp 25.000');
    await chat.press('Hapus');
    await chat.press('Ya, hapus');

    expect(chat.records()).toEqual([]);
    expect(chat.lastText()).toContain('Buffer sisa Rp 100.000');
  });

  it('catatan hari sebelumnya tidak bisa dipilih, juga lewat tombol lama', async () => {
    const chat = await twoRecords();
    await chat.press('Makan Rp 10.000');
    chat.setNow('2026-12-18T03:00:00.000Z');

    await chat.press('Hapus');
    expect(chat.lastText()).toBe(texts.buttonExpired);
    await chat.send('/undo');
    expect(chat.lastText()).toBe(texts.nothingToUndo);
    expect(amounts(chat)).toEqual([10_000, 50_000]);
  });

  it('tombol milik akun lain tidak menghapus apa pun', async () => {
    const first = await twoRecords();
    const second = await lockedChat(db, 222);

    await second.click('logyes:1');

    expect(amounts(first)).toEqual([10_000, 50_000]);
  });
});
