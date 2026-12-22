import { createBot } from '../../src/bot.js';
import type { Db } from '../../src/db/database.js';
import { createPlanStore } from '../../src/db/plans.js';
import { createPosStore } from '../../src/db/pos.js';
import {
  buttonUpdate,
  fakeBotInfo,
  messageUpdate,
  privateChat,
  recordApiCalls,
} from './fakeTelegram.js';

interface Button {
  text: string;
  callback_data: string;
}

/** Percakapan satu pengguna dengan bot palsu, tanggal 17 Des 2026 (15 hari aktif). */
export function startChat(db: Db, chatId = 111) {
  let current = new Date('2026-12-17T03:00:00.000Z');
  const now = () => current;
  const bot = createBot({ token: 'token-palsu', db, botInfo: fakeBotInfo, now });
  const calls = recordApiCalls(bot);
  const me = privateChat(chatId);
  const plans = createPlanStore(db);
  const posStore = createPosStore(db);

  // Pesan baru maupun pesan lama yang diedit.
  const messages = () =>
    calls.filter((call) => ['sendMessage', 'editMessageText'].includes(call.method));
  const buttonsOf = (payload: Record<string, unknown>): Button[] =>
    (
      payload['reply_markup'] as { inline_keyboard: Button[][] } | undefined
    )?.inline_keyboard.flat() ?? [];
  const click = (data: string) => bot.handleUpdate(buttonUpdate(me, data));

  const chat = {
    calls,
    click,
    setNow: (iso: string) => {
      current = new Date(iso);
    },
    records: () =>
      db
        .prepare(
          `SELECT pos.nama AS pos, catatan.tanggal AS date, catatan.nominal AS amount,
                  catatan.catatan_teks AS note, catatan.jenis AS kind
           FROM catatan JOIN pos ON pos.id = catatan.pos_id
           JOIN rencana ON rencana.id = pos.rencana_id
           WHERE rencana.chat_id = ? ORDER BY catatan.id`,
        )
        .all(chatId) as {
        pos: string;
        date: string;
        amount: number;
        note: string | null;
        kind: string;
      }[],
    send: (text: string) => bot.handleUpdate(messageUpdate(me, text)),
    lastText: () => String(messages().at(-1)?.payload['text']),
    lastButtons: () => buttonsOf(messages().at(-1)?.payload ?? {}).map((button) => button.text),
    /** Menekan tombol berlabel itu pada pesan terbaru yang memilikinya. */
    async press(label: string): Promise<void> {
      for (const call of [...messages()].reverse()) {
        const button = buttonsOf(call.payload).find((item) => item.text === label);
        if (button) return click(button.callback_data);
      }
      throw new Error(`Tombol "${label}" tidak ada`);
    },
    plan: () => plans.findPlan(chatId, '2026-12'),
    posList: () => posStore.list(plans.findPlan(chatId, '2026-12')!.id),
    pos: (name: string) => chat.posList().find((item) => item.name === name),
    async setup(balance: string): Promise<void> {
      await chat.send('/setup');
      await chat.send(balance);
    },
  };
  return chat;
}
