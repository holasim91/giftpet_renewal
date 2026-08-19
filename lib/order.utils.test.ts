import { describe, it, expect } from 'vitest';
import { mergeOrderItems, hasValidQuantities, deriveDisplayAmounts } from './order.utils';

describe('mergeOrderItems', () => {
  it('같은 productId가 여러 줄이면 수량을 합산한다', () => {
    const items = [
      { productId: 'p1', quantity: 3 },
      { productId: 'p1', quantity: 3 },
    ];
    expect(mergeOrderItems(items)).toEqual([{ productId: 'p1', quantity: 6 }]);
  });

  it('서로 다른 상품은 그대로 유지한다', () => {
    const items = [
      { productId: 'p2', quantity: 1 },
      { productId: 'p1', quantity: 2 },
    ];
    expect(mergeOrderItems(items)).toHaveLength(2);
  });

  it('productId 오름차순으로 정렬한다 (잠금 순서 고정)', () => {
    const items = [
      { productId: 'p3', quantity: 1 },
      { productId: 'p1', quantity: 1 },
      { productId: 'p2', quantity: 1 },
    ];
    expect(mergeOrderItems(items).map((i) => i.productId)).toEqual(['p1', 'p2', 'p3']);
  });

  it('빈 배열 → 빈 배열', () => {
    expect(mergeOrderItems([])).toEqual([]);
  });
});

describe('hasValidQuantities', () => {
  it('1 이상의 정수만 통과', () => {
    expect(hasValidQuantities([{ productId: 'p1', quantity: 1 }])).toBe(true);
  });

  it('0 이하 수량 거부', () => {
    expect(hasValidQuantities([{ productId: 'p1', quantity: 0 }])).toBe(false);
    expect(hasValidQuantities([{ productId: 'p1', quantity: -3 }])).toBe(false);
  });

  it('정수가 아닌 수량 거부', () => {
    expect(hasValidQuantities([{ productId: 'p1', quantity: 1.5 }])).toBe(false);
  });

  it('빈 배열 거부 (빈 주문 방지)', () => {
    expect(hasValidQuantities([])).toBe(false);
  });
});

describe('deriveDisplayAmounts', () => {
  // 서버(actions/order.ts createPendingOrder)의 금액 조립 공식.
  // 이 공식이 바뀌면 deriveDisplayAmounts도 함께 고쳐야 한다.
  const assembleOnServer = (subtotal: number, discountAmount: number, shippingFee: number) => ({
    totalAmount: subtotal + shippingFee,
    shippingFee,
    discountAmount,
  });

  it('서버가 조립한 금액에서 subtotal을 그대로 복원한다 (round-trip)', () => {
    const order = assembleOnServer(50_000, 10_000, 3_000);
    const { netSubtotal, originalSubtotal } = deriveDisplayAmounts(order);
    expect(netSubtotal).toBe(50_000);
    expect(originalSubtotal).toBe(60_000); // 정가 60,000을 50,000에 판매
  });

  it('할인이 없으면 정가합계 = 순소계', () => {
    const order = assembleOnServer(30_000, 0, 3_000);
    const { netSubtotal, originalSubtotal } = deriveDisplayAmounts(order);
    expect(netSubtotal).toBe(30_000);
    expect(originalSubtotal).toBe(30_000);
  });

  it('무료배송 기준 미만이면 남은 금액이 양수', () => {
    const order = assembleOnServer(30_000, 0, 3_000);
    expect(deriveDisplayAmounts(order).remainingForFree).toBe(70_000);
  });

  it('무료배송 기준 이상이면 남은 금액이 0 이하 (안내 문구 숨김 조건)', () => {
    const order = assembleOnServer(120_000, 0, 0);
    expect(deriveDisplayAmounts(order).remainingForFree).toBeLessThanOrEqual(0);
  });
});
