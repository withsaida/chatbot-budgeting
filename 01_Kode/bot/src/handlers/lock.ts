import { InlineKeyboard } from 'grammy';
import type { Plan } from '../db/plans.js';
import { activeDays, categoryTotals, posTotal, validateLock } from '../lib/plan.js';
import { texts } from '../texts.js';
import type { PrivateComposer, PrivateContext, Session } from './context.js';
import { showPlan } from './views.js';

async function lockPlan(ctx: PrivateContext, session: Session, plan: Plan): Promise<void> {
  session.plans.lock(plan.id);
  session.drafts.delete(ctx.chat.id);
  const locked: Plan = { ...plan, status: 'terkunci' };
  // TODO(I3-02): kirim juga tautan struk rencana (K37) setelah halaman struk ada.
  await showPlan(ctx, session, locked, texts.locked);

  const list = session.posStore.list(plan.id);
  const savings = categoryTotals(list, activeDays(plan.startDate)).tabungan;
  if (savings > 0) {
    await ctx.reply(texts.setAsideSavings(savings), {
      reply_markup: new InlineKeyboard().text('Sudah kusisihkan', 'saved'),
    });
  }
}

/** Memeriksa alokasi: menolak, menanyakan sisa dana, atau langsung mengunci. */
async function checkLock(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  acceptedRest?: number,
): Promise<void> {
  const list = session.posStore.list(plan.id);
  const days = activeDays(plan.startDate);
  const check = validateLock(plan.startingBalance, list, days);

  if (!check.canLock) {
    const keyboard = new InlineKeyboard();
    // Kandidat adalah objek yang sama dengan isi daftar, jadi id-nya ikut terbawa.
    const candidates = check.candidates as typeof list;
    for (const pos of candidates) keyboard.text(`Ubah ${pos.name}`, `pos:${pos.id}`).row();
    const lines = candidates.map((pos) => `  ${pos.name}  ${texts.rupiah(posTotal(pos, days))}`);
    await ctx.reply(texts.overBudget(check.shortfall, lines), { reply_markup: keyboard });
    return;
  }

  // "Biarkan" hanya berlaku untuk angka yang tadi ditampilkan.
  if (check.unallocated > 0 && check.unallocated !== acceptedRest) {
    const keyboard = new InlineKeyboard()
      .text('Jadikan Buffer', 'lock:buffer')
      .text('Tambah ke pos', 'lock:addto')
      .row()
      .text('Biarkan', `lock:leave:${check.unallocated}`);
    await ctx.reply(texts.unallocated(check.unallocated), { reply_markup: keyboard });
    return;
  }

  await lockPlan(ctx, session, plan);
}

export function registerLock(chat: PrivateComposer, session: Session): void {
  chat.callbackQuery(/^lock:(check|buffer|addto|leave:(\d+))$/, async (ctx) => {
    await ctx.answerCallbackQuery();
    const context = ctx as unknown as PrivateContext;
    session.questions.delete(context.chat.id);
    const plan = session.currentPlan(context.chat.id);
    if (plan?.status !== 'draf') {
      await ctx.reply(texts.buttonExpired);
      return;
    }
    const [, action, accepted] = ctx.match as RegExpMatchArray;

    if (action === 'buffer') {
      const list = session.posStore.list(plan.id);
      const check = validateLock(plan.startingBalance, list, activeDays(plan.startDate));
      const buffer = list.find((pos) => pos.system);
      if (check.canLock && buffer && check.unallocated > 0) {
        session.posStore.update(plan.id, buffer.id, {
          amount: buffer.amount + check.unallocated,
        });
      }
      await showPlan(context, session, plan, texts.posUpdated);
    } else if (action === 'addto') {
      const keyboard = new InlineKeyboard();
      for (const pos of session.posStore.list(plan.id)) {
        keyboard.text(`Ubah ${pos.name}`, `pos:${pos.id}`).row();
      }
      await ctx.reply(texts.chooseToAdd, { reply_markup: keyboard });
    } else {
      await checkLock(context, session, plan, accepted ? Number(accepted) : undefined);
    }
  });

  chat.callbackQuery('saved', async (ctx) => {
    await ctx.answerCallbackQuery();
    await ctx.editMessageText(texts.savingsDone);
  });
}
