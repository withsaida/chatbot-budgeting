import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type Db } from '../src/db/database.js';
import { moveEarlier, syncOrder } from '../src/lib/victimOrder.js';
import { startChat } from './helpers/chat.js';

describe('TC-026: urutan korban (fungsi murni)', () => {
  it('bawaan dari pos paling bawah', () => {
    expect(syncOrder([], [1, 2, 3])).toEqual([3, 2, 1]);
  });

  it('pos baru masuk paling depan, pos hilang dibuang, pilihan pengguna dipertahankan', () => {
    expect(syncOrder([1, 3, 2], [1, 2, 4])).toEqual([4, 1, 2]);
  });

  it('memajukan satu langkah; yang paling depan tetap', () => {
    expect(moveEarlier([3, 2, 1], 1)).toEqual([3, 1, 2]);
    expect(moveEarlier([3, 2, 1], 3)).toEqual([3, 2, 1]);
  });
});

describe('I1-10 urutan korban di bot', () => {
  let db: Db;
  beforeEach(() => {
    db = openDatabase(':memory:');
  });
  afterEach(() => db.close());

  async function threePos() {
    const chat = startChat(db);
    await chat.setup('2jt');
    for (const line of [
      'kopi 10rb x5 sekunder',
      'jajan 10rb x5 sekunder',
      'gym 50rb x4 sekunder',
    ]) {
      await chat.send(line);
    }
    await chat.send('kos 500rb x1 pokok');
    await chat.send('/pos');
    return chat;
  }

  it('TC-026: Gym, Jajan, Kopi; Buffer dan Pokok tidak ikut', async () => {
    const chat = await threePos();

    await chat.press('Urutan korban');

    expect(chat.lastText()).toContain('1. gym\n2. jajan\n3. kopi');
    expect(chat.lastText()).not.toMatch(/\d\. (Buffer|kos)/);
  });

  it('bisa diubah lewat tombol dan tetap tersimpan', async () => {
    const chat = await threePos();
    await chat.press('Urutan korban');

    await chat.press('⬆ kopi');

    expect(chat.lastText()).toContain('1. gym\n2. kopi\n3. jajan');
    await chat.send('makan 1rb/hari pokok');
    await chat.press('Urutan korban');
    expect(chat.lastText()).toContain('1. gym\n2. kopi\n3. jajan');
  });

  it('Kembali dari urutan korban ke layar utama', async () => {
    const chat = await threePos();
    await chat.press('Urutan korban');

    await chat.press('Kembali');

    expect(chat.lastButtons()).toEqual(['Ubah pos', 'Urutan korban', 'Kunci rencana']);
  });

  it('/ubah masih bisa mengatur urutan setelah rencana dikunci', async () => {
    const chat = await threePos();
    await chat.press('Kunci rencana');
    await chat.press('Biarkan');

    await chat.send('/ubah');
    expect(chat.lastButtons()).toEqual(['Urutan korban']);
    await chat.press('Urutan korban');
    await chat.press('⬆ jajan');

    expect(chat.lastText()).toContain('1. jajan\n2. gym');
  });
});
