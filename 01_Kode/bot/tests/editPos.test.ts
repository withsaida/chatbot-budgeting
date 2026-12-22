import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type Db } from '../src/db/database.js';
import { texts } from '../src/texts.js';
import { startChat } from './helpers/chat.js';

let db: Db;

beforeEach(() => {
  db = openDatabase(':memory:');
});

afterEach(() => db.close());

async function withPos() {
  const chat = startChat(db);
  await chat.setup('2jt');
  await chat.send('Makan 20rb/hari pokok');
  await chat.send('gym 50rb x4 sekunder');
  await chat.send('/pos');
  return chat;
}

type Chat = Awaited<ReturnType<typeof withPos>>;

async function open(chat: Chat, name: string) {
  await chat.press('Ubah pos');
  await chat.press(name);
}

const methodsSince = (chat: Chat, start: number) =>
  chat.calls.slice(start).map((call) => call.method);

describe('I1-05 masuk dan kembali', () => {
  it('layar utama /pos hanya punya tiga tombol', async () => {
    const chat = await withPos();

    expect(chat.lastButtons()).toEqual(['Ubah pos', 'Urutan korban', 'Kunci rencana']);
  });

  it('daftar pos, pilihan pos, dan Kembali memakai pesan yang sama', async () => {
    const chat = await withPos();
    const main = chat.lastText();
    const start = chat.calls.length;

    await chat.press('Ubah pos');
    expect(chat.lastButtons()).toEqual(['Makan', 'gym', 'Buffer', 'Kembali']);
    await chat.press('gym');
    expect(chat.lastButtons()).toEqual(['Ubah nominal / jumlah', 'Hapus', 'Kembali']);
    await chat.press('Kembali');
    expect(chat.lastButtons()).toEqual(['Makan', 'gym', 'Buffer', 'Kembali']);
    await chat.press('Kembali');
    expect(chat.lastText()).toBe(main);
    expect(chat.lastButtons()).toEqual(['Ubah pos', 'Urutan korban', 'Kunci rencana']);

    expect(methodsSince(chat, start)).not.toContain('sendMessage');
  });
});

describe('I1-05 ubah nominal dan jumlah', () => {
  it('pos tiap hari langsung ditanya nominal', async () => {
    const chat = await withPos();
    await open(chat, 'Makan');

    await chat.press('Ubah nominal / jumlah');
    await chat.send('25rb');

    expect(chat.pos('Makan')?.amount).toBe(25_000);
  });

  it('pos per kali memilih nominal atau jumlah kali', async () => {
    const chat = await withPos();
    await open(chat, 'gym');
    await chat.press('Ubah nominal / jumlah');
    expect(chat.lastButtons()).toEqual(['Nominal', 'Jumlah kali', 'Kembali']);

    await chat.press('Jumlah kali');
    await chat.send('8');

    expect(chat.pos('gym')).toMatchObject({ amount: 50_000, times: 8 });
  });
});

describe('I1-05 hapus', () => {
  it('meminta konfirmasi; Batal tidak menghapus', async () => {
    const chat = await withPos();
    await open(chat, 'Makan');

    await chat.press('Hapus');
    expect(chat.lastText()).toBe(texts.confirmDelete('Makan'));
    expect(chat.lastButtons()).toEqual(['Ya, hapus', 'Batal']);
    expect(chat.pos('Makan')).toBeDefined();

    await chat.press('Batal');
    expect(chat.lastButtons()).toEqual(['Ubah nominal / jumlah', 'Hapus', 'Kembali']);
    expect(chat.pos('Makan')).toBeDefined();
  });

  it('"Ya, hapus" menghapus dan kembali ke layar utama di pesan yang sama', async () => {
    const chat = await withPos();
    await open(chat, 'Makan');
    await chat.press('Hapus');
    const start = chat.calls.length;

    await chat.press('Ya, hapus');

    expect(chat.pos('Makan')).toBeUndefined();
    expect(chat.lastText()).toContain(texts.posRemoved('Makan'));
    expect(chat.lastButtons()).toEqual(['Ubah pos', 'Urutan korban', 'Kunci rencana']);
    expect(methodsSince(chat, start)).not.toContain('sendMessage');
  });

  it('tombol milik akun lain tidak menghapus apa pun', async () => {
    const owner = await withPos();
    const other = startChat(db, 222);
    await other.setup('1jt');

    await other.click(`delyes:${owner.pos('Makan')!.id}`);

    expect(owner.pos('Makan')).toBeDefined();
  });
});

describe('I1-05 Buffer dan nama kembar', () => {
  it('TC-013: Buffer tidak punya tombol Hapus atau ganti nama', async () => {
    const chat = await withPos();

    await open(chat, 'Buffer');

    expect(chat.lastButtons()).toEqual(['Ubah nominal / jumlah', 'Kembali']);
  });

  it('TC-013: tombol hapus palsu tidak menghapus Buffer', async () => {
    const chat = await withPos();
    const id = chat.pos('Buffer')!.id;

    await chat.click(`del:${id}`);
    await chat.click(`delyes:${id}`);

    expect(chat.pos('Buffer')).toBeDefined();
  });

  it('nominal Buffer bisa diubah, termasuk kembali ke 0', async () => {
    const chat = await withPos();
    for (const [input, amount] of [
      ['150rb', 150_000],
      ['0', 0],
    ] as const) {
      await chat.send('/pos');
      await open(chat, 'Buffer');
      await chat.press('Ubah nominal / jumlah');
      await chat.send(input);
      expect(chat.pos('Buffer')?.amount).toBe(amount);
    }
  });

  it.each(['makan 10rb/hari pokok', 'buffer 10rb', 'lainnya 10rb'])(
    'TC-012: menolak "%s"',
    async (line) => {
      const chat = await withPos();

      await chat.send(line);

      expect(chat.lastText()).toBe(texts.nameTaken);
      expect(chat.posList()).toHaveLength(3);
    },
  );
});
