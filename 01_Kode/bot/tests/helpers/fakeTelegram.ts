import type { Bot } from 'grammy';
import type { Chat, Update, User } from 'grammy/types';

export const fakeBotInfo = {
  id: 1,
  is_bot: true,
  first_name: 'Bot Tes',
  username: 'bot_tes',
  can_join_groups: true,
  can_read_all_group_messages: false,
  supports_inline_queries: false,
} as unknown as Bot['botInfo'];

export interface ApiCall {
  method: string;
  payload: Record<string, unknown>;
}

/** Menyadap semua panggilan API supaya tidak ada yang keluar ke Telegram sungguhan. */
export function recordApiCalls(bot: Bot): ApiCall[] {
  const calls: ApiCall[] = [];
  bot.api.config.use((_prev, method, payload) => {
    calls.push({ method, payload: payload as Record<string, unknown> });
    return Promise.resolve({ ok: true, result: true } as never);
  });
  return calls;
}

let updateId = 0;

const sender = (id: number): User => ({
  id,
  is_bot: false,
  first_name: 'Nama Rahasia',
  username: 'username_rahasia',
});

export const privateChat = (id: number): Chat.PrivateChat => ({
  id,
  type: 'private',
  first_name: 'Nama Rahasia',
});

export const groupChat: Chat.GroupChat = { id: -500, type: 'group', title: 'Grup' };
export const supergroupChat: Chat.SupergroupChat = {
  id: -1000500,
  type: 'supergroup',
  title: 'Supergrup',
};
export const channelChat: Chat.ChannelChat = { id: -1000900, type: 'channel', title: 'Kanal' };

function commandEntities(text: string) {
  if (!text.startsWith('/')) return [];
  return [{ type: 'bot_command' as const, offset: 0, length: text.split(' ')[0]!.length }];
}

export function messageUpdate(
  chat: Chat.PrivateChat | Chat.GroupChat | Chat.SupergroupChat,
  text: string,
  fromId = 100,
): Update {
  updateId += 1;
  return {
    update_id: updateId,
    message: {
      message_id: updateId,
      date: 0,
      chat,
      from: sender(chat.type === 'private' ? chat.id : fromId),
      text,
      entities: commandEntities(text),
    },
  };
}

export function channelPostUpdate(text: string): Update {
  updateId += 1;
  return {
    update_id: updateId,
    channel_post: {
      message_id: updateId,
      date: 0,
      chat: channelChat,
      text,
      entities: commandEntities(text),
    },
  };
}

export function buttonUpdate(
  chat: Chat.PrivateChat | Chat.GroupChat,
  data: string,
  fromId = 100,
): Update {
  updateId += 1;
  return {
    update_id: updateId,
    callback_query: {
      id: String(updateId),
      chat_instance: '1',
      from: sender(chat.type === 'private' ? chat.id : fromId),
      data,
      message: { message_id: 1, date: 1, chat, text: 'pesan lama' },
    },
  };
}
