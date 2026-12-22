import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type Db } from '../src/db/database.js';
import { texts } from '../src/texts.js';
import { startChat } from './helpers/chat.js';

let db: Db;

beforeEach(() => {
  db = openDatabase(':memory:');
});

afterEach(() => db.close());

async function withMakan() {
  const chat = startChat(db);
  await chat.setup('2jt');
  await chat.send('Makan 20rb/hari pokok');
  return chat;
}

describe('I1-05 ubah dan hapus pos', () => {
  it('TC-012: "makan" setelah "Makan" ditolak', async () => {
    const chat = await withMakan();

    await chat.send('makan 10rb/hari pokok');

    expect(chat.lastText()).toBe('Nama pos sudah ada.');
    expect(chat.posList()).toHaveLength(2);
  });

  it.each(['buffer 10rb', 'lainnya 10rb'])('menolak pos bernama cadangan: "%s"', async (line) => {
    const chat = await withMakan();

    await chat.send(line);

    expect(chat.lastText()).toBe(texts.nameTaken);
  });

  it('TC-013: Buffer tidak punya tombol hapus atau ganti nama, hanya nominal', async () => {
    const chat = await withMakan();

    await chat.press('Ubah Buffer');

    expect(chat.lastButtons()).toEqual(['Nominal', 'Kembali']);
  });

  it('TC-013: tombol palsu tidak bisa menghapus atau mengganti nama Buffer', async () => {
    const chat = await withMakan();
    const id = chat.pos('Buffer')!.id;

    await chat.click(`del:${id}`);
    await chat.click(`edit:nama:${id}`);
    await chat.send('Dompet');
    await chat.click(`setcat:${id}:pokok`);

    expect(chat.pos('Buffer')).toMatchObject({ category: 'sekunder', system: true });
  });

  it('nominal Buffer bisa diubah, termasuk kembali ke 0', async () => {
    const chat = await withMakan();
    await chat.press('Ubah Buffer');
    await chat.press('Nominal');
    await chat.send('150rb');
    expect(chat.pos('Buffer')?.amount).toBe(150_000);

    await chat.press('Ubah Buffer');
    await chat.press('Nominal');
    await chat.send('0');
    expect(chat.pos('Buffer')?.amount).toBe(0);
  });

  it('mengubah nominal, nama, kategori, satuan, dan jumlah kali', async () => {
    const chat = await withMakan();
    await chat.press('Ubah Makan');
    await chat.press('Nominal');
    await chat.send('25rb');
    await chat.press('Ubah Makan');
    await chat.press('Nama');
    await chat.send('Sarapan');
    await chat.press('Ubah Sarapan');
    await chat.press('Jadikan Sekunder');
    await chat.press('Ubah Sarapan');
    await chat.press('Jadikan per kali');
    await chat.press('Ubah Sarapan');
    await chat.press('Jumlah kali');
    await chat.send('8');

    expect(chat.pos('Sarapan')).toMatchObject({
      amount: 25_000,
      category: 'sekunder',
      unit: 'per_kali',
      times: 8,
    });
  });

  it('ganti nama ke nama yang sudah ada ditolak, nama sendiri boleh', async () => {
    const chat = await withMakan();
    await chat.send('gym 50rb x4 sekunder');

    await chat.press('Ubah gym');
    await chat.press('Nama');
    await chat.send('MAKAN');
    expect(chat.lastText()).toBe(texts.nameTaken);

    await chat.send('Gym');
    expect(chat.pos('Gym')).toBeDefined();
  });

  it('menghapus pos', async () => {
    const chat = await withMakan();

    await chat.press('Ubah Makan');
    await chat.press('Hapus');

    expect(chat.pos('Makan')).toBeUndefined();
  });

  it('tombol milik akun lain tidak mengubah apa pun', async () => {
    const owner = await withMakan();
    const other = startChat(db, 222);
    await other.setup('1jt');

    await other.click(`del:${owner.pos('Makan')!.id}`);

    expect(owner.pos('Makan')).toBeDefined();
  });
});
