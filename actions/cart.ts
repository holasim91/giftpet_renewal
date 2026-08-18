'use server';

import { getTranslations } from 'next-intl/server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import type { ActionResult } from '@/types';

export type CartItemWithProduct = {
  id: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    discountPrice: number | null;
    imageUrl: string;
    isBest: boolean;
    isActive: boolean;
    stock: number;
  };
};

export async function getCart(): Promise<CartItemWithProduct[]> {
  const session = await auth();
  if (!session?.user?.id) return [];

  try {
    return await prisma.cart.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        quantity: true,
        product: {
          select: {
            id: true,
            name: true,
            price: true,
            discountPrice: true,
            imageUrl: true,
            isBest: true,
            isActive: true,
            stock: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  } catch {
    return [];
  }
}

export async function getCartCount(): Promise<number> {
  const session = await auth();
  if (!session?.user?.id) return 0;
  try {
    return await prisma.cart.count({ where: { userId: session.user.id } });
  } catch {
    return 0;
  }
}

export async function addToCart(productId: string, quantity = 1): Promise<ActionResult> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: t('loginRequired') };

  try {
    // 조회 후 분기하면 동시 요청이 둘 다 '없음'을 읽고 각각 행을 만든다.
    // @@unique([userId, productId]) + upsert로 한 상품 한 줄을 보장한다.
    await prisma.cart.upsert({
      where: { userId_productId: { userId: session.user.id, productId } },
      update: { quantity: { increment: quantity } },
      create: { userId: session.user.id, productId, quantity },
    });

    revalidatePath('/cart');
    return { success: true };
  } catch {
    return { success: false, error: t('generic') };
  }
}

export async function removeFromCart(cartId: string): Promise<ActionResult> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: t('loginRequired') };

  try {
    await prisma.cart.deleteMany({
      where: { id: cartId, userId: session.user.id },
    });
    revalidatePath('/cart');
    return { success: true };
  } catch {
    return { success: false, error: t('generic') };
  }
}

export async function removeSelectedFromCart(cartIds: string[]): Promise<ActionResult> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: t('loginRequired') };

  try {
    await prisma.cart.deleteMany({
      where: { id: { in: cartIds }, userId: session.user.id },
    });
    revalidatePath('/cart');
    return { success: true };
  } catch {
    return { success: false, error: t('generic') };
  }
}

export async function updateCartQuantity(
  cartId: string,
  quantity: number,
): Promise<ActionResult> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: t('loginRequired') };
  if (quantity < 1) return { success: false, error: t('minQuantity') };

  try {
    await prisma.cart.updateMany({
      where: { id: cartId, userId: session.user.id },
      data: { quantity },
    });
    return { success: true };
  } catch {
    return { success: false, error: t('quantityUpdateFailed') };
  }
}
