import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type Db } from '../src/db/database.js';
import { texts } from '../src/texts.js';
import { startChat } from './helpers/chat.js';

let db: Db;

beforeEach(() => {
  db = openDatabase(':memory:');
});

afterEach(() => db.close());

async function planWith(balance: string, ...lines: string[]) {
  const chat = startChat(db);
  await chat.setup(balance);
  for (const line of lines) await chat.send(line);
  await chat.send('/pos');
  return chat;
}

const sentTexts = (chat: ReturnType<typeof startChat>) =>
  chat.calls.map((call) => String(call.payload['text'] ?? ''));

describe('I1-07 alokasi melebihi saldo', () => {
  it('TC-020: ditolak, kurang 750.000, Sekunder terbesar lebih dulu dengan tombol Ubah', async () => {
    const chat = await planWith(
      '1.750.000',
      'kos 1,5jt x1 pokok',
      'jajan 300rb x1 sekunder',
      'hiburan 700rb x1 sekunder',
    );

    await chat.press('Kunci rencana');

    expect(chat.lastText()).toContain('kurang Rp 750.000');
    expect(chat.lastButtons()).toEqual(['Ubah hiburan', 'Ubah jajan', 'Ubah Buffer', 'Ubah kos']);
    expect(chat.plan()?.status).toBe('draf');
    expect(chat.pos('hiburan')?.amount).toBe(700_000);
  });
});

describe('I1-08 alokasi kurang dari saldo', () => {
  it('TC-021: pop-up Rp 750.000 dengan tiga tombol, belum terkunci', async () => {
    const chat = await planWith('2,5jt', 'kos 1,75jt x1 pokok');

    await chat.press('Kunci rencana');

    expect(chat.lastText()).toContain('Dana sebesar Rp 750.000 belum dialokasikan');
    expect(chat.lastButtons()).toEqual(['Jadikan Buffer', 'Tambah ke pos', 'Biarkan']);
    expect(chat.plan()?.status).toBe('draf');
  });

  it('Biarkan mengunci rencana', async () => {
    const chat = await planWith('2,5jt', 'kos 1,75jt x1 pokok');
    await chat.press('Kunci rencana');

    await chat.press('Biarkan');

    expect(chat.plan()?.status).toBe('terkunci');
  });

  it('Jadikan Buffer menambah Buffer dan belum mengunci', async () => {
    const chat = await planWith('2,5jt', 'kos 1,75jt x1 pokok');
    await chat.press('Kunci rencana');

    await chat.press('Jadikan Buffer');

    expect(chat.pos('Buffer')?.amount).toBe(750_000);
    expect(chat.plan()?.status).toBe('draf');
    expect(chat.lastText()).toContain('Belum dialokasikan: Rp 0');
  });

  it('Tambah ke pos menampilkan pilihan pos tanpa mengubah angka', async () => {
    const chat = await planWith('2,5jt', 'kos 1,75jt x1 pokok');
    await chat.press('Kunci rencana');

    await chat.press('Tambah ke pos');

    expect(chat.lastButtons()).toEqual(['Ubah kos', 'Ubah Buffer']);
    expect(chat.pos('kos')?.amount).toBe(1_750_000);
  });

  it('Biarkan dari pop-up lama ditanyakan ulang kalau angkanya sudah berubah', async () => {
    const chat = await planWith('2,5jt', 'kos 1,75jt x1 pokok');
    await chat.press('Kunci rencana');
    await chat.send('makan 10rb/hari pokok');

    await chat.press('Biarkan');

    expect(chat.lastText()).toContain('Rp 600.000 belum dialokasikan');
    expect(chat.plan()?.status).toBe('draf');
  });

  it('TC-022: alokasi pas langsung terkunci tanpa pop-up', async () => {
    const chat = await planWith('900rb', 'kos 900rb x1 pokok');

    await chat.press('Kunci rencana');

    expect(chat.plan()?.status).toBe('terkunci');
    expect(sentTexts(chat).join('\n')).not.toContain('belum dialokasikan:');
  });
});

describe('I1-09 kunci rencana', () => {
  it('TC-023: pesan sisihkan tabungan dengan tombol', async () => {
    const chat = await planWith('1jt', 'nabung 1jt x1 tabungan');

    await chat.press('Kunci rencana');

    expect(chat.lastText()).toContain(
      'silakan langsung sisihkan Rp 1.000.000 ke celengan/rekening tabungan',
    );
    expect(chat.lastButtons()).toEqual(['Sudah kusisihkan']);

    await chat.press('Sudah kusisihkan');
    expect(chat.calls.at(-1)?.payload['text']).toBe(texts.savingsDone);
  });

  it('TC-024: tanpa pos Tabungan hanya ringkasan', async () => {
    const chat = await planWith('900rb', 'kos 900rb x1 pokok');

    await chat.press('Kunci rencana');

    expect(chat.lastText()).toContain('Rencana terkunci');
    expect(sentTexts(chat).join('\n')).not.toContain('sisihkan');
  });

  it('TC-025: saldo awal dan pos tidak bisa diubah setelah kunci', async () => {
    const chat = await planWith('900rb', 'kos 900rb x1 pokok');
    const id = chat.pos('kos')!.id;
    await chat.press('Kunci rencana');

    await chat.send('/setup');
    expect(chat.lastText()).toBe(texts.planLocked);
    await chat.send('5jt');
    await chat.click(`del:${id}`);
    await chat.send('jajan 10rb');

    expect(chat.plan()?.startingBalance).toBe(900_000);
    expect(chat.posList()).toHaveLength(2);
  });
});
