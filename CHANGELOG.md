# CHANGELOG

세션이 끝날 때마다 Claude Code가 자동으로 업데이트한다.
최신 버전이 위에 오도록 작성한다.

---

## v1.7.2 (2026-08-19)

### 체크아웃 화면 책임 분리 (SRP)

`CheckoutClient.tsx` 413줄이 배송지 선택·신규 주소 폼·요청사항·결제 실행·주문 요약 표시를
한 파일에서 처리하고 있었다. 성격이 다른 두 덩어리를 떼어냈다 (413 → 314줄).

**주문 요약 분리**
- `components/checkout/CheckoutSummary.tsx` 신규 — 우측 요약 패널(상품 목록·금액 내역·결제 버튼)
  전체를 이동. 상태 0개의 표시 전용 컴포넌트로, `order`·`onPay`·`isSubmitting`만 받는다
- `components/cart/OrderSummary.tsx`와 통합하지 않았다. 체크아웃 쪽은 상품 목록·무료배송 잔여
  안내가 추가로 필요해, 합치면 props와 옵션 분기가 늘어 지금보다 나빠진다

**금액 파생 계산 순수 함수화**
- `lib/order.utils.ts` `deriveDisplayAmounts` 신규 — 화면에 있던 역산 3줄을 이동
- 서버는 `totalAmount = subtotal + shippingFee`로 조립하고 `subtotal`은 저장하지 않는다.
  화면은 이를 역산해 순소계·정가합계를 복원하는데, 이 뺄셈이 서버 조립 공식과 암묵적으로
  커플링돼 있었다. 공식에 항이 추가되면(쿠폰·포인트 등) 예외도 타입 에러도 없이 화면 금액만
  조용히 틀어진다. 순수 함수로 옮겨 `actions/order.ts`를 고치는 사람 눈에 띄게 하고,
  테스트가 회귀를 잡도록 했다
- `lib/order.utils.test.ts` — `deriveDisplayAmounts` 4케이스 추가 (총 23케이스).
  서버 조립 공식을 `assembleOnServer` 헬퍼로 테스트 안에 명시해, 공식이 바뀌면
  테스트를 함께 고칠 수밖에 없게 했다

**전화번호 저장 형식 통일**
- `lib/format.ts` `normalizePhone`·`isValidPhone` 신규
- 마이페이지 배송지는 숫자만(`01012345678`), 체크아웃 신규 배송지는 하이픈을 허용해
  (`010-1234-5678`) 같은 번호가 DB에 두 형식으로 쌓이고 있었다. `formatPhone`이 표시 시점에
  흡수해 화면 버그는 없었지만, 번호 조회·중복 확인·외부 연동에서 어긋난다
- `CheckoutClient` — 정규식 `pattern` 검증을 `validate: isValidPhone`으로 교체하고
  입력 중 `normalizePhone`으로 숫자만 남긴다. placeholder `010-0000-0000` → `01000000000`
- `ShippingModal` — 인라인 `replace(/\D/g, '')`를 `normalizePhone`으로 교체 (동작 동일)
- `lib/format.test.ts` — 7케이스 추가 (총 30케이스)
- 신규 배송지 폼의 JSX 자체는 통합하지 않았다. 두 폼은 필드 이름 5개만 같고 메시지
  네임스페이스·키·레이아웃·스타일이 모두 달라, 공용화하려면 `messages/{ko,ja}.json` 키 통일과
  마이페이지 모달 외관 변경이 따라온다. 얻는 것에 비해 변경 범위가 크다

**배송지 삭제 확인 문구 깨짐 수정**
- `messages/ko.json` `shipping.confirmDelete` — `'{name}' 배송지를…`가 화면에
  `{name} 배송지를…`로 그대로 출력됐다. ICU MessageFormat에서 작은따옴표는 이스케이프
  문자라 `'{name}'`이 리터럴 `{name}`으로 해석된 것이다(따옴표는 사라지고 보간은 죽는다).
  일본어판은 `「{name}」`을 써서 영향이 없었다
- 홑따옴표를 `‘ ’`(U+2018/U+2019)로 교체. 두 메시지 파일 전수 검사 결과 동일 패턴 없음
- `AGENTS.md` 8절 — 보간 자리 주변에 작은따옴표를 쓰지 말 것을 규칙으로 추가

**다음 우편번호 로직 공용화**
- `lib/postcode.ts` 신규 — `openPostcode(onComplete)` + `window.daum` 전역 타입 선언
- `CheckoutClient`가 `window.daum`을 쓰면서 타입 선언은 `ShippingModal`의 `declare global`에
  의존하고 있었다. `ShippingModal`을 옮기거나 지우면 체크아웃이 타입 에러로 깨지는 상태였다
