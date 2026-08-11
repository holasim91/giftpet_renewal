import createIntlMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { routing } from '@/i18n/routing';

const intlMiddleware = createIntlMiddleware(routing);

// 로그인 필수 경로. 로케일 접두사를 벗겨낸 경로와 비교한다.
const PROTECTED_PATHS = ['/cart', '/mypage', '/wishlist', '/checkout'];

const LOCALE_PREFIX = new RegExp(`^/(${routing.locales.join('|')})(?=/|$)`);

// 로케일 처리는 모든 경로에서 필요하므로 matcher를 전체로 넓혔다.
// 따라서 인증 리다이렉트는 보호 경로일 때만 걸어야 한다 (아니면 사이트 전체가 잠긴다).
export default auth((req) => {
  const { pathname } = req.nextUrl;

  const localePrefix = pathname.match(LOCALE_PREFIX)?.[0] ?? '';
  const pathWithoutLocale = pathname.slice(localePrefix.length) || '/';

  const isProtected = PROTECTED_PATHS.some(
    (path) => pathWithoutLocale === path || pathWithoutLocale.startsWith(`${path}/`),
  );

  if (isProtected && !req.auth) {
    // 로그인 페이지도 보던 언어를 유지한다 (/ja/cart → /ja/auth/login)
    const loginUrl = new URL(`${localePrefix}/auth/login`, req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return intlMiddleware(req);
});

export const config = {
  // api·정적 파일·확장자가 있는 요청은 로케일 처리 대상이 아니다
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
