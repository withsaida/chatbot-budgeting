import { InlineKeyboard } from 'grammy';
import type { Plan } from '../db/plans.js';
import type { StoredPos } from '../db/pos.js';
import { parseAmount } from '../lib/amount.js';
import { activeDays, type Category } from '../lib/plan.js';
import { MAX_NAME_LENGTH, MAX_TIMES, type Unit } from '../lib/posInput.js';
import { texts } from '../texts.js';
import type { PrivateComposer, PrivateContext, Question, Session } from './context.js';
import { showPlan } from './views.js';

const CATEGORY_LABELS: Record<Category, string> = {
  pokok: 'Pokok',
  sekunder: 'Sekunder',
  tabungan: 'Tabungan',
};

async function showPos(ctx: PrivateContext, plan: Plan, pos: StoredPos): Promise<void> {
  const keyboard = new InlineKeyboard().text('Nominal', `edit:nominal:${pos.id}`);
  if (!pos.system) {
    keyboard.text('Nama', `edit:nama:${pos.id}`);
    if (pos.unit === 'per_kali') keyboard.text('Jumlah kali', `edit:kali:${pos.id}`);
    keyboard.row();
    for (const category of Object.keys(CATEGORY_LABELS) as Category[]) {
      if (category === pos.category) continue;
      keyboard.text(`Jadikan ${CATEGORY_LABELS[category]}`, `setcat:${pos.id}:${category}`);
    }
    keyboard.row();
    if (pos.unit === 'harian') keyboard.text('Jadikan per kali', `setunit:${pos.id}:per_kali`);
    else keyboard.text('Jadikan tiap hari', `setunit:${pos.id}:harian`);
    keyboard.text('Hapus', `del:${pos.id}`).row();
  }
  keyboard.text('Kembali', 'view:list');
  await ctx.reply(texts.posLine(pos, activeDays(plan.startDate)), { reply_markup: keyboard });
}

/** Jawaban ketikan untuk nominal, nama, atau jumlah kali. */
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
  } else if (question.kind === 'kali') {
    const times = /^\d+$/.test(text.trim()) ? Number(text.trim()) : 0;
    if (times < 1 || times > MAX_TIMES) {
      await ctx.reply(texts.timesError);
      return;
    }
    session.posStore.update(plan.id, pos.id, { times });
  } else {
    const name = text.trim().replace(/\s+/g, ' ');
    if (!name || name.length > MAX_NAME_LENGTH) {
      await ctx.reply(texts.posLineError(name ? 'nama_panjang' : 'tanpa_nama'));
      return;
    }
    if (session.posStore.nameTaken(plan.id, name, pos.id) || name.toLowerCase() === 'lainnya') {
      await ctx.reply(texts.nameTaken);
      return;
    }
    session.posStore.update(plan.id, pos.id, { name });
  }

  session.questions.delete(chatId);
  await showPlan(ctx, session, plan, texts.posUpdated);
}

export function registerEditPos(chat: PrivateComposer, session: Session): void {
  /** Pos hanya dicari di rencana draf milik chat yang menekan tombol. */
  async function target(ctx: PrivateContext, id: string) {
    await ctx.answerCallbackQuery();
    session.questions.delete(ctx.chat.id);
    const plan = session.currentPlan(ctx.chat.id);
    const pos = plan?.status === 'draf' ? session.posStore.find(plan.id, Number(id)) : undefined;
    if (!plan || !pos) {
      await ctx.reply(texts.buttonExpired);
      return undefined;
    }
    return { plan, pos };
  }

  chat.callbackQuery(/^pos:(\d+)$/, async (ctx) => {
    const found = await target(ctx as unknown as PrivateContext, ctx.match[1]!);
    if (found) await showPos(ctx as unknown as PrivateContext, found.plan, found.pos);
  });

  chat.callbackQuery(/^edit:(nominal|nama|kali):(\d+)$/, async (ctx) => {
    const found = await target(ctx as unknown as PrivateContext, ctx.match[2]!);
    if (!found) return;
    const kind = ctx.match[1] as 'nominal' | 'nama' | 'kali';
    if (found.pos.system && kind !== 'nominal') return;
    session.questions.set(ctx.chat!.id, { kind, posId: found.pos.id });
    await ctx.reply(texts.askEdit[kind](found.pos.name));
  });

  chat.callbackQuery(
    /^(?:setcat:(\d+):(pokok|sekunder|tabungan)|setunit:(\d+):(harian|per_kali))$/,
    async (ctx) => {
      const [, catId, category, unitId, unit] = ctx.match as RegExpMatchArray;
      const found = await target(ctx as unknown as PrivateContext, (catId ?? unitId)!);
      if (!found || found.pos.system) return;
      session.posStore.update(found.plan.id, found.pos.id, {
        ...(category && { category: category as Category }),
        ...(unit && { unit: unit as Unit }),
      });
      await showPlan(ctx as unknown as PrivateContext, session, found.plan, texts.posUpdated);
    },
  );

  chat.callbackQuery(/^del:(\d+)$/, async (ctx) => {
    const found = await target(ctx as unknown as PrivateContext, ctx.match[1]!);
    if (!found || found.pos.system) return;
    session.posStore.remove(found.plan.id, found.pos.id);
    await showPlan(
      ctx as unknown as PrivateContext,
      session,
      found.plan,
      texts.posRemoved(found.pos.name),
    );
  });

  chat.callbackQuery('view:list', async (ctx) => {
    await ctx.answerCallbackQuery();
    session.questions.delete(ctx.chat!.id);
    const plan = session.currentPlan(ctx.chat!.id);
    if (plan) await showPlan(ctx as unknown as PrivateContext, session, plan);
  });
}
