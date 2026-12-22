import { InlineKeyboard } from 'grammy';
import type { Plan } from '../db/plans.js';
import { texts } from '../texts.js';
import type { PrivateContext, Session } from './context.js';

/** Ringkasan rencana beserta tombol yang sesuai statusnya. */
export async function showPlan(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  heading?: string,
): Promise<void> {
  const list = session.posStore.list(plan.id);
  const summary = texts.planSummary(plan, list);
  const keyboard = new InlineKeyboard();
  if (plan.status === 'draf') {
    for (const pos of list) keyboard.text(`Ubah ${pos.name}`, `pos:${pos.id}`).row();
    keyboard.text('Kunci rencana', 'lock:check').row();
  }
  keyboard.text('Urutan korban', 'view:order');
  await ctx.reply(heading ? `${heading}\n\n${summary}` : summary, { reply_markup: keyboard });
}
