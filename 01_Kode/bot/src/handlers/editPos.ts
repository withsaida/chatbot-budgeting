import { InlineKeyboard } from 'grammy';
import type { Plan } from '../db/plans.js';
import type { StoredPos } from '../db/pos.js';
import { parseAmount } from '../lib/amount.js';
import { activeDays } from '../lib/plan.js';
import { MAX_TIMES } from '../lib/posInput.js';
import { texts } from '../texts.js';
import type { PrivateComposer, PrivateContext, Question, Session } from './context.js';
import { editScreen, editToPlan, showPlan } from './views.js';

/** Daftar pos: satu tombol per pos. */
function listKeyboard(session: Session, plan: Plan): InlineKeyboard {
  const keyboard = new InlineKeyboard();
  for (const pos of session.posStore.list(plan.id)) keyboard.text(pos.name, `pos:${pos.id}`).row();
  return keyboard.text('Kembali', 'view:main');
}

function posKeyboard(pos: StoredPos): InlineKeyboard {
  const keyboard = new InlineKeyboard().text('Ubah nominal / jumlah', `change:${pos.id}`).row();
  if (!pos.system) keyboard.text('Hapus', `del:${pos.id}`).row();
  return keyboard.text('Kembali', 'view:pos');
}

/** Jawaban ketikan untuk nominal atau jumlah kali. */
export async function answerEdit(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  question: Exclude<Question, { kind: 'saldo' }>,
  text: string,
): Promise<void> {
  const chatId = ctx.chat.id;
  const pos = session.posStore.find(plan.id, question.posId);
  if (!pos) {
    session.questions.delete(chatId);
    await ctx.reply(texts.buttonExpired);
    return;
  }

  if (question.kind === 'nominal') {
    const amount = parseAmount(text);
    // Hanya Buffer yang boleh Rp 0.
    if (!amount.ok && !(amount.reason === 'nol' && pos.system)) {
      await ctx.reply(texts.amountError(amount.reason));
      return;
    }
    session.posStore.update(plan.id, pos.id, { amount: amount.ok ? amount.value : 0 });
  } else {
    const times = /^\d+$/.test(text.trim()) ? Number(text.trim()) : 0;
    if (times < 1 || times > MAX_TIMES) {
      await ctx.reply(texts.timesError);
      return;
    }
    session.posStore.update(plan.id, pos.id, { times });
  }

  session.questions.delete(chatId);
  await showPlan(ctx, session, plan, texts.posUpdated);
}

export function registerEditPos(chat: PrivateComposer, session: Session): void {
  /** Rencana draf milik chat yang menekan tombol. */
  async function draftPlan(ctx: PrivateContext): Promise<Plan | undefined> {
    await ctx.answerCallbackQuery();
    session.questions.delete(ctx.chat.id);
    const plan = session.currentPlan(ctx.chat.id);
    if (plan?.status === 'draf') return plan;
    await ctx.reply(texts.buttonExpired);
    return undefined;
  }

  /** Pos hanya dicari di rencana draf itu. */
  async function target(ctx: PrivateContext, id: string) {
    const plan = await draftPlan(ctx);
    if (!plan) return undefined;
    const pos = session.posStore.find(plan.id, Number(id));
    if (pos) return { plan, pos };
    await ctx.reply(texts.buttonExpired);
    return undefined;
  }

  chat.callbackQuery('view:pos', async (ctx) => {
    const context = ctx as unknown as PrivateContext;
    const plan = await draftPlan(context);
    if (plan) await editScreen(context, texts.choosePos, listKeyboard(session, plan));
  });

  chat.callbackQuery('view:main', async (ctx) => {
    await ctx.answerCallbackQuery();
    session.questions.delete(ctx.chat!.id);
    const plan = session.currentPlan(ctx.chat!.id);
    if (plan) await editToPlan(ctx as unknown as PrivateContext, session, plan);
  });

  chat.callbackQuery(/^(pos|change|del|delyes):(\d+)$/, async (ctx) => {
    const context = ctx as unknown as PrivateContext;
    const [, action, id] = ctx.match as RegExpMatchArray;
    const found = await target(context, id!);
    if (!found) return;
    const { plan, pos } = found;
    const detail = texts.posLine(pos, activeDays(plan.startDate));

    if (action === 'pos') {
      await editScreen(context, detail, posKeyboard(pos));
    } else if (action === 'change') {
      // Pos per kali punya dua angka; selain itu hanya nominal.
      if (pos.unit === 'per_kali' && !pos.system) {
        const keyboard = new InlineKeyboard()
          .text('Nominal', `edit:nominal:${pos.id}`)
          .text('Jumlah kali', `edit:kali:${pos.id}`)
          .row()
          .text('Kembali', `pos:${pos.id}`);
        await editScreen(context, detail, keyboard);
      } else {
        session.questions.set(context.chat.id, { kind: 'nominal', posId: pos.id });
        await ctx.reply(texts.askEdit.nominal(pos.name));
      }
    } else if (pos.system) {
      // Buffer tidak bisa dihapus, juga lewat tombol lama atau palsu.
      return;
    } else if (action === 'del') {
      const keyboard = new InlineKeyboard()
        .text('Ya, hapus', `delyes:${pos.id}`)
        .text('Batal', `pos:${pos.id}`);
      await editScreen(context, texts.confirmDelete(pos.name), keyboard);
    } else {
      session.posStore.remove(plan.id, pos.id);
      await editToPlan(context, session, plan, texts.posRemoved(pos.name));
    }
  });

  chat.callbackQuery(/^edit:(nominal|kali):(\d+)$/, async (ctx) => {
    const found = await target(ctx as unknown as PrivateContext, ctx.match[2]!);
    if (!found) return;
    const kind = ctx.match[1] as 'nominal' | 'kali';
    if (found.pos.system && kind !== 'nominal') return;
    session.questions.set(ctx.chat!.id, { kind, posId: found.pos.id });
    await ctx.reply(texts.askEdit[kind](found.pos.name));
  });
}
