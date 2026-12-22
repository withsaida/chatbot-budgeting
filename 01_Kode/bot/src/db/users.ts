import type { TimezoneCode } from '../lib/timezone.js';
import type { Db } from './database.js';

export interface User {
  chatId: number;
  timezone: TimezoneCode;
  /** Waktu UTC, format ISO 8601. */
  createdAt: string;
}

export function createUserStore(db: Db, now: () => Date) {
  const insert = db.prepare(
    'INSERT INTO pengguna (chat_id, dibuat) VALUES (?, ?) ON CONFLICT (chat_id) DO NOTHING',
  );
  const select = db.prepare<[number], User>(
    `SELECT chat_id AS chatId, zona_waktu AS timezone, dibuat AS createdAt
     FROM pengguna WHERE chat_id = ?`,
  );
  const update = db.prepare('UPDATE pengguna SET zona_waktu = ? WHERE chat_id = ?');

  return {
    ensureUser(chatId: number): void {
      insert.run(chatId, now().toISOString());
    },
    findUser(chatId: number): User | undefined {
      return select.get(chatId);
    },
    setTimezone(chatId: number, timezone: TimezoneCode): void {
      update.run(timezone, chatId);
    },
  };
}
