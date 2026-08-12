import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import CartClient from './CartClient';
import { getCart } from '@/actions/cart';
import { getMdPickProducts } from '@/actions/product';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('cart');
  return { title: `${t('title')} | GIFT PET` };
}

export default async function CartPage() {
  const [cartItems, suggestions] = await Promise.all([getCart(), getMdPickProducts()]);

  return <CartClient initialItems={cartItems} suggestions={suggestions} />;
}
