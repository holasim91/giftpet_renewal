import { FREE_SHIPPING_THRESHOLD } from './constants';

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

type OrderAmounts = {
  totalAmount: number;
  shippingFee: number;
  discountAmount: number;
};

type DisplayAmounts = {
  /** 실제 결제 대상 상품금액 (할인가 합계) */
  netSubtotal: number;
  /** 정가 기준 상품금액 = netSubtotal + 할인금액 */
  originalSubtotal: number;
  /** 무료배송까지 남은 금액. 0 이하면 이미 무료배송 대상 */
  remainingForFree: number;
};

/**
 * 주문에 저장된 금액에서 화면 표기용 파생값을 복원한다.
 *
 * 서버는 `totalAmount = subtotal + shippingFee`로 조립하고 subtotal 자체는
 * 저장하지 않는다 (actions/order.ts `createPendingOrder`). 화면에 필요한
 * 순소계·정가합계는 그래서 역산할 수밖에 없다.
 *
 * 즉 이 함수는 서버 조립 공식의 역함수다. 공식에 항이 추가되면
 * (쿠폰·포인트 등) 여기도 함께 고쳐야 한다. 안 고치면 예외도 타입 에러도
 * 없이 화면 금액만 조용히 틀어지므로, 아래 round-trip 테스트가 방어선이다.
 */
export function deriveDisplayAmounts({
  totalAmount,
  shippingFee,
  discountAmount,
}: OrderAmounts): DisplayAmounts {
  const netSubtotal = totalAmount - shippingFee;
  return {
    netSubtotal,
    originalSubtotal: netSubtotal + discountAmount,
    remainingForFree: FREE_SHIPPING_THRESHOLD - netSubtotal,
  };
}