- 도로명 주소 폴백 체인을 두 호출부 중 넓은 쪽으로 통일
  (`roadAddress → autoRoadAddress → jibunAddress → autoJibunAddress`)

---

## v1.7.1 (2026-08-18)

### 주문 재고 정합성 — 초과 판매 두 경로 차단

`actions/order.ts`의 재고 검증이 "조회 후 비교 → 별도 문장으로 차감" 구조라 두 방식으로 뚫렸다.

**1) 한 주문 안의 중복 상품 줄**
- `OrderItem`에 `@@unique([orderId, productId])`가 없어 같은 상품이 여러 줄로 들어갈 수 있고, 검증이 줄 단위라 각 줄은 통과하지만 합계는 재고를 넘겼다 (`stock 5`에 `3+3` → `-1`)
- `lib/order.utils.ts` `mergeOrderItems` 신규 — productId 기준 수량 합산 + 오름차순 정렬(동시 트랜잭션의 행 잠금 순서를 고정해 데드락 방지)
- `lib/order.utils.ts` `hasValidQuantities` 신규 — 수량이 1 이상 정수인지 확인. 음수 수량은 `decrement`가 재고를 늘리고 주문 금액을 음수로 만든다
- `actions/order.ts` `createPendingOrder` — 입구에서 수량 검증 + 합산. 중복 줄 자체를 만들지 않는다
- `actions/order.ts` `confirmOrder` — 확정 시에도 합산 (기존 PENDING 주문에 중복 줄이 남아 있을 수 있음)

**2) 동시 요청 (race condition)**
- Prisma 트랜잭션의 격리수준은 PostgreSQL 기본값 READ COMMITTED다. 두 요청이 같은 `stock`을 읽고 각각 검증을 통과한 뒤 차감하면 재고가 음수가 된다. `findFirst({ status: 'PENDING' })`로 중복 확정을 막던 부분도 같은 이유로 뚫려 재고가 2배 차감됐다
- `actions/order.ts` `confirmOrder` — 검증과 쓰기를 조건부 UPDATE 한 문장으로 합침
  - 주문 확정 선점: `order.update({ where: { id } })` → `order.updateMany({ where: { id, userId, status: 'PENDING' } })`, `count === 0`이면 throw
  - 재고 차감: `product.update({ decrement })` → `product.updateMany({ where: { id, stock: { gte: qty } }, data: { decrement } })`, `count === 0`이면 `outOfStock`
  - UPDATE는 행 잠금이 풀린 뒤 최신 값으로 where를 재평가하므로 두 번째 요청이 0행으로 떨어진다. SELECT 검증에는 없는 성질이다
- `Promise.all` 병렬 차감 → 정렬된 순차 차감으로 변경 (상품별 잠금 순서가 엇갈리면 데드락)

**3) 장바구니 중복 행 (1번의 입력 오염 경로)**
- `Cart`에 unique 제약이 없고 `addToCart`가 `findFirst` → `create` 패턴이라, 담기 버튼 연타 시 같은 상품의 Cart 행이 2개 생겼다. 그 상태로 주문하면 서버 액션 직접 호출 없이도 1번이 재현된다
- `prisma/schema.prisma` — `Cart`에 `@@unique([userId, productId])` 추가
- `actions/cart.ts` `addToCart` — `upsert`로 교체

**4) DB 최후 방어선**
- `prisma/manual-sql/01_merge-duplicate-cart-rows.sql` 신규 — Cart 중복 행 병합 (unique 제약 적용 전 실행 필수)
- `prisma/manual-sql/02_product-stock-check.sql` 신규 — `CHECK (stock >= 0)`. CHECK 제약은 Prisma 스키마로 표현할 수 없어 수동 적용한다

### 에러 메시지 누출 차단
- `actions/order.ts` — `confirmOrder`의 catch가 `e.message`를 그대로 반환해, 의도한 문구(`outOfStock`·`orderNotFound`)뿐 아니라 예상 못 한 예외의 메시지(Prisma 오류의 테이블·컬럼명 등)까지 화면에 노출됐다. 내부 sentinel 타입 `OrderError`를 두고 의도한 문구만 통과시키도록 변경. 그 밖의 예외는 `orderConfirmFailed`로 덮는다
- `actions/review.ts` — `uploadReviewImageAction`도 같은 패턴이었다. 이쪽은 통과시킬 의도된 문구가 없어(던지는 건 Supabase Storage의 원본 에러) catch를 통째로 `imageUploadFailed`로 덮는다

