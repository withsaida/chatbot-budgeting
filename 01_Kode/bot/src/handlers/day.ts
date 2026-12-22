import type { Plan } from '../db/plans.js';
import { texts } from '../texts.js';
import type { PrivateComposer, PrivateContext, Session } from './context.js';

/** Rencana terkunci bulan ini; kalau belum ada, pengguna diberi petunjuk. */
export async function lockedPlan(ctx: PrivateContext, session: Session): Promise<Plan | undefined> {
  const plan = session.currentPlan(ctx.chat.id);
  if (plan?.status === 'terkunci') return plan;
  await ctx.reply(plan ? texts.lockFirst : texts.noPlan);
  return undefined;
}

export function registerDay(chat: PrivateComposer, session: Session): void {
  chat.command('hari', async (ctx) => {
    const plan = await lockedPlan(ctx, session);
    if (!plan) return;
    const date = session.today(ctx.chat.id);
    const records = session.records.listByDate(plan.id, date);
    await ctx.reply(
      records.length === 0
        ? texts.emptyDay
        : texts.daySummary(date, session.posStore.list(plan.id), records),
    );
  });
}
