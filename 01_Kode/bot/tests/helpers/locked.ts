import type { Db } from '../../src/db/database.js';
import { startChat } from './chat.js';

/** Rencana terkunci: Makan 20rb/hari, gym 4 x 50rb, Buffer 100rb, nabung 500rb. */
export async function lockedChat(db: Db, chatId = 111) {
  const chat = startChat(db, chatId);
  await chat.setup('2jt');
  await chat.send('Makan 20rb/hari pokok');
  await chat.send('gym 50rb x4 sekunder');
  await chat.send('nabung 500rb x1 tabungan');
  await chat.send('/pos');
  await chat.press('Ubah pos');
  await chat.press('Buffer');
  await chat.press('Ubah nominal / jumlah');
  await chat.send('100rb');
  await chat.press('Kunci rencana');
  await chat.press('Biarkan');
  return chat;
}
