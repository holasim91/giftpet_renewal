import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import WishlistClient from './WishlistClient';
import { getWishlist } from '@/actions/wishlist';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('wishlist');
  return {
    title: `${t('pageTitle')} | GIFT PET`,
    description: t('pageDescription'),
  };
}

export default async function WishlistPage() {
  const t = await getTranslations('wishlist');
  const items = await getWishlist();
  const products = items.map((item) => item.product);
  const totalCount = products.length;

  return (
    <main className="flex-1 w-full max-w-container mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12 pb-28 md:pb-12">

      {/* Header */}
      <div className="mb-6 md:mb-10">
        {/* Desktop */}
        <div className="hidden md:block text-center">
          <h1 className="text-headline-lg text-on-background mb-4">{t('pageTitle')}</h1>
          <p className="text-body-md text-secondary">
            {t.rich('totalCount', {
              count: totalCount,
              em: (chunks) => <span className="text-primary font-bold">{chunks}</span>,
            })}
          </p>
        </div>
        {/* Mobile */}
        <div className="md:hidden py-4 border-b border-surface-variant">
          <h2 className="text-headline-lg-mobile text-on-surface mb-1">{t('pageTitle')}</h2>
          <p className="text-body-md text-on-surface-variant">{t('totalCountPlain', { count: totalCount })}</p>
        </div>
      </div>

      {totalCount === 0 ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-20 text-center gap-6">
          <div className="w-28 h-28 bg-surface-container rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-6xl text-surface-dim">favorite</span>
          </div>
          <div>
            <h2 className="text-headline-md text-on-surface mb-2">{t('empty')}</h2>
            <p className="text-body-md text-secondary">
              {t('emptyHint')}
            </p>
          </div>
          <Link
            href="/shop"
            className="mt-2 px-8 py-4 bg-primary text-on-primary rounded-lg text-label-md hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm"
          >
            {t('cta')}
          </Link>
        </div>
      ) : (
        <WishlistClient products={products} />
      )}
    </main>
  );
}
