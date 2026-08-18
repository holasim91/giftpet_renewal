'use server';

import { getTranslations } from 'next-intl/server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { mergeOrderItems, hasValidQuantities } from '@/lib/order.utils';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from '@/types';

export type OrderWithItems = {
  id: string;
  status: 'PENDING' | 'PAID' | 'SHIPPING' | 'DELIVERED' | 'CANCELLED';
  totalAmount: number;
  shippingFee: number;
  discountAmount: number;
  recipientName: string | null;
  phone: string | null;
  zipCode: string | null;
  address: string | null;
  addressDetail: string | null;
  deliveryMemo: string | null;
  createdAt: Date;
  items: {
    id: string;
    productId: string;
    productName: string;
    price: number;
    quantity: number;
    imageUrl: string;
  }[];
};

// Server Action이 반환하는 error는 그대로 화면에 뜬다. 의도한 문구만 이 타입으로 던지고,
// 그 밖의 예외(Prisma 오류 등)는 내부 정보가 새지 않도록 일반 메시지로 덮는다.
class OrderError extends Error {}

export type ShippingData = {
  recipientName: string;
  phone: string;
  zipCode: string;
  address: string;
  addressDetail?: string;
};

export async function createPendingOrder(
  items: { productId: string; quantity: number }[],
): Promise<ActionResult<{ orderId: string }>> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: t('loginRequired') };

  if (!hasValidQuantities(items)) return { success: false, error: t('orderCreateFailed') };

  // 상품당 한 줄로 합쳐 둔다. 중복 줄을 남기면 확정 시 재고 검증이 줄 단위로
  // 이뤄져 합계가 재고를 넘겨도 통과한다.
  const orderLines = mergeOrderItems(items);

  try {
    const products = await prisma.product.findMany({
      where: { id: { in: orderLines.map((i) => i.productId) } },
      select: { id: true, name: true, price: true, discountPrice: true },
    });

    let subtotal = 0;
    let discountAmount = 0;
    for (const item of orderLines) {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return { success: false, error: t('productNotFound') };
      subtotal += (product.discountPrice ?? product.price) * item.quantity;
      if (product.discountPrice != null) {
        discountAmount += (product.price - product.discountPrice) * item.quantity;
      }
    }
    const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          userId: session.user!.id,
          totalAmount: subtotal + shippingFee,
          shippingFee,
          discountAmount,
        },
      });

      await tx.orderItem.createMany({
        data: orderLines.map((item) => {
          const product = products.find((p) => p.id === item.productId)!;
          return {
            orderId: created.id,
            productId: item.productId,
            productName: product.name,
            price: product.discountPrice ?? product.price,
            quantity: item.quantity,
          };
        }),
      });

      return created;
    });

    return { success: true, data: { orderId: order.id } };
  } catch {
    return { success: false, error: t('orderCreateFailed') };
  }
}

export async function confirmOrder(
  orderId: string,
  shippingData: ShippingData,
  deliveryMemo?: string,
): Promise<ActionResult> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: t('loginRequired') };

  const userId = session.user.id;

  try {
    await prisma.$transaction(async (tx) => {
      // 1. 주문 확정 선점
      //    status 조건은 반드시 UPDATE의 where에 둔다. SELECT로 확인하면 동시 요청이
      //    둘 다 PENDING을 읽고 통과하지만, UPDATE는 행 잠금이 풀린 뒤 최신 값으로
      //    where를 다시 평가하므로 두 번째 요청은 0행이 된다.
      const claimed = await tx.order.updateMany({
        where: { id: orderId, userId, status: 'PENDING' },
        data: {
          status: 'PAID',
          recipientName: shippingData.recipientName,
          phone: shippingData.phone,
          zipCode: shippingData.zipCode,
          address: shippingData.address,
          addressDetail: shippingData.addressDetail,
          deliveryMemo,
        },
      });
      if (claimed.count === 0) throw new OrderError(t('orderNotFound'));

      const items = await tx.orderItem.findMany({
        where: { orderId },
        select: { productId: true, quantity: true },
      });

      // 2. 재고 차감 — 검증과 차감을 한 문장에 합친다.
      //    조회 후 비교하면 같은 재고를 동시 요청 둘이 나눠 갖지 못하고 각자 다 쓴다.
      for (const item of mergeOrderItems(items)) {
        const decremented = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (decremented.count === 0) throw new OrderError(t('outOfStock'));
      }

      // 3. 장바구니 비우기
      await tx.cart.deleteMany({ where: { userId } });
    });

    revalidatePath('/cart');
    revalidatePath('/mypage');
    return { success: true };
  } catch (e) {
    return {
      success: false,
      error: e instanceof OrderError ? e.message : t('orderConfirmFailed'),
    };
  }
}

