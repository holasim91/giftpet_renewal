import { describe, it, expect } from 'vitest';
import { mergeOrderItems, hasValidQuantities } from './order.utils';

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
