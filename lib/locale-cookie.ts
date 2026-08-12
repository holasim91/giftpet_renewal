import { cookies } from 'next/headers';
import type { Locale } from '@/i18n/routing';

// next-intl 미들웨어가 읽는 쿠키명. 이 이름으로 써야 다음 요청부터 반영된다.
const LOCALE_COOKIE = 'NEXT_LOCALE';
const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export async function setLocaleCookie(locale: Locale) {
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: '/',
    maxAge: ONE_YEAR_IN_SECONDS,
    sameSite: 'lax',
  });
}
