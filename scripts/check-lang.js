const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
require('dotenv').config({ path: '.env.local', quiet: true });

(async () => {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    log: ['error'],
  });
  const users = await prisma.user.findMany({
    select: { email: true, lang: true },
    orderBy: { createdAt: 'asc' },
  });
  console.table(users.map(u => ({
    email: u.email.replace(/(.{2}).*(@.*)/, '$1***$2'),  // 마스킹
    lang: u.lang ?? '(null = 브라우저 언어 따름)',
  })));
  await prisma.$disconnect();
})();
