import { useTranslations } from 'next-intl';
import type { Product } from '@/types';
import { SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from '@/lib/constants';
import { getCardBadge, BADGE_STYLES, BADGE_LABEL } from '@/lib/badge';
import { getDiscountRate } from '@/lib/price';

interface Props {
  product: Product;
}

export default function ProductInfo({ product }: Props) {
  const t = useTranslations('productDetail');
  const tp = useTranslations('product');
  const tNav = useTranslations('nav');

  const categoryLabel = [
    product.animalCategory ? tNav(product.animalCategory) : null,
    tNav(product.productCategory),
  ].filter(Boolean).join(' ');

  // 배송비 문구를 상수에서 만들어 SHIPPING_FEE 변경 시 표기가 어긋나지 않게 한다
  const specs = [
    {
      label: t('shippingFee'),
      value: t('shippingFeeValue', {
        fee: tp('currency', { amount: SHIPPING_FEE.toLocaleString() }),
        threshold: tp('currency', { amount: FREE_SHIPPING_THRESHOLD.toLocaleString() }),
      }),
    },
    { label: t('category'), value: categoryLabel },
  ];

  const badge = getCardBadge(product);

  return (
    <>
      {/* Desktop info */}
      <div className="hidden md:flex flex-col gap-6">
        <div className="pb-6 border-b border-surface-variant">
          {badge && (
            <div className="mb-3">
              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${BADGE_STYLES[badge]}`}>
                {BADGE_LABEL[badge]}
              </span>
            </div>
          )}
          <h1 className="text-headline-lg text-on-surface mb-4">{product.name}</h1>
          <div className="flex items-baseline gap-3">
            {product.discountPrice ? (
              <>
                <p className="text-headline-md text-primary font-bold">
                  {tp('currency', { amount: product.discountPrice.toLocaleString() })}
                </p>
                <p className="text-body-md text-tertiary line-through">
                  {tp('currency', { amount: product.price.toLocaleString() })}
                </p>
                <span className="text-label-md text-primary font-bold">
                  {tp('discount', { rate: getDiscountRate(product.price, product.discountPrice) })}
                </span>
              </>
            ) : (
              <p className="text-headline-md text-primary font-bold">
                {tp('currency', { amount: product.price.toLocaleString() })}
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-3 text-body-md text-on-surface-variant">
          {specs.map(({ label, value }) => (
            <div key={label} className="grid grid-cols-[110px_1fr] gap-4">
              <span className="text-secondary">{label}</span>
              <span className="text-on-surface">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile info card */}
      <div className="md:hidden px-margin-mobile py-6 bg-surface-container-lowest shadow-[0px_4px_20px_rgba(0,0,0,0.02)]">
        <span className="text-label-md text-on-surface-variant uppercase tracking-wide">
          {categoryLabel}
        </span>
        <h1 className="text-headline-sm text-on-surface leading-tight mt-2">{product.name}</h1>
        <div className="mt-3 flex items-baseline gap-3">
          {product.discountPrice ? (
            <>
              <span className="text-headline-lg-mobile font-bold text-primary">
                {tp('currency', { amount: product.discountPrice.toLocaleString() })}
              </span>
              <span className="text-body-md text-tertiary line-through">
                {tp('currency', { amount: product.price.toLocaleString() })}
              </span>
              <span className="text-label-md text-primary font-bold">
                {tp('discount', { rate: getDiscountRate(product.price, product.discountPrice) })}
              </span>
            </>
          ) : (
            <span className="text-headline-lg-mobile font-bold text-primary">
              {tp('currency', { amount: product.price.toLocaleString() })}
            </span>
          )}
        </div>
        <div className="mt-6 border-t border-surface-variant pt-4 flex flex-col gap-3">
          {specs.map(({ label, value }) => (
            <div key={label} className="flex justify-between items-center">
              <span className="text-body-md text-on-surface-variant">{label}</span>
              <span className="text-body-md text-on-surface font-medium">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
