import { useTranslations } from 'next-intl';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/constants';

interface Props {
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  onOrder: () => void;
  isOrdering: boolean;
}

export default function OrderSummary({ subtotal, discount, shippingFee, total, onOrder, isOrdering }: Props) {
  const t = useTranslations('order');
  const tp = useTranslations('product');

  return (
    <div className="bg-surface-container-lowest p-8 rounded-xl shadow-[0px_4px_20px_rgba(0,0,0,0.05)] sticky top-32 border border-surface-container-high">
      <h2 className="text-headline-sm font-bold mb-8">{t('summary')}</h2>
      <div className="flex flex-col gap-4 mb-8">
        <div className="flex justify-between items-center">
          <span className="text-body-md text-secondary">{t('subtotal')}</span>
          <span className="text-body-lg font-bold whitespace-nowrap">{tp('currency', { amount: subtotal.toLocaleString() })}</span>
        </div>
        <div className="flex justify-between items-start">
          <div>
            <span className="text-body-md text-secondary">{t('shippingFee')}</span>
            {shippingFee > 0 && (
              <p className="text-[10px] text-tertiary mt-1">{t('freeShippingHint')}</p>
            )}
            {shippingFee === 0 && subtotal >= FREE_SHIPPING_THRESHOLD && (
              <p className="text-[10px] text-primary mt-1">{t('freeShippingApplied')}</p>
            )}
          </div>
          <span className="text-body-lg font-bold whitespace-nowrap">
            {shippingFee === 0 && subtotal >= FREE_SHIPPING_THRESHOLD
              ? t('free')
              : tp('currency', { amount: shippingFee.toLocaleString() })}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-body-md text-secondary">{t('discount')}</span>
          <span className="text-body-lg font-bold whitespace-nowrap">
            {`-${tp('currency', { amount: (discount > 0 ? discount : 0).toLocaleString() })}`}
          </span>
        </div>
      </div>
      <hr className="border-surface-container-highest mb-8" />
      <div className="flex justify-between items-center mb-10">
        <span className="text-headline-sm font-bold whitespace-nowrap">{t('total')}</span>
        <span className="text-headline-md font-bold text-primary whitespace-nowrap">
          {tp('currency', { amount: total.toLocaleString() })}
        </span>
      </div>
      <button
        type="button"
        onClick={onOrder}
        disabled={isOrdering}
        className="w-full bg-primary text-on-primary py-5 rounded-xl font-headline-sm hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-primary/20 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isOrdering ? t('processing') : t('placeOrder')}
      </button>
    </div>
  );
}