export type PendingOrderForCheckout = {
  id: string;
  totalAmount: number;
  shippingFee: number;
  discountAmount: number;
  items: {
    id: string;
    productId: string;
    productName: string;
    price: number;
    quantity: number;
    imageUrl: string;
  }[];
};

export async function getPendingOrder(id: string): Promise<PendingOrderForCheckout | null> {
  const session = await auth();
  if (!session?.user?.id) return null;

  try {
    const order = await prisma.order.findFirst({
      where: { id, userId: session.user.id, status: 'PENDING' },
      select: {
        id: true,
        totalAmount: true,
        shippingFee: true,
        discountAmount: true,
        items: {
          select: {
            id: true,
            productId: true,
            productName: true,
            price: true,
            quantity: true,
            product: { select: { imageUrl: true } },
          },
        },
      },
    });

    if (!order) return null;

    return {
      ...order,
      items: order.items.map((i) => ({
        id: i.id,
        productId: i.productId,
        productName: i.productName,
        price: i.price,
        quantity: i.quantity,
        imageUrl: i.product.imageUrl,
      })),
    };
  } catch {
    return null;
  }
}

const ORDER_ITEMS_SELECT = {
  id: true,
  productId: true,
  productName: true,
  price: true,
  quantity: true,
  product: { select: { imageUrl: true } },
} as const;

function flattenItems(
  items: { id: string; productId: string; productName: string; price: number; quantity: number; product: { imageUrl: string } }[],
): OrderWithItems['items'] {
  return items.map((i) => ({
    id: i.id,
    productId: i.productId,
    productName: i.productName,
    price: i.price,
    quantity: i.quantity,
    imageUrl: i.product.imageUrl,
  }));
}

export async function getOrders(): Promise<OrderWithItems[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  try {
    const orders = await prisma.order.findMany({
      where: { userId: session.user.id, status: { not: 'PENDING' } },
      select: {
        id: true,
        status: true,
        totalAmount: true,
        shippingFee: true,
        discountAmount: true,
        recipientName: true,
        phone: true,
        zipCode: true,
        address: true,
        addressDetail: true,
        deliveryMemo: true,
        createdAt: true,
        items: { select: ORDER_ITEMS_SELECT },
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((o) => ({ ...o, items: flattenItems(o.items) }));
  } catch {
    return [];
  }
}

export async function getOrderById(id: string): Promise<ActionResult<OrderWithItems>> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: t('loginRequired') };

  try {
    const order = await prisma.order.findFirst({
      where: { id, userId: session.user.id },
      select: {
        id: true,
        status: true,
        totalAmount: true,
        shippingFee: true,
        discountAmount: true,
        recipientName: true,
        phone: true,
        zipCode: true,
        address: true,
        addressDetail: true,
        deliveryMemo: true,
        createdAt: true,
        items: { select: ORDER_ITEMS_SELECT },
      },
    });

    if (!order) return { success: false, error: t('orderNotFound') };
    return { success: true, data: { ...order, items: flattenItems(order.items) } };
  } catch {
    return { success: false, error: t('orderFetchFailed') };
  }
}
