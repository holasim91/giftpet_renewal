type OrderLine = { productId: string; quantity: number };

/**
 * 같은 상품이 여러 줄로 들어온 주문을 productId 기준으로 합산한다.
 * 줄 단위로 재고를 검증하면 각 줄은 통과하지만 합계는 재고를 넘길 수 있다.
 *
 * 정렬은 데드락 방지용이다. 여러 상품을 차감하는 동시 트랜잭션들이
 * 행 잠금을 항상 같은 순서로 획득하게 한다.
 */
export function mergeOrderItems(items: OrderLine[]): OrderLine[] {
  const merged = new Map<string, number>();
  for (const { productId, quantity } of items) {
    merged.set(productId, (merged.get(productId) ?? 0) + quantity);
  }
  return [...merged]
    .map(([productId, quantity]) => ({ productId, quantity }))
    .sort((a, b) => a.productId.localeCompare(b.productId));
}

/**
 * 수량이 1 이상의 정수인지 확인한다.
 * Server Action은 공개 엔드포인트라 음수 수량이 들어오면
 * decrement가 재고를 늘리고 주문 금액이 음수가 된다.
 */
export function hasValidQuantities(items: OrderLine[]): boolean {
  return items.length > 0 && items.every((i) => Number.isInteger(i.quantity) && i.quantity > 0);
}
