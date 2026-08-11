import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/types';
import { getCardBadge, BADGE_STYLES, BADGE_LABEL } from '@/lib/badge';
import { getDiscountRate } from '@/lib/price';
import AddToCartButton from '@/components/ui/AddToCartButton';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const t = useTranslations('product');
  const tNav = useTranslations('nav');
  const formattedPrice = product.price.toLocaleString();
  const isDiscontinued = !product.isActive;
  const isSoldByStock = product.stock === 0;
  const cartDisabled = isDiscontinued || isSoldByStock;
  const disabledLabel = isDiscontinued ? t('discontinued') : t('soldOut');

  const badge = getCardBadge(product);
  const soldOut = isDiscontinued || isSoldByStock;

  return (
    <Link
      href={`/shop/product/${product.id}`}
      className={[
        'group cursor-pointer',
        'bg-surface rounded-lg flex flex-col',
        'hover:shadow-[0px_4px_20px_rgba(0,0,0,0.05)] transition-shadow duration-300',
        'md:bg-transparent md:rounded-none md:hover:shadow-none md:flex md:flex-col',
        'md:min-w-[280px] md:w-[280px] md:snap-start',
        soldOut ? 'opacity-60' : '',
      ].join(' ')}
    >
      {/* Desktop inner card / Mobile passthrough */}
      <div
        className={[
          'flex flex-col flex-1',
          'md:relative md:bg-white md:rounded-xl',
          'md:shadow-[0px_4px_20px_rgba(0,0,0,0.05)]',
          'md:p-4',
          'md:group-hover:shadow-[0px_8px_30px_rgba(0,0,0,0.1)]',
          'md:group-hover:-translate-y-1',
          'md:transition-all md:duration-300',
        ].join(' ')}
      >
        {/* Image container */}
        <div className="relative aspect-square bg-surface-container-low overflow-hidden rounded-t-lg md:rounded-lg mb-3 md:mb-4">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            unoptimized
            className="object-cover mix-blend-multiply opacity-90 group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 50vw, 280px"
          />

          {/* 배지 */}
          {badge && (
            <div className="absolute top-3 left-3 z-10">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${BADGE_STYLES[badge]}`}>
                {BADGE_LABEL[badge]}
              </span>
            </div>
          )}
        </div>

        {/* Product info */}
        <div className="flex flex-col flex-1 px-1 pb-2 md:px-0 md:pb-0">
          {/* Category label — mobile only */}
          <span className="md:hidden text-label-sm text-on-surface-variant uppercase mb-1">
            {tNav(product.productCategory)}
          </span>

          {/* Product name */}
          <h4 className="text-body-md text-ellipsis text-on-surface line-clamp-2 mb-2 leading-tight md:min-h-[48px] md:font-medium">
            {product.name}
          </h4>

          {/* Bottom row */}
          <div className="mt-auto flex items-center justify-between">
            {product.discountPrice ? (
              <div className="flex flex-col">
                <span className="text-[16px] md:text-headline-sm font-bold text-primary">
                  {t('currency', { amount: product.discountPrice.toLocaleString() })}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-label-sm text-tertiary line-through">
                    {t('currency', { amount: formattedPrice })}
                  </span>
                  <span className="text-label-sm text-primary font-bold">
                    {t('discount', { rate: getDiscountRate(product.price, product.discountPrice) })}
                  </span>
                </div>
              </div>
            ) : (
              <span className="text-[16px] md:text-headline-sm text-on-surface font-bold">
                {t('currency', { amount: formattedPrice })}
              </span>
            )}

            <AddToCartButton
              productId={product.id}
              disabled={cartDisabled}
              disabledLabel={disabledLabel}
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
