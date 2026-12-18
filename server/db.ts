import fs from 'fs';
import path from 'path';
import type { Client, InValue, ResultSet, Transaction } from '@libsql/client';

/**
 * Database layer (libSQL / Turso).
 *
 * - On Vercel (or any host): set TURSO_DATABASE_URL + TURSO_AUTH_TOKEN
 *   (added automatically by the Turso integration in Vercel → Storage).
 * - Locally: falls back to a SQLite file at DATABASE_PATH (default ./data/site.db).
 *
 * The API mirrors the old node:sqlite usage — `db.prepare(sql).get/all/run(...)` —
 * but every call is async and must be awaited.
 */

type Executor = Pick<Client, 'execute'> | Pick<Transaction, 'execute'>;
export type SqlArg = InValue | undefined;

export interface RunResult {
  changes: number;
  lastInsertRowid: number;
}

function resolveUrl(): { url: string; authToken?: string; remote: boolean } {
  const remoteUrl =
    process.env.TURSO_DATABASE_URL ||
    process.env.LIBSQL_URL ||
    process.env.DATABASE_URL ||
    '';
  if (remoteUrl && !remoteUrl.startsWith('file:')) {
    // Force stateless HTTP — the best fit for serverless functions.
    const url = remoteUrl.replace(/^libsql:\/\//, 'https://');
    return {
      url,
      authToken: process.env.TURSO_AUTH_TOKEN || process.env.LIBSQL_AUTH_TOKEN || undefined,
      remote: true,
    };
  }
  if (remoteUrl.startsWith('file:')) return { url: remoteUrl, remote: false };

  const dbPath = path.resolve(process.cwd(), process.env.DATABASE_PATH || './data/site.db');
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return { url: `file:${dbPath}`, remote: false };
}

let clientPromise: Promise<Client> | null = null;

export function isRemoteDatabase(): boolean {
  return resolveUrl().remote;
}

async function getClient(): Promise<Client> {
  if (!clientPromise) {
    clientPromise = (async () => {
      const { url, authToken, remote } = resolveUrl();
      if (process.env.VERCEL && !remote) {
        throw new Error(
          'قاعدة البيانات غير مهيأة: أضف تكامل Turso من Vercel → Storage (TURSO_DATABASE_URL و TURSO_AUTH_TOKEN).'
        );
      }
      // The web client is pure fetch (works in serverless); the node client supports local files.
      const mod = remote ? await import('@libsql/client/web') : await import('@libsql/client');
      const client = mod.createClient({ url, authToken });
      if (!remote) {
        await client.execute('PRAGMA foreign_keys = ON;');
        await client.execute('PRAGMA journal_mode = WAL;');
        await client.execute('PRAGMA busy_timeout = 5000;');
      }
      return client;
    })();
    clientPromise.catch(() => {
      clientPromise = null;
    });
  }
  return clientPromise;
}

function normalizeArgs(args: SqlArg[]): InValue[] {
  return args.map((a) => (a === undefined ? null : a));
}

function toObjects(rs: ResultSet): Record<string, unknown>[] {
  return rs.rows.map((row) => {
    const obj: Record<string, unknown> = {};
    rs.columns.forEach((col, i) => {
      const v = row[i];
      obj[col] = typeof v === 'bigint' ? Number(v) : v;
    });
    return obj;
  });
}

export class Statement {
  constructor(private readonly resolveExecutor: () => Promise<Executor>, private readonly sql: string) {}

  private async exec(args: SqlArg[]): Promise<ResultSet> {
    const ex = await this.resolveExecutor();
    return ex.execute({ sql: this.sql, args: normalizeArgs(args) });
  }

  async get(...args: SqlArg[]): Promise<any> {
    const rows = toObjects(await this.exec(args));
    return rows[0];
  }

  async all(...args: SqlArg[]): Promise<any[]> {
    return toObjects(await this.exec(args));
  }

  async run(...args: SqlArg[]): Promise<RunResult> {
    const rs = await this.exec(args);
    return {
      changes: rs.rowsAffected,
      lastInsertRowid: rs.lastInsertRowid !== undefined ? Number(rs.lastInsertRowid) : 0,
    };
  }
}

export interface Db {
  prepare(sql: string): Statement;
  exec(sql: string): Promise<void>;
}

export const db: Db = {
  prepare: (sql) => new Statement(getClient, sql),
  exec: async (sql) => {
    const client = await getClient();
    await client.executeMultiple(sql);
  },
};

/** Runs `fn` inside a write transaction; use the provided `tx` for every query inside it. */
export async function runInTransaction<T>(fn: (tx: Db) => Promise<T>): Promise<T> {
  const client = await getClient();
  const transaction = await client.transaction('write');
  const tx: Db = {
    prepare: (sql) => new Statement(async () => transaction, sql),
    exec: async (sql) => {
      await transaction.executeMultiple(sql);
    },
  };
  try {
    const result = await fn(tx);
    await transaction.commit();
    return result;
  } catch (error) {
    await transaction.rollback().catch(() => undefined);
    throw error;
  } finally {
    transaction.close();
  }
}
