import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { Product } from '@/types';
import SuggestionsSection from './SuggestionsSection';

interface Props {
  suggestions: Product[];
}

export default function EmptyCart({ suggestions }: Props) {
  const t = useTranslations('cart');

  return (
    <main className="min-h-[60vh]">
      <div className="flex flex-col items-center justify-center py-20 px-margin-mobile text-center gap-6">
        <div className="w-28 h-28 bg-surface-container rounded-full flex items-center justify-center">
          <span className="material-symbols-outlined text-6xl text-surface-dim">
            shopping_cart
          </span>
        </div>
        <div>
          <h1 className="text-headline-md text-on-surface mb-2">
            {t('emptyTitle')}
          </h1>
          <p className="text-body-md text-secondary">
            {t('emptyDescription')}
          </p>
        </div>
        <Link
          href="/shop"
          className="mt-2 px-8 py-4 bg-primary text-on-primary rounded-lg text-label-md hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm"
        >
          {t('emptyCta')}
        </Link>
      </div>

      <SuggestionsSection products={suggestions} />
    </main>
  );
}
