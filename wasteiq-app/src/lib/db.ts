/**
 * Connexion à la base SQLite WasteIQ.
 * Utilise better-sqlite3 (driver synchrone ultra rapide).
 */

import Database from "better-sqlite3";
import path from "path";

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) {
    const dbPath = path.join(process.cwd(), "data", "wasteiq.db");
    db = new Database(dbPath, { readonly: true, fileMustExist: true });
  }
  return db;
}

export function query<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): T[] {
  const database = getDb();
  const stmt = database.prepare(sql);
  return stmt.all(...params) as T[];
}

export function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): T | undefined {
  const database = getDb();
  const stmt = database.prepare(sql);
  return stmt.get(...params) as T | undefined;
}

export function isReadOnlyQuery(sql: string): boolean {
  const forbidden = ["INSERT", "UPDATE", "DELETE", "DROP", "ALTER", "CREATE", "TRUNCATE"];
  const upper = sql.toUpperCase();
  return !forbidden.some((kw) => upper.includes(kw));
}