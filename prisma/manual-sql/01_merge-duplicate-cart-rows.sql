-- 실행 시점: `prisma db push`로 Cart @@unique([userId, productId])를 적용하기 "전"
--
-- addToCart가 findFirst → create 패턴이라 동시 요청 시 같은 상품의 Cart 행이
-- 여러 개 생길 수 있었다. 중복 행이 남아 있으면 unique 제약 추가가 실패한다.

BEGIN;

-- 남길 행(가장 작은 id)에 수량 합계를 몰아준다
UPDATE "Cart" c
SET quantity = t.total
FROM (
  SELECT "userId", "productId", MIN(id) AS keep_id, SUM(quantity) AS total
  FROM "Cart"
  GROUP BY "userId", "productId"
  HAVING COUNT(*) > 1
) t
WHERE c.id = t.keep_id;

-- 나머지 중복 행 삭제
DELETE FROM "Cart" c
WHERE EXISTS (
  SELECT 1 FROM "Cart" o
  WHERE o."userId" = c."userId"
    AND o."productId" = c."productId"
    AND o.id < c.id
);

COMMIT;
