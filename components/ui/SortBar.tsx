'use client';

import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useRouter, usePathname } from '@/i18n/navigation';
import type { SortOption } from '@/types';

// 키는 messages의 sort.<key>와 1:1 대응
const SORT_OPTIONS: SortOption[] = ['recommended', 'newest', 'price_asc', 'price_desc'];

export default function SortBar() {
  const t = useTranslations('sort');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = (searchParams.get('sort') as SortOption) ?? 'recommended';

  const setSort = (key: SortOption) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', key);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <>
      {/* Desktop: 텍스트 버튼 */}
      <div className="hidden md:flex gap-6 text-sm text-secondary">
        {SORT_OPTIONS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSort(key)}
            className={`transition-colors hover:text-primary ${
              current === key ? 'font-semibold text-on-background' : ''
            }`}
          >
            {t(key)}
          </button>
        ))}
      </div>

      {/* Mobile: 칩 */}
      <div className="md:hidden flex gap-4 mb-6 overflow-x-auto pb-2 no-scrollbar">
        {SORT_OPTIONS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setSort(key)}
            className={`text-label-md whitespace-nowrap transition-colors ${
              current === key ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            {t(key)}
          </button>
        ))}
      </div>
    </>
  );
}
