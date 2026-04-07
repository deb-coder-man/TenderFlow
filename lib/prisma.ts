import { neon } from "@neondatabase/serverless";
import { PrismaNeonHTTP } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";
import { env } from "@/lib/env";

/**
 * Uses the Neon HTTP adapter so every Prisma query travels over HTTP/1.1
 * rather than a persistent TCP connection — required for serverless and
 * edge runtimes where long-lived connections are not supported.
 *
 * A single global instance is reused across hot-reloads in development
 * to prevent exhausting the Neon connection pool.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const sql = neon(env.DATABASE_URL);
  const adapter = new PrismaNeonHTTP(sql);
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