### 미사용 코드 제거
- `lib/order.utils.ts` — `validateStock`·`calculateOrderTotal`·`buildOrderItems` 및 전용 타입 6종 삭제. v1.2.0에 추가됐지만 어느 Server Action에서도 호출되지 않고 테스트에서만 쓰이던 코드다. 재고 검증은 이번 변경으로 DB 조건부 UPDATE가 담당하고, 금액 계산은 `createPendingOrder`가 인라인으로 수행한다

### 테스트
- `lib/order.utils.test.ts` — `mergeOrderItems` 4케이스, `hasValidQuantities` 4케이스로 교체 (미사용 함수 테스트 16케이스 제거, 총 19케이스)

### DB 적용 완료 (Supabase)
- `Cart_userId_productId_key` unique index 생성
- `Product_stock_non_negative` CHECK 제약 생성 — 음수 재고 UPDATE가 실제로 거부되는지 확인함

---

## v1.7.0 (2026-08-12)

### 다국어 지원 (한국어 / 일본어)

번역 범위는 **UI 문구만**이다. 상품명·설명·리뷰 본문은 DB 레코드라 스키마 변경이 필요해 제외했다.

**라우팅 · 미들웨어**
- `next-intl` 4 도입. `next.config.ts`에 플러그인 연결
- `i18n/routing.ts` — `locales ['ko','ja']`, `defaultLocale 'ko'`, `localePrefix 'as-needed'` (ko는 `/shop`, ja는 `/ja/shop`)
- `i18n/request.ts` — 요청별 로케일·메시지 결정
- `i18n/navigation.ts` — `Link`·`useRouter`·`usePathname`·`redirect` 로케일 인지 래퍼
- `app/` 전체를 `app/[locale]/` 아래로 이동. `app/api`·`app/globals.css`는 루트 유지
- `app/[locale]/layout.tsx` — `html lang`을 요청 로케일로, `NextIntlClientProvider` 등록, `generateMetadata`로 title·description 조회
- `proxy.ts` — matcher를 전체 경로로 확장하고 인증 리다이렉트를 보호 경로로 한정. 로케일 접두사를 벗겨낸 경로로 판정하며(`/ja/cart` 차단), 로그인 리다이렉트가 보던 언어를 유지(`/ja/auth/login`)
- 404 — `not-found.tsx`를 `(main)` 그룹으로 옮기고 `[...rest]` catch-all 추가. 루트 레이아웃이 `[locale]` 안에 있으면 매칭 실패 경로가 스타일 없는 기본 셸로 빠지는 문제 해결

**문구 추출**
- `messages/{ko,ja}.json` — ko·ja 각 383키. 레이아웃·메인·상품 리스트·상품 상세·리뷰·장바구니·주문·폼·모달·마이페이지·찜 목록
- `next/link` → next-intl `Link` (24개 파일), `useRouter`·`usePathname` (11개 파일)
- `redirect` 시그니처 변경 대응 (`redirect({ href, locale })`) — 서버 컴포넌트 3개 + `actions/auth.ts`
- shop 하위 13개 페이지 — 하드코딩 `metadata`를 `generateMetadata` + `shopMeta` 조회로 교체
- Server Action 에러 메시지 35종 — `getTranslations('errors')`. `ActionResult` 계약과 호출부는 무변경
- 날짜 표기 `toLocaleDateString('ko-KR')` 4곳 → 현재 로케일

**언어 설정 저장**
- `prisma/schema.prisma` — `enum Locale { ko ja }`, `User.lang Locale?` (nullable = 브라우저 언어 따름)
- `actions/user.ts` `updateUserLocale` — DB 저장 + 쿠키 동기화
- `actions/auth.ts` — `signIn`을 `redirect: false`로 바꾸고 로그인 성공 후 `User.lang`을 `NEXT_LOCALE` 쿠키로 옮긴 뒤 로케일 인지 리다이렉트. 조회는 인증 성공 이후에만 수행(실패 시에도 조회하면 쿠키 유무로 계정 존재 여부가 드러남)
- `lib/locale-cookie.ts` 신규
- `components/layout/LocaleSwitcher.tsx` 신규 — 경로·쿼리 유지한 채 로케일 교체. 헤더·모바일 드로어·마이페이지에서 공용
- `components/mypage/LanguageSection.tsx` 신규 — 마이페이지 언어 설정 카드

