import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link, redirect } from '@/i18n/navigation';
import { getOrderById } from '@/actions/order';
import { formatPhone } from '@/lib/format';

export default async function OrderCompletePage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const locale = await getLocale();
  const t = await getTranslations('orderComplete');
  const tc = await getTranslations('checkout');
  const to = await getTranslations('order');
  const tp = await getTranslations('product');
  const tCart = await getTranslations('cart');
  const { order_id } = await searchParams;
  if (!order_id) redirect({ href: '/', locale });

  const result = await getOrderById(order_id);
  if (!result.success) redirect({ href: '/', locale });

  const order = result.data!;
  if (order.status === 'PENDING') redirect({ href: '/cart', locale });

  const netSubtotal = order.totalAmount - order.shippingFee;
  const originalSubtotal = netSubtotal + order.discountAmount;
  const orderNumber = order.id.slice(0, 8).toUpperCase();
  const orderDate = new Date(order.createdAt).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <main className="flex-grow w-full max-w-2xl mx-auto px-margin-mobile md:px-margin-desktop py-10 md:py-16">
      {/* 성공 헤더 */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary-fixed mb-5">
          <span className="material-symbols-outlined text-[40px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
            check_circle
          </span>
        </div>
        <h1 className="text-headline-md md:text-headline-lg font-bold text-on-surface mb-2">
          {t('title')}
        </h1>
        <p className="text-body-md text-on-surface-variant">
          {t('orderNumber')}{' '}
          <span className="font-semibold text-on-surface">#{orderNumber}</span>
          <span className="mx-2 text-outline-variant">·</span>
          {orderDate}
        </p>
      </div>

      <div className="space-y-4">
        {/* 배송지 정보 */}
        <section className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant/30 shadow-[0px_4px_20px_rgba(0,0,0,0.05)]">
          <h2 className="flex items-center gap-2 text-headline-sm font-semibold mb-4">
            <span className="material-symbols-outlined text-primary text-[18px]">local_shipping</span>
            {tc('shippingInfo')}
          </h2>
          <div className="space-y-1 text-body-md">
            <p>
              <span className="text-on-surface-variant mr-3">{tc('recipient')}</span>
              <span className="font-semibold text-on-surface">{order.recipientName}</span>
            </p>
            <p>
              <span className="text-on-surface-variant mr-3">{tc('phone')}</span>
              <span className="text-on-surface">{order.phone ? formatPhone(order.phone) : '-'}</span>
            </p>
            <p>
              <span className="text-on-surface-variant mr-3">{tc('address')}</span>
              <span className="text-on-surface">
                {order.address}
                {order.addressDetail && `, ${order.addressDetail}`}{' '}
                ({order.zipCode})
              </span>
            </p>
            {order.deliveryMemo && (
              <p>
                <span className="text-on-surface-variant mr-3">{t('memo')}</span>
                <span className="text-on-surface">{order.deliveryMemo}</span>
              </p>
            )}
          </div>
        </section>

        {/* 주문 상품 목록 */}
        <section className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant/30 shadow-[0px_4px_20px_rgba(0,0,0,0.05)]">
          <h2 className="flex items-center gap-2 text-headline-sm font-semibold mb-4">
            <span className="material-symbols-outlined text-primary text-[18px]">shopping_bag</span>
            {t('orderItems')}
            <span className="text-label-md font-normal text-on-surface-variant ml-1">
              {t('itemCount', { count: order.items.length })}
            </span>
          </h2>
          <div className="space-y-4">
            {order.items.map((item) => (
              <div key={item.id} className="flex gap-4">
                <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-surface-container">
                  <Image
                    src={item.imageUrl}
                    alt={item.productName}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
                <div className="flex-grow min-w-0 flex flex-col justify-center">
                  <p className="text-label-md font-semibold text-on-surface line-clamp-2">
                    {item.productName}
                  </p>
                  <p className="text-body-md text-on-surface-variant mt-0.5">{to('quantity', { count: item.quantity })}</p>
                  <p className="text-label-md font-semibold text-primary mt-1">
                    {tp('currency', { amount: (item.price * item.quantity).toLocaleString() })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 결제 금액 요약 */}
        <section className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant/30 shadow-[0px_4px_20px_rgba(0,0,0,0.05)]">
          <h2 className="flex items-center gap-2 text-headline-sm font-semibold mb-4">
            <span className="material-symbols-outlined text-primary text-[18px]">payments</span>
            {t('payment')}
          </h2>
          <div className="space-y-3">
            <div className="flex justify-between text-body-md">
              <span className="text-on-surface-variant">{to('subtotal')}</span>
              <span className="text-on-surface">{tp('currency', { amount: originalSubtotal.toLocaleString() })}</span>
            </div>
            <div className="flex justify-between text-body-md">
              <span className="text-on-surface-variant">{to('shippingFee')}</span>
              <span className="text-on-surface">
                {order.shippingFee === 0 ? to('free') : tp('currency', { amount: order.shippingFee.toLocaleString() })}
              </span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-body-md">
                <span className="text-on-surface-variant">{to('discount')}</span>
                <span className="text-error">{`-${tp('currency', { amount: order.discountAmount.toLocaleString() })}`}</span>
              </div>
            )}
            <div className="flex justify-between items-end pt-3 border-t border-outline-variant">
              <span className="text-headline-sm font-semibold text-on-surface">{to('finalPayment')}</span>
              <span className="text-headline-md font-bold text-primary">
                {tp('currency', { amount: order.totalAmount.toLocaleString() })}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* 버튼 */}
      <div className="flex gap-3 mt-8">
        <Link
          href="/shop"
          className="flex-1 py-4 text-center rounded-xl border border-outline-variant text-label-md font-semibold text-on-surface hover:bg-surface-container-low transition-colors"
        >
          {tCart('continueShopping')}
        </Link>
        <Link
          href="/mypage"
          className="flex-1 py-4 text-center rounded-xl bg-primary text-on-primary text-label-md font-semibold hover:opacity-90 transition-opacity"
        >
          {t('viewOrders')}
        </Link>
      </div>
    </main>
  );
}
