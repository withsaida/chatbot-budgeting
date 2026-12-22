import type { ChatTypeContext, Composer, Context } from 'grammy';
import { createPlanStore, type Plan } from '../db/plans.js';
import { createPosStore } from '../db/pos.js';
import { createUserStore } from '../db/users.js';
import type { Db } from '../db/database.js';
import type { PosDraft } from '../lib/posInput.js';
import { DEFAULT_TIMEZONE, localDate } from '../lib/timezone.js';

export type PrivateContext = ChatTypeContext<Context, 'private'>;
export type PrivateComposer = Composer<PrivateContext>;

/** Pertanyaan yang sedang menunggu jawaban ketikan. */
export type Question = { kind: 'saldo' } | { kind: 'nominal' | 'nama' | 'kali'; posId: number };

export function createSession(db: Db, now: () => Date) {
  const users = createUserStore(db, now);
  const plans = createPlanStore(db);
  const posStore = createPosStore(db);

  const today = (chatId: number) =>
    localDate(now(), users.findUser(chatId)?.timezone ?? DEFAULT_TIMEZONE);

  return {
    users,
    plans,
    posStore,
    today,
    /** Rencana bulan berjalan menurut zona waktu pengguna. */
    currentPlan(chatId: number): Plan | undefined {
      return plans.findPlan(chatId, today(chatId).slice(0, 7));
    },
    // Disimpan di memori: hilang saat bot dimulai ulang, pengguna cukup mengulang.
    questions: new Map<number, Question>(),
    /** Pos yang masih menunggu pilihan kategori atau satuan. */
    drafts: new Map<number, { seq: number; draft: PosDraft }>(),
  };
}

export type Session = ReturnType<typeof createSession>;