### 카테고리 상수 중복 통합
- 카테고리 라벨이 `lib/constants.ts`·`CategorySidebar`·`CategoryPills`·`FilterDrawer` 네 곳에 중복돼 있던 것을 `lib/constants.ts` 한 곳으로 통합
- `NavSubItem`·`NavCategory`의 `label`/`heading`을 `key`로 교체. `key` 하나가 메시지 키·필터 값·React key를 겸한다
- `CATEGORY_PILLS` 신규 (모바일 칩은 전체 목록이 아닌 큐레이션 부분집합이라 별도 유지)
- `FilterDrawer`의 고양이 유효 유형도 하드코딩 대신 `NAV_CATEGORIES`에서 도출
- `types/index.ts`의 `PRODUCT_CATEGORY_LABELS`·`ANIMAL_CATEGORY_LABELS` 제거 (`nav.<key>`로 일원화)

### 기존 불일치 정리 (한국어 화면 변경 포함)
- Footer 전체가 영어였던 것을 한국어로 번역 (드로어 헤더 `Menu` → `메뉴` 포함)
- `CategoryPills`의 "건강" → "영양제" (같은 `/shop/supplements`인데 사이드바와 라벨이 달랐음)
- `ProductCardBase` 퀵버튼 `Add to Cart` → `장바구니 담기`
- 상품 상세 데스크톱 탭 5종이 영어였던 것을 번역
- 가격 표기 통일 — 상세 페이지만 `₩28,000` 형식이었던 것을 공통 `product.currency`로
- 배송비 문구를 `SHIPPING_FEE`·`FREE_SHIPPING_THRESHOLD` 상수에서 생성 (하드코딩 `₩3,000` 제거)

### 문서
- `README.ja.md` 신규 — README 일본어판. 두 README 상단에 언어 전환 링크
- `README.md`·`ARCHITECTURE.md` — Next.js 버전 표기 15 → 16 정정 (`package.json`은 `16.2.6`)
- `ARCHITECTURE.md` — 디렉토리 구조·URL 매핑·다국어 라우팅·미들웨어 체이닝·404 처리 반영

### 빌드 환경
- `prisma.config.ts` — `.env.local`을 명시적으로 로드. Prisma CLI는 `.env`만 자동 로드해서 README에 적힌 `pnpm prisma db push`가 `datasource.url` 누락으로 실패했다
- `pnpm-workspace.yaml` — next-intl이 끌어온 `@swc/core`·`@parcel/watcher`의 빌드 스크립트를 `false`로 설정. 승인 대기 상태로 두면 `pnpm install`이 exit 1을 내면서 `pnpm build`가 중단된다

---

## v1.6.4 (2026-07-18)

### 메인페이지 신상품 미노출 수정
- `actions/product.ts` `getNewArrivals()` — 30일 이내 신상품이 0건일 때(시딩 시각에 종속되어 발생) 최신 등록순으로 폴백하는 로직 추가. 시딩 시점이 오래 경과해도 메인 "신상품" 섹션이 비지 않도록 함. 30일 이내 신상품이 있으면 기존대로 그쪽을 우선 노출. 재시딩 불필요(Cart·Wishlist 등 기존 데이터 보존)

## v1.6.3 (2026-07-10)

### AGENTS.md 정합성 정리 + 히어로 배너 이미지 로컬화
- `AGENTS.md` — 4절 「현재 프로젝트 범위 (v0.1 — 메인페이지 껍데기)」 삭제. 변화하는 상태 정보는 `CHANGELOG.md`가 담당하므로 규약 문서에서 제거. 같은 위치의 「테스트 전략」을 `## 4. 테스트 전략`으로 승격(내용 유지)
- `AGENTS.md` 1-2절 — 이미지 규칙을 "컴포넌트 코드에서 외부 이미지 URL(unsplash.com, lh3.googleusercontent.com 등) 직접 참조 금지 → `public/images/` 로컬 경로 참조"로 교체, 근거(외부 서비스 가용성 의존 회피) 한 줄 명시
- `components/sections/HeroBanner.tsx` — 히어로 배너 이미지 Unsplash 외부 URL → `/images/hero-banner.jpg` 로컬 참조 (데스크톱·모바일 2곳)
- `public/images/hero-banner.jpg` 신규 — 히어로 배너 이미지 로컬 저장
- `README.md` — 이미지 출처(Unsplash) 표기 추가
- 범위 한정: `prisma/seed.ts`의 상품 이미지 URL과 `next.config.ts`의 unsplash `remotePatterns`는 재시딩(DB 갱신)이 필요하여 이번 작업 범위에서 제외(DB에 저장된 URL이 남아 있어 제거 시 배포 데모 파손)

## v1.6.2 (2026-06-21)

