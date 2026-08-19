import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { deriveDisplayAmounts } from '@/lib/order.utils';
import type { PendingOrderForCheckout } from '@/actions/order';

interface Props {
  order: PendingOrderForCheckout;
  onPay: () => void;
  isSubmitting: boolean;
}

export default function CheckoutSummary({ order, onPay, isSubmitting }: Props) {
  const to = useTranslations('order');
  const tp = useTranslations('product');

  const { originalSubtotal, remainingForFree } = deriveDisplayAmounts(order);

  return (
    <div className="sticky top-28 bg-surface-container-lowest rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/30 overflow-hidden">
      <div className="p-6 bg-surface-container-low">
        <h2 className="text-headline-sm font-semibold text-on-surface">{to('summary')}</h2>
      </div>

      <div className="p-6 space-y-6">
        {/* 상품 목록 */}
        <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-3">
              <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-surface-container">
                <Image
                  src={item.imageUrl}
                  alt={item.productName}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
              <div className="flex-grow min-w-0">
                <p className="text-label-md font-semibold text-on-surface line-clamp-2">
                  {item.productName}
                </p>
                <p className="text-body-md text-on-surface-variant mt-0.5">
                  {to('quantity', { count: item.quantity })}
                </p>
                <p className="text-label-md font-semibold text-primary mt-1">
                  {tp('currency', { amount: (item.price * item.quantity).toLocaleString() })}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* 무료배송 안내 */}
        {order.shippingFee > 0 && remainingForFree > 0 && (
          <div className="px-3 py-2 bg-primary-fixed rounded-lg">
            <p className="text-label-sm text-on-primary-fixed-variant text-center">
              {to('remainingForFree', { amount: remainingForFree.toLocaleString() })}
            </p>
          </div>
        )}

        {/* 금액 내역 */}
        <div className="pt-4 border-t border-outline-variant/30 space-y-3">
          <div className="flex justify-between">
            <span className="text-body-md text-on-surface-variant">{to('subtotal')}</span>
            <span className="text-body-md text-on-surface">
              {tp('currency', { amount: originalSubtotal.toLocaleString() })}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-body-md text-on-surface-variant">{to('shippingFee')}</span>
            <span className="text-body-md text-on-surface">
              {order.shippingFee === 0 ? to('free') : tp('currency', { amount: order.shippingFee.toLocaleString() })}
            </span>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-body-md text-on-surface-variant">{to('discount')}</span>
              <span className="text-body-md text-error">
                {`-${tp('currency', { amount: order.discountAmount.toLocaleString() })}`}
              </span>
            </div>
          )}
        </div>

        {/* 최종금액 + 결제 버튼 */}
        <div className="pt-4 border-t-2 border-outline-variant space-y-4">
          <div className="flex justify-between items-end">
            <span className="text-headline-sm font-semibold text-on-surface">
              {to('finalPayment')}
            </span>
            <span className="text-headline-md font-bold text-primary">
              {tp('currency', { amount: order.totalAmount.toLocaleString() })}
            </span>
          </div>
          <button
            type="button"
            onClick={onPay}
            disabled={isSubmitting}
            className="w-full py-4 bg-primary text-on-primary text-headline-sm font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
          >
            {isSubmitting
              ? to('processing')
              : to('payAmount', { amount: order.totalAmount.toLocaleString() })}
          </button>
        </div>
      </div>
    </div>
  );
}
