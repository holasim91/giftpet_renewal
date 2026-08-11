import { defineRouting } from 'next-intl/routing';

// 한국어가 기본이라 ko는 접두사 없이(/shop), ja만 접두사를 붙인다(/ja/shop).
// 디렉토리 구조에는 영향이 없으므로 localePrefix는 나중에 'always'로 바꿔도 재작업이 없다.
export const routing = defineRouting({
  locales: ['ko', 'ja'],
  defaultLocale: 'ko',
  localePrefix: 'as-needed',
});

export type Locale = (typeof routing.locales)[number];