### Impeccable 디자인 감사 — 접근성·브랜드 일관성·미구현 UI 수정 (13/20 → 15/20)
- `PRODUCT.md` 신규 — impeccable 스킬 컨텍스트 파일 (register, 사용자, 브랜드 성격, anti-reference, 접근성 정의)
- `lib/badge.ts` — BEST 배지 `bg-[#4268A8] text-white` → `bg-inverse-surface text-inverse-on-surface` (오프-브랜드 하드코딩 파란색 → 디자인 토큰으로 교체)
- `components/cart/FilledCart.tsx` — `font-headline-sm` → `text-headline-sm` (존재하지 않는 Tailwind 클래스 수정)
- `components/ui/AddToCartButton.tsx` — `<div role="button">` → `<button type="button">` (키보드 접근성 확보), "Add to Cart" → "장바구니 담기" (언어 혼용 제거)
- `components/product/AddToCartSection.tsx` — "ADD TO CART" → "장바구니 담기", "BUY NOW" → "바로 구매" (한국어 UI 일관성)
- `components/sections/CategoryPills.tsx` — 정적 버튼 → `<Link>` + `usePathname()` 활성 하이라이트 (실제 동작하는 카테고리 탐색)
- `components/ui/FilterDrawer.tsx` 신규 — 모바일·태블릿 바텀시트 필터 드로어 (동물별·유형별 단일 선택, 고양이 URL fallback 처리, 현재 경로 기준 초기 선택 복원)
- `components/ui/ShopListContent.tsx` — FilterDrawer 연결, `md:hidden` → `lg:hidden` (태블릿 768~1023px 필터 버튼 노출)
- `components/layout/MegaMenuTrigger.tsx` 신규 — 키보드 접근 가능 메가메뉴 클라이언트 컴포넌트 (`aria-expanded`, `aria-haspopup="menu"`, Escape 닫기, onBlur 포커스 아웃 감지)
- `components/layout/Header.tsx` — 메가메뉴 인터랙션을 MegaMenuTrigger(클라이언트)로 분리, Header는 서버 컴포넌트 유지
- `components/ui/ConfirmModal.tsx` — 포커스 트랩 추가 (모달 열릴 때 취소 버튼 자동 포커스, Tab 순환 트랩, Escape 닫기)

---

## v1.6.1 (2026-06-16)

