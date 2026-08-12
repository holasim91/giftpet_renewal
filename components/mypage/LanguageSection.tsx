'use client';

import { Suspense } from 'react';
import { useTranslations } from 'next-intl';
import LocaleSwitcher from '@/components/layout/LocaleSwitcher';

export default function LanguageSection() {
  const t = useTranslations('mypage');

  return (
    <div className="flex-1 bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-surface-container">
      <h2 className="text-headline-sm mb-2 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">language</span>
        {t('language')}
      </h2>
      <p className="text-label-sm text-secondary mb-4">{t('languageHint')}</p>
      {/* LocaleSwitcher가 useSearchParams를 쓰므로 경계가 필요하다 */}
      <Suspense fallback={null}>
        <LocaleSwitcher isLoggedIn className="text-body-md" />
      </Suspense>
    </div>
  );
}
