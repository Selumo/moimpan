import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

function resolveDatabaseUrl(): string {
  const raw = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || "file:./local.db";
  if (raw === "file:./local.db" || raw === "file:local.db") {
    const dbDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
    return `file:${path.join(dbDir, "local.db")}`;
  }
  return raw;
}

const url = resolveDatabaseUrl();
const authToken = process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN || undefined;

export const libsqlClient = createClient({
  url,
  authToken,
});

export const db = drizzle(libsqlClient, { schema });
export type Database = typeof db;
