import { getLocale } from 'next-intl/server';
import { auth } from '@/auth';
import { redirect } from '@/i18n/navigation';
import { getPendingOrder } from '@/actions/order';
import { getShippingAddresses } from '@/actions/shipping';
import CheckoutClient from './CheckoutClient';

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const locale = await getLocale();
  const session = await auth();
  if (!session?.user) redirect({ href: '/auth/login', locale });

  const { order_id } = await searchParams;
  if (!order_id) redirect({ href: '/cart', locale });

  const [order, addresses] = await Promise.all([
    getPendingOrder(order_id),
    getShippingAddresses(),
  ]);

  if (!order) redirect({ href: '/cart', locale });

  return <CheckoutClient orderId={order_id} order={order} shippingAddresses={addresses} />;
}
