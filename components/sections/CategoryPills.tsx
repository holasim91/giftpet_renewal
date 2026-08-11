'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { CATEGORY_PILLS } from '@/lib/constants';

export default function CategoryPills() {
  const t = useTranslations('nav');
  const pathname = usePathname();

  return (
    <section className="md:hidden w-full py-6 pl-margin-mobile overflow-hidden">
      <div className="flex space-x-3 overflow-x-auto no-scrollbar pr-margin-mobile pb-2">
        {CATEGORY_PILLS.map((cat) => {
          const isActive = pathname === cat.href;
          return (
            <Link
              key={cat.href}
              href={cat.href}
              className={
                isActive
                  ? 'flex-shrink-0 bg-primary text-on-primary text-label-md px-4 py-2 rounded-full shadow-sm'
                  : 'flex-shrink-0 bg-surface-container-low border border-outline-variant text-on-surface text-label-md px-4 py-2 rounded-full'
              }
            >
              {t(cat.key)}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
