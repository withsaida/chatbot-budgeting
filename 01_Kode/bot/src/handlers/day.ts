import type { Plan } from '../db/plans.js';
import { texts } from '../texts.js';
import type { PrivateComposer, PrivateContext, Session } from './context.js';

/** Rencana terkunci bulan ini; kalau belum ada, pengguna diberi petunjuk. */
async function lockedPlan(ctx: PrivateContext, session: Session): Promise<Plan | undefined> {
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

  chat.command('undo', async (ctx) => {
    const plan = await lockedPlan(ctx, session);
    if (!plan) return;
    const last = session.records.latest(plan.id);
    if (!last) {
      await ctx.reply(texts.nothingToUndo);
      return;
    }
    session.records.remove(last.id);
    const pos = session.posStore.find(plan.id, last.posId)!;
    if (last.kind === 'lainnya') {
      await ctx.reply(texts.undoneOther(last, pos.amount, session.records.otherTotal(plan.id)));
      return;
    }
    const rest = session.records
      .listByDate(plan.id, last.date)
      .filter((record) => record.posId === pos.id)
      .reduce((sum, record) => sum + record.amount, 0);
    await ctx.reply(texts.undone(last, pos.name, rest));
  });
}
