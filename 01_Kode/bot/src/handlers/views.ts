import { GrammyError, InlineKeyboard } from 'grammy';
import type { Plan } from '../db/plans.js';
import { texts } from '../texts.js';
import type { PrivateContext, Session } from './context.js';

/** Mengganti isi pesan yang tombolnya ditekan. */
export async function editScreen(
  ctx: PrivateContext,
  text: string,
  keyboard: InlineKeyboard,
): Promise<void> {
  try {
    await ctx.editMessageText(text, { reply_markup: keyboard });
  } catch (error) {
    // Telegram menolak edit yang isinya sama (tombol ditekan dua kali).
    const unchanged =
      error instanceof GrammyError && error.description.includes('message is not modified');
    if (!unchanged) throw error;
  }
}

/** Layar utama rencana: ringkasan beserta tombol yang sesuai statusnya. */
function planScreen(session: Session, plan: Plan, heading?: string) {
  const summary = texts.planSummary(plan, session.posStore.list(plan.id));
  const keyboard = new InlineKeyboard();
  if (plan.status === 'draf') keyboard.text('Ubah pos', 'view:pos').row();
  keyboard.text('Urutan korban', 'view:order').row();
  if (plan.status === 'draf') keyboard.text('Kunci rencana', 'lock:check');
  return { text: heading ? `${heading}\n\n${summary}` : summary, keyboard };
}

/** Mengirim layar utama sebagai pesan baru. */
export async function showPlan(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  heading?: string,
): Promise<void> {
  const { text, keyboard } = planScreen(session, plan, heading);
  await ctx.reply(text, { reply_markup: keyboard });
}

/** Menampilkan layar utama di pesan yang sedang dibuka. */
export async function editToPlan(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  heading?: string,
): Promise<void> {
  const { text, keyboard } = planScreen(session, plan, heading);
  await editScreen(ctx, text, keyboard);
}
