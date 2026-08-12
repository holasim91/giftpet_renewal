// test@test.com의 lang을 인자 값으로 설정한다 (검증용).
//   node scripts/seed-test-lang.js ja     → 일본어로 설정
//   node scripts/seed-test-lang.js null   → 초기화
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
require('dotenv').config({ path: '.env.local', quiet: true });

const arg = process.argv[2];
if (!['ko', 'ja', 'null'].includes(arg)) {
  console.error('사용법: node scripts/seed-test-lang.js <ko|ja|null>');
  process.exit(1);
}

(async () => {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
    log: ['error'],
  });
  const updated = await prisma.user.update({
    where: { email: 'test@test.com' },
    data: { lang: arg === 'null' ? null : arg },
    select: { email: true, lang: true },
  });
  console.log('설정 완료 →', updated.email, '| lang:', updated.lang ?? 'null');
  await prisma.$disconnect();
})();
