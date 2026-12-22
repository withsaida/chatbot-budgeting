import { InlineKeyboard } from 'grammy';
import type { Plan } from '../db/plans.js';
import { moveEarlier } from '../lib/victimOrder.js';
import { texts } from '../texts.js';
import type { PrivateComposer, PrivateContext, Session } from './context.js';

async function showOrder(ctx: PrivateContext, session: Session, plan: Plan): Promise<void> {
  const victims = session.posStore.victims(plan.id);
  const keyboard = new InlineKeyboard();
  for (const pos of victims.slice(1)) keyboard.text(`⬆ ${pos.name}`, `up:${pos.id}`).row();
  keyboard.text('Kembali', 'view:list');
  await ctx.reply(texts.victimOrder(victims.map((pos) => pos.name)), { reply_markup: keyboard });
}

/** Urutan boleh diubah sebelum maupun sesudah kunci karena tidak mengubah angka rencana. */
export function registerOrder(chat: PrivateComposer, session: Session): void {
  chat.callbackQuery(/^(?:view:order|up:(\d+))$/, async (ctx) => {
    await ctx.answerCallbackQuery();
    const context = ctx as unknown as PrivateContext;
    session.questions.delete(context.chat.id);
    const plan = session.currentPlan(context.chat.id);
    if (!plan) {
      await ctx.reply(texts.buttonExpired);
      return;
    }
    const id = (ctx.match as RegExpMatchArray)[1];
    if (id) {
      const ids = session.posStore.victims(plan.id).map((pos) => pos.id);
      session.posStore.saveOrder(plan.id, moveEarlier(ids, Number(id)));
    }
    await showOrder(context, session, plan);
  });
}
