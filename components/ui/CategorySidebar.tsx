'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { NAV_CATEGORIES, PRODUCT_CATEGORIES } from '@/lib/constants';
import type { NavCategory } from '@/lib/constants';

export default function CategorySidebar() {
  const t = useTranslations('nav');
  const pathname = usePathname();

  const isActive = (href: string) => pathname === href;
  const isParentActive = (item: NavCategory) =>
    pathname === item.href || item.items.some((c) => pathname === c.href);

  return (
    <nav className="w-52 flex-shrink-0">
      <Link
        href="/shop"
        className={`block px-3 py-2 rounded-lg text-label-md transition-colors mb-5 ${
          pathname === '/shop'
            ? 'text-primary font-bold bg-primary-fixed/40'
            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
        }`}
      >
        {t('allProducts')}
      </Link>

      <p className="text-label-sm text-tertiary uppercase tracking-widest px-3 mb-2">{t('byAnimal')}</p>
      <ul className="mb-6 space-y-0.5">
        {NAV_CATEGORIES.map((item) => {
          const parentActive = isParentActive(item);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`flex items-center px-3 py-2 rounded-lg text-label-md transition-colors ${
                  isActive(item.href)
                    ? 'text-primary font-bold bg-primary-fixed/40'
                    : parentActive
                    ? 'text-on-surface font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                }`}
              >
                {t(item.key)}
              </Link>
              {parentActive && (
                <ul className="ml-3 mt-0.5 space-y-0.5 border-l-2 border-outline-variant/50 pl-3">
                  {item.items.map((child) => (
                    <li key={child.href}>
                      <Link
                        href={child.href}
                        className={`block px-2 py-1.5 rounded-lg text-body-md transition-colors ${
                          isActive(child.href)
                            ? 'text-primary font-semibold bg-primary-fixed/30'
                            : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                        }`}
                      >
                        {t(child.key)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      <p className="text-label-sm text-tertiary uppercase tracking-widest px-3 mb-2">{t('byType')}</p>
      <ul className="space-y-0.5">
        {PRODUCT_CATEGORIES.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={`block px-3 py-2 rounded-lg text-label-md transition-colors ${
                isActive(item.href)
                  ? 'text-primary font-bold bg-primary-fixed/40'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              {t(item.key)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
