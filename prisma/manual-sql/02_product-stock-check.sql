-- 실행 시점: `prisma db push` "후"
--
-- 애플리케이션 로직이 다시 뚫려도 재고가 음수로 내려가지 못하게 막는 최후 방어선.
-- CHECK 제약은 Prisma 스키마로 표현할 수 없어 수동 적용이 필요하다.
-- db push는 CHECK 제약을 인식하지 않으므로 보통 유지되지만, 스키마를 push한 뒤에는
-- 아래 확인 쿼리로 제약이 남아 있는지 점검할 것.

BEGIN;

-- 기존에 음수로 내려간 재고가 있으면 제약 추가가 실패하므로 먼저 0으로 보정
UPDATE "Product" SET stock = 0 WHERE stock < 0;

ALTER TABLE "Product"
  ADD CONSTRAINT "Product_stock_non_negative" CHECK (stock >= 0);

COMMIT;

-- 확인 쿼리 (db push 이후 재실행해 제약이 살아 있는지 점검)
--   SELECT conname FROM pg_constraint WHERE conname = 'Product_stock_non_negative';
