import { InlineKeyboard } from 'grammy';
import type { Plan } from '../db/plans.js';
import type { Category } from '../lib/plan.js';
import { parsePosLine, type PosDraft, type Unit } from '../lib/posInput.js';
import { texts } from '../texts.js';
import type { PrivateComposer, PrivateContext, Session } from './context.js';
import { showPlan } from './views.js';

let draftSeq = 0;

/** Menyimpan pos kalau sudah lengkap, atau menanyakan bagian yang belum disebut. */
async function continueDraft(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  draft: PosDraft,
): Promise<void> {
  const chatId = ctx.chat.id;
  const { name, category, unit, amount, times } = draft;

  // "Lainnya" adalah pos Buffer juga (K11).
  if (session.posStore.nameTaken(plan.id, name) || name.toLowerCase() === 'lainnya') {
    session.drafts.delete(chatId);
    await ctx.reply(texts.nameTaken);
    return;
  }

  if (category && unit) {
    session.drafts.delete(chatId);
    session.posStore.add(plan.id, { name, category, unit, amount, times });
    await showPlan(ctx, session, plan, texts.posAdded(name));
    return;
  }

  draftSeq += 1;
  session.drafts.set(chatId, { seq: draftSeq, draft });
  const keyboard = new InlineKeyboard();
  if (!category) {
    keyboard
      .text('Pokok', `cat:${draftSeq}:pokok`)
      .text('Sekunder', `cat:${draftSeq}:sekunder`)
      .text('Tabungan', `cat:${draftSeq}:tabungan`);
    await ctx.reply(texts.askCategory(name, amount), { reply_markup: keyboard });
  } else {
    keyboard
      .text('Tiap hari', `unit:${draftSeq}:harian`)
      .text('Per kali', `unit:${draftSeq}:per_kali`);
    await ctx.reply(texts.askUnit(name, amount), { reply_markup: keyboard });
  }
}

export async function addFromLine(
  ctx: PrivateContext,
  session: Session,
  plan: Plan,
  line: string,
): Promise<void> {
  session.drafts.delete(ctx.chat.id);
  const parsed = parsePosLine(line);
  if (!parsed.ok) {
    await ctx.reply(texts.posLineError(parsed.reason));
    return;
  }
  await continueDraft(ctx, session, plan, parsed.draft);
}

export function registerAddPos(chat: PrivateComposer, session: Session): void {
  chat.callbackQuery(
    /^(?:cat:(\d+):(pokok|sekunder|tabungan)|unit:(\d+):(harian|per_kali))$/,
    async (ctx) => {
      await ctx.answerCallbackQuery();
      const [, catSeq, category, unitSeq, unit] = ctx.match as RegExpMatchArray;
      const pending = session.drafts.get(ctx.chat!.id);
      const plan = session.currentPlan(ctx.chat!.id);
      if (!pending || pending.seq !== Number(catSeq ?? unitSeq) || plan?.status !== 'draf') {
        await ctx.reply(texts.buttonExpired);
        return;
      }
      await continueDraft(ctx as unknown as PrivateContext, session, plan, {
        ...pending.draft,
        ...(category && { category: category as Category }),
        ...(unit && { unit: unit as Unit }),
      });
    },
  );
}