### Lighthouse 성능 최적화 (Performance 72→92, Best Practices 77→100)
- `app/layout.tsx` — Material Symbols `display=swap` → `display=block` 변경, Plus Jakarta Sans `display: 'swap'` 추가
- `app/globals.css` — `.material-symbols-outlined`에 `width: 1em; height: 1em; overflow: hidden` 추가 — 아이콘 박스 고정으로 CLS 0.194 제거
- `lib/badge.ts` — NEW 배지 WCAG AA 통과 (`text-white` 2.74:1 → `text-on-primary-container` 4.54:1), BEST 배지 대비 개선 (`#4E7CAE` 4.36:1 → `#4268A8` 5.53:1)
- `components/sections/NewArrivals.tsx` — "전체 보기" 링크·View More 카드에 `aria-label="신상품 전체 보기"` 추가
- `components/layout/MobileHeaderClient.tsx` — `aria-label` 한국어 통일 (`Open menu`→`메뉴 열기`, `Wishlist`→`찜 목록`)
- `components/layout/MobileDrawer.tsx` — `aria-label` 한국어 통일 (`Navigation menu`→`내비게이션 메뉴`, `Close menu`→`메뉴 닫기`)
- `next.config.ts` — 보안 헤더 추가 (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`)

---

## v1.6.0 (2026-06-16)

### 비로그인 처리 / 상품 정렬 / 리뷰·마이페이지 UX 개선
- `components/wishlist/WishlistProvider.tsx` — `isLoggedIn` 컨텍스트 추가, 비로그인 시 Optimistic update 없이 즉시 `/auth/login` 이동
- `components/ui/AddToCartButton.tsx`, `components/product/AddToCartSection.tsx` — 비로그인 처리 통일
- `actions/product.ts` — `getProducts`에 `sort` 파라미터 추가 (`recommended` / `newest` / `price_asc` / `price_desc`), 가격 정렬은 `$queryRaw COALESCE` 활용. `getMdPickProducts` limit 파라미터 추가
- `components/ui/SortBar.tsx` 신규 — 정렬 선택 컴포넌트
- `components/ui/ShopListContent.tsx` — SortBar 연동, 정렬 상태 반영
- `app/(main)/shop/*` 13개 페이지 — `searchParams` 연동 (`sort` 파라미터 전달)
- `components/sections/MdRecommendation.tsx` — 화살표 + 드래그 캐러셀 구현 (`'use client'` 전환)
- `app/(main)/wishlist/WishlistClient.tsx` — 장바구니 담기 완료 항목 체크박스 `disabled` 처리
- `actions/review.ts` — 리뷰 작성 조건 `PAID` 이상 → `DELIVERED`만 허용
- `components/review/ReviewWriteModal.tsx` — 이미지 업로드 중 스피너 표시, X 버튼 크기 축소
- `components/Providers.tsx` 신규 — `SessionProvider` 래퍼
- `components/mypage/NameChangeForm.tsx` — `useSession().update()`로 헤더 이름 즉시 갱신, `auth.ts` JWT update 트리거 처리
- `components/mypage/OrderHistory.tsx` — 최초 3건 표시 후 더보기 버튼으로 3건씩 추가 노출
- `prisma/seed.ts` — 시딩 데이터 확장

---

## v1.5.0 (2026-06-15)

### 상품 리뷰 기능
- `prisma/schema.prisma` — `Review` 모델 추가 (`@@unique([userId, orderId, productId])`), `User`·`Product`·`Order`에 `reviews Review[]` relation 추가
- `lib/image.ts` 신규 — `convertToWebP(file)` (canvas, 브라우저 전용), `uploadReviewImage(blob, userId)` (Supabase Storage `review-images` 버킷), `deleteReviewImage(url)` (Storage 삭제)
- `actions/review.ts` 신규 — `getReviews`, `createReview`, `deleteReview`, `getMyReviewableProducts`, `getMyReviewedKeys`, `uploadReviewImageAction`, `deleteReviewImageAction`
- `types/index.ts` — `ReviewForDisplay`, `ReviewedKey` 타입 추가
- `components/review/StarRating.tsx` 신규 — 별점 선택/표시 (readonly/interactive, sm/md/lg 크기)
- `components/review/ImageLightbox.tsx` 신규 — 이미지 확대 뷰어 (Escape 닫기)
- `components/review/ReviewCard.tsx` 신규 — 단일 리뷰 카드 (이미지 클릭 확대, 본인 리뷰 삭제)
- `components/review/ReviewWriteModal.tsx` 신규 — 리뷰 작성 모달 (파일 선택 즉시 WebP 변환·업로드, 닫을 때 미제출 이미지 자동 삭제)
- `components/product/ProductTabs.tsx` — Reviews 탭 실제 리뷰 표시 (평균 별점·리뷰 수, 본인 리뷰 삭제)
- `components/mypage/OrderHistory.tsx` — `'use client'` 전환, 주문 항목별 리뷰 작성/완료 버튼, `ReviewWriteModal` 연결
- `app/(main)/mypage/page.tsx` — `getMyReviewedKeys` 병렬 조회
- `app/(main)/mypage/MypageClient.tsx` — `initialReviewedKeys` prop 전달
- `package.json` — `@supabase/supabase-js` 추가

---

## v1.4.0 (2026-06-14)

### 장바구니 주문하기 버튼 연결
- `hooks/useCart.ts` — `handleOrder` 추가: 체크 없으면 Toast, `createPendingOrder` 호출, 성공 시 `/checkout?order_id=` 리다이렉트, 실패 시 Toast. `isOrdering` 상태 추가. 반환값에 `handleOrder`·`isOrdering` 포함.
- `components/cart/OrderSummary.tsx` — `onOrder`·`isOrdering` props 추가, 주문하기 버튼 연결 (처리 중 disabled + "처리 중..." 텍스트)
- `components/cart/FilledCart.tsx` — `handleOrder`·`isOrdering` 구조분해, 데스크톱 `OrderSummary` + 모바일 sticky 버튼 모두 연결

---

## v1.3.0 (2026-06-12)

### 주문 플로우 PENDING/PAID 방식으로 재설계
- `prisma/schema.prisma` — `OrderStatus` enum에 `PENDING` 추가, `Order.status` 기본값 `PENDING`으로 변경, `recipientName`·`phone`·`zipCode`·`address` nullable 처리
- `actions/order.ts` — `createOrder` 제거, `createPendingOrder(items)` 신규 (배송지 없이 PENDING 주문 생성, 재고 차감 없음), `confirmOrder(orderId, shippingData, deliveryMemo?)` 신규 (트랜잭션: 재고 확인 → PAID 업데이트 + 배송지 저장 → 재고 차감 → 장바구니 비우기)
- `types/index.ts` — `OrderStatus`에 `'PENDING'` 추가

### 테스트 환경 구축 및 유닛 테스트
- `vitest.config.ts` 신규 — Vitest 설정 (`@/*` 경로 별칭은 프로젝트 루트 기준)
- `package.json` — `test`, `test:ui` 스크립트 및 vitest 의존성 추가
- `lib/order.utils.ts` 신규 — `validateStock`, `calculateOrderTotal`, `buildOrderItems` 순수 함수
- `lib/order.utils.test.ts` 신규 — 8개 유닛 테스트 (재고 확인 3, 총액 계산 3, 주문 항목 빌드 2)

---

## v1.2.0 (2026-06-12)

### 주문 스키마 및 Server Actions
- `prisma/schema.prisma` — `OrderStatus` enum, `Order`, `OrderItem` 모델 추가
- `actions/order.ts` 신규 — `createOrder` (트랜잭션: 재고 확인 → 주문 생성 → OrderItem 스냅샷 → 재고 차감 → 장바구니 비우기), `getOrders`, `getOrderById`
- `lib/order.utils.ts` 신규 — `validateStock`, `calculateOrderTotal`, `buildOrderItems` 순수 함수
- `types/index.ts` — `OrderStatus`, `OrderItem`, `Order` 타입 추가

### 테스트
- `vitest.config.ts` 신규 — Vitest 설정 (`@/*` 경로 별칭)
- `lib/badge.test.ts`, `lib/price.test.ts`, `lib/format.test.ts`, `lib/order.utils.test.ts` 신규 — 비즈니스 로직 유닛 테스트 19케이스
- `package.json` — `test`, `test:ui` 스크립트 및 vitest 의존성 추가

---

## v1.1.0 (2026-06-11)

### 찜하기 (Wishlist)
- `prisma/schema.prisma` — `Wishlist` 모델 추가 (`@@unique([userId, productId])`)
- `actions/wishlist.ts` 신규 — `toggleWishlist`, `getWishlist`, `getWishlistCount`, `getWishlistedProductIds`
- `components/wishlist/WishlistProvider.tsx` 신규 — 찜 ID `Set<string>` Context, Optimistic 토글 (실패 시 롤백)
- `components/ui/WishlistButton.tsx` 신규 — `useWishlist()` 구독 하트, 채움/비움 + 색상 분기
- `app/(main)/wishlist/page.tsx` 신규 — 찜 목록 서버 컴포넌트 (빈 상태, 개수 표시)
- `app/(main)/wishlist/WishlistClient.tsx` 신규 — 선택 체크박스 + 단건/일괄 장바구니 담기, 품절 상품 disabled
- `proxy.ts` — `/wishlist` 보호 라우트 추가
- Header / MobileHeader — 찜 배지 (`getWishlistCount()`), `/wishlist` 링크

### 배지 시스템 통일
- `prisma/schema.prisma` — `badges String[]` 제거, `isBest Boolean @default(false)` 추가
- `lib/badge.ts` 신규 — `getCardBadge()` 단일 함수 (SOLD OUT > BEST > NEW 우선순위)
- `BADGE_STYLES` 상수 통합: `BEST: 'bg-[#4E7CAE] text-white'`, `NEW: 'bg-primary-container text-on-primary'`, `SOLD_OUT: 'bg-inverse-surface text-inverse-on-surface'`
- ProductCard, ProductCardBase, ProductImages, ProductInfo, CartClient — `badges` 배열 → `getCardBadge()` 교체

### 컴포넌트 통합 및 리팩토링
- `components/ui/ProductCardBase.tsx` 신규 — ShopProductCard(ProductGrid) + WishlistClient 카드 공통 베이스
- `components/ui/QuantityControl.tsx` 신규 — 수량 +/- 공통 컴포넌트 (`compact` / 기본 variant)
- `types/index.ts` — `ActionResult<T = void>` 공통 타입 추가, 전 Server Action 반환 타입 통일
- 컴포넌트 파일 분리: `ProductImages`, `ProductInfo`, `ProductTabs`, `AddToCartSection`, `ProfileCard`, `NameChangeForm`, `PasswordModal`, `OrderHistory`
- `app/auth/register/page.tsx` — react-hook-form 적용, 필드별 유효성 검사, 비밀번호 보기/숨기기

### 할인 표시 시스템
- `lib/price.ts` 신규 — `getDiscountRate(price, discountPrice): number`
- 할인가 있을 때 표시: 할인가(primary, 굵게) + 정가 취소선 + N% 할인
  - 적용: ProductCard, ProductCardBase, ProductInfo, CartClient
- `AddToCartSection` — `totalPrice` 버그 수정 (`product.price` → `discountPrice ?? price`)

### 신상품·시딩 개선
- `actions/product.ts` `getNewArrivals()` — 신상품 기준: `badges has 'NEW'` OR `createdAt 30일 이내`
- `prisma/seed.ts` — `daysAgo(n)` 헬퍼, 신상품 5개(30일 이내) + 구상품 10개(35~100일 전) 날짜 분산
- 힐스 사이언스 다이어트 어덜트 1.5kg 신규 추가 (`stock: 0`, BEST 배지) — 품절 UI 검증용

### 캐러셀 인터랙션
- `components/sections/NewArrivals.tsx` — 서버 컴포넌트 → `'use client'` 전환
  - 화살표 버튼: `scrollBy({ behavior: 'smooth' })`, 맨 처음/끝에서 숨김 (`opacity-0 pointer-events-none`)
  - 드래그 스크롤: `useRef` 기반, `requestAnimationFrame` 최적화 (프레임당 1회 `scrollLeft` 갱신)
  - 드래그 중 snap 비활성화: `el.style.scrollSnapType = 'none'` → mouseup 시 `''` 복원
  - 드래그 후 링크 클릭 방지: `hasDragged` + `onClickCapture`

### 기타 UX 수정
- HeroBanner — 쇼핑하기 `<button>` → `<Link href="/shop">`
- WishlistClient — 단일 담기 성공 시 체크박스 자동 체크
- OrderHistory — `animate-ping` 깜빡이는 점 UI 제거
- Footer — `mt-16 md:mt-24` 전 페이지 일괄 적용

---

## v1.0.0 (2026-06-05)

### 기본 UI 구현
- 메인페이지: HeroBanner, CategoryPills, NewArrivals 캐러셀, MdRecommendation
- 상품 리스트: 13개 라우트 (`/shop`, `/shop/dog`, `/shop/cat`, `/shop/{유형}`, `/shop/dog/{유형}`, `/shop/cat/{유형}`)
- 상품 상세 페이지 (`/shop/product/[id]`)
- 반응형: 데스크톱 / 모바일, Header / MobileHeader 분리
- 공통: Footer, 404, ComingSoon
- `components/layout/MobileDrawer.tsx` — 모바일 사이드 드로어 (session prop 기반 로그인/비로그인 분기)
- `components/ui/CategorySidebar.tsx` — `usePathname` 기반 활성 상태, 동물별 + 유형별 2섹션
- `components/ui/ShopListContent.tsx` — 전 리스트 페이지 공유 레이아웃

### DB 연동
- Supabase (PostgreSQL) + Prisma 7 (`prisma.config.ts` URL 관리)
- `prisma/schema.prisma` — Product, User, Cart, Wishlist 테이블
- `prisma/seed.ts` — 상품 15개 시딩 (Unsplash 이미지, 카테고리·배지·가격 포함)
- `actions/product.ts` — `getProducts`, `getProductById`, `getNewArrivals`, `getMdPickProducts`
- 상품 리스트·상세·메인 — 더미 데이터 전면 제거, DB 연동

### 인증
- NextAuth.js v5 (Credentials Provider, JWT 전략)
- `auth.ts` — Prisma User + bcryptjs 비밀번호 검증
- `actions/auth.ts` — `loginUser`, `registerUser`, `logoutUser`
- `/auth/login`, `/auth/register` 페이지
- `proxy.ts` 미들웨어 — `/cart`, `/wishlist` 비로그인 접근 차단
- `components/ui/SignOutButton.tsx` — 로그아웃 폼 컴포넌트

### 장바구니
- `actions/cart.ts` — `getCart`, `getCartCount`, `addToCart`, `removeFromCart`, `removeSelectedFromCart`, `updateCartQuantity`
- `app/(main)/cart/CartClient.tsx` — 체크박스 선택, 수량 조절(`useOptimistic`), 삭제(ConfirmModal), 결제 요약
- `components/ui/AddToCartButton.tsx` — 상품 카드용 버튼 (비로그인 → `/auth/login`, 성공 → Toast)
- Header 장바구니 배지 — `getCartCount()`, `/cart` 링크, 0 숨김·9+ 표시
- `components/ui/Toast.tsx` — `ToastProvider` + `useToast`, `app/layout.tsx` 전역 등록
- `components/ui/ConfirmModal.tsx` — 삭제 확인 모달

### 마이페이지
- `app/(main)/mypage/page.tsx` — 세션 확인 후 비로그인 redirect
- 회원 정보 수정: 이름 변경, 비밀번호 변경 (`actions/user.ts`)
- 주문 내역 플레이스홀더

### 상품 품절·비활성 처리
- `Product.isActive Boolean`, `Product.stock Int` 필드
- 품절(`stock=0`): 배지 표시 + `opacity-60` dimming + 장바구니 버튼 disabled
- 비활성(`isActive=false`): 리스트에서 제외, 장바구니에서 "판매 종료" 표시

---

## 형식

```
## vX.Y.Z (YYYY-MM-DD)

### 카테고리
- 항목
```
