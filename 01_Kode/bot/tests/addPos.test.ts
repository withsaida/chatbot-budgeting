import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type Db } from '../src/db/database.js';
import { startChat } from './helpers/chat.js';

let db: Db;

beforeEach(() => {
  db = openDatabase(':memory:');
});

afterEach(() => db.close());

describe('I1-04 tambah pos', () => {
  it('rencana baru sudah punya Buffer Rp 0 di Sekunder', async () => {
    const chat = startChat(db);
    await chat.setup('2jt');

    expect(chat.posList()).toMatchObject([
      { name: 'Buffer', category: 'sekunder', amount: 0, system: true },
    ]);
  });

  it('TC-009 dan TC-010: satu baris lengkap langsung tersimpan', async () => {
    const chat = startChat(db);
    await chat.setup('2jt');

    await chat.send('makan 20rb/hari pokok');
    await chat.send('gym 50rb x4 sekunder');

    expect(chat.pos('makan')).toMatchObject({ category: 'pokok', unit: 'harian', amount: 20_000 });
    expect(chat.pos('gym')).toMatchObject({ category: 'sekunder', unit: 'per_kali', times: 4 });
    expect(chat.lastText()).toContain('jatah 4 kali @ Rp 50.000');
  });

  it('TC-011: kategori lalu satuan ditanyakan lewat tombol', async () => {
    const chat = startChat(db);
    await chat.setup('2jt');

    await chat.send('kos 900rb');
    expect(chat.lastButtons()).toEqual(['Pokok', 'Sekunder', 'Tabungan']);
    expect(chat.pos('kos')).toBeUndefined();

    await chat.press('Pokok');
    expect(chat.lastButtons()).toEqual(['Tiap hari', 'Per kali']);

    await chat.press('Per kali');
    expect(chat.pos('kos')).toMatchObject({ category: 'pokok', unit: 'per_kali', times: 1 });
  });

  it('tombol dari pos yang sudah digantikan tidak membuat apa pun', async () => {
    const chat = startChat(db);
    await chat.setup('2jt');
    await chat.send('kos 900rb');
    await chat.send('listrik 100rb');

    await chat.click('cat:1:pokok');

    expect(chat.posList()).toHaveLength(1);
  });

  it('baris yang tidak terbaca dijawab dengan contoh', async () => {
    const chat = startChat(db);
    await chat.setup('2jt');

    await chat.send('halo');

    expect(chat.lastText()).toContain('makan 20rb/hari pokok');
    expect(chat.posList()).toHaveLength(1);
  });

  it('I1-06: /pos menampilkan total per kategori, persentase, dan sisa', async () => {
    const chat = startChat(db);
    await chat.setup('2jt');
    await chat.send('makan 20rb/hari pokok');
    await chat.send('gym 50rb x4 sekunder');
    await chat.send('kos 900rb pokok');
    await chat.press('Per kali');

    await chat.send('/pos');

    const text = chat.lastText();
    expect(text).toContain('POKOK  Rp 1.200.000 (86%)');
    expect(text).toContain('SEKUNDER  Rp 200.000 (14%)');
    expect(text).toContain('makan  Rp 300.000 (15 hari @ Rp 20.000)');
    expect(text).toContain('Total alokasi: Rp 1.400.000');
    expect(text).toContain('Belum dialokasikan: Rp 600.000');
  });

  it('akun lain tidak melihat pos ini', async () => {
    const first = startChat(db);
    await first.setup('2jt');
    await first.send('makan 20rb/hari pokok');
    const second = startChat(db, 222);
    await second.setup('1jt');

    await second.send('/pos');

    expect(second.lastText()).not.toContain('makan');
  });
});
