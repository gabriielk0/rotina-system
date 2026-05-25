import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  console.log("Successfully connected to SQLite using Prisma client!");
  console.log("Users:", users);
}

main().catch(console.error);
