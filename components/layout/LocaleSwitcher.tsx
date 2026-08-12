'use client';

import { useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { usePathname, useRouter } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import type { Locale } from '@/i18n/routing';
import { updateUserLocale } from '@/actions/user';

// 언어명은 각 언어 표기(endonym)를 그대로 쓴다. 번역 대상이 아니다 —
// 일본어를 찾는 사람은 "일본어"가 아니라 "日本語"를 찾는다.
const LOCALE_LABELS: Record<Locale, string> = {
  ko: '한국어',
  ja: '日本語',
};

interface LocaleSwitcherProps {
  /** 로그인 상태면 User.lang에도 저장해 기기 간 설정을 유지한다 */
  isLoggedIn?: boolean;
  className?: string;
}

export default function LocaleSwitcher({ isLoggedIn = false, className = '' }: LocaleSwitcherProps) {
  const t = useTranslations('localeSwitcher');
  const current = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const switchTo = (next: Locale) => {
    if (next === current) return;
    // pathname은 로케일 접두사가 빠진 경로. 같은 화면을 유지한 채 언어만 바꾼다.
    const query = Object.fromEntries(searchParams.entries());
    startTransition(async () => {
      // 비로그인은 미들웨어가 쿠키를 써주므로 이동만 하면 된다.
      // 저장 실패해도 화면 전환은 막지 않는다 — 쿠키로 이번 세션은 동작한다.
      if (isLoggedIn) await updateUserLocale(next);
      router.replace({ pathname, query }, { locale: next });
    });
  };

  return (
    <div
      role="group"
      aria-label={t('label')}
      className={`flex items-center gap-1.5 text-label-sm ${isPending ? 'opacity-60' : ''} ${className}`}
    >
      {routing.locales.map((locale, index) => (
        <span key={locale} className="flex items-center gap-1.5">
          {index > 0 && <span aria-hidden className="text-outline-variant">|</span>}
          <button
            type="button"
            lang={locale}
            aria-current={locale === current ? 'true' : undefined}
            disabled={isPending}
            onClick={() => switchTo(locale)}
            className={
              locale === current
                ? 'text-primary font-bold cursor-default'
                : 'text-on-surface-variant hover:text-primary transition-colors'
            }
          >
            {LOCALE_LABELS[locale]}
          </button>
        </span>
      ))}
    </div>
  );
}
