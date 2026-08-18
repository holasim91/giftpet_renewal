# ARCHITECTURE.md — GIFT PET 프로젝트 구조

---

## 기술 스택

| 항목 | 선택 | 이유 |
|---|---|---|
| 프레임워크 | Next.js 16 (App Router) | create-next-app 기본값 |
| 언어 | TypeScript (strict) | create-next-app 기본값 |
| 스타일링 | Tailwind CSS v4 | create-next-app 기본값 |
| 폰트 | next/font (Google Fonts) | 자동 최적화, CLS 방지 |
| 아이콘 | Material Symbols Outlined | 디자인 원본과 동일 |
| 이미지 | next/image | 자동 최적화, lazy loading |
| 린터 | ESLint (Next.js 기본 설정) | create-next-app 기본값 |
| DB | Supabase (PostgreSQL) | 무료 티어, 관리 콘솔 편의성 |
| ORM | Prisma | 타입 안전성, 스키마 관리 |
| 인증 | NextAuth.js | Next.js 통합 용이 |
| 다국어 | next-intl | App Router·미들웨어 통합, 서버/클라이언트 동일 API |
| 배포 | Vercel | Next.js 최적화 배포 환경 |

---

## 디렉토리 구조

루트 레벨 구조다. `src/` 디렉토리는 사용하지 않으며, 경로 별칭 `@/*`는 프로젝트 루트를 가리킨다.

```
gift-pet/
├── public/
│   └── images/                      # 로컬 이미지 (히어로 배너 등)
│
├── app/                             # Next.js App Router (루트 레벨)
│   ├── globals.css                  # Tailwind 디렉티브, 전역 스타일
│   │
│   ├── [locale]/                    # 로케일 세그먼트. ko는 접두사 없음, ja는 /ja
│   │   ├── layout.tsx               # 루트 레이아웃 (html lang, 폰트, NextIntlClientProvider)
│   │   │
│   │   ├── (main)/                  # Route Group — Header/MobileHeader/Footer 공통 레이아웃
│   │   │   ├── layout.tsx           # Header + MobileHeader + {children} + Footer
│   │   │   ├── page.tsx             # /        — 메인페이지 (섹션 조합)
│   │   │   ├── not-found.tsx        # 404 (레이아웃 안에서 렌더되도록 (main)에 위치)
│   │   │   ├── [...rest]/page.tsx   # 매칭 실패 경로 → notFound() (아래 "404 처리" 참고)
│   │   │   ├── cart/                # /cart     — 장바구니 (page.tsx + CartClient.tsx)
│   │   │   ├── checkout/            # /checkout — 주문/결제
│   │   │   ├── order/complete/      # /order/complete — 주문 완료
│   │   │   ├── mypage/              # /mypage   — 마이페이지
│   │   │   ├── wishlist/            # /wishlist — 찜 목록
│   │   │   └── shop/
│   │   │       ├── page.tsx         # /shop     — 전체 상품
│   │   │       ├── product/[id]/    # /shop/product/[id] — 상품 상세
│   │   │       ├── food|treats|supplies|supplements/
│   │   │       ├── dog/             # /shop/dog + food|treats|supplies|supplements
│   │   │       └── cat/             # /shop/cat + treats|supplies
│   │   │
│   │   └── (auth)/                  # Route Group — 공통 네비 없음 (전체화면 폼)
│   │       ├── layout.tsx           # {children}만 렌더
│   │       └── auth/
│   │           ├── login/page.tsx   # /auth/login
│   │           └── register/page.tsx
│   │
│   └── api/                         # [locale] 밖 — 미들웨어 matcher에서도 제외
│       └── auth/[...nextauth]/route.ts
│
├── i18n/                            # next-intl 설정
│   ├── routing.ts                   # locales ['ko','ja'], defaultLocale 'ko', localePrefix 'as-needed'
│   ├── request.ts                   # 요청별 로케일·메시지 결정 (next.config.ts 플러그인이 호출)
│   └── navigation.ts                # Link·useRouter·usePathname·redirect 로케일 인지 래퍼
│
├── messages/                        # UI 문구 (상품 데이터는 포함하지 않음)
│   ├── ko.json
│   └── ja.json
│
├── lib/
│   ├── prisma.ts                    # Prisma 클라이언트 싱글톤
│   ├── supabase.ts                  # Supabase 클라이언트 (브라우저 + admin)
│   ├── supabase/                    # Supabase SSR 클라이언트 (client.ts / server.ts)
│   ├── constants.ts                 # 카테고리 상수 (NAV_CATEGORIES, PRODUCT_CATEGORIES, CATEGORY_PILLS)
│   ├── locale-cookie.ts             # NEXT_LOCALE 쿠키 기록
│   ├── badge.ts · price.ts · format.ts · image.ts · order.utils.ts
│   └── *.test.ts                    # Vitest 유닛 테스트
│
├── actions/
│   ├── product.ts                   # 상품 조회
│   ├── cart.ts                      # 장바구니 CRUD
│   ├── auth.ts                      # 로그인·로그아웃·회원가입 (+ 로그인 시 언어 쿠키 동기화)
│   ├── user.ts                      # 이름·비밀번호·언어 설정 변경
│   ├── order.ts · shipping.ts · review.ts · wishlist.ts
│   └── (에러 메시지는 getTranslations('errors')로 로케일 적용)
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx               # 데스크톱 헤더 (로고, GNB, 메가메뉴)
│   │   ├── MegaMenuTrigger.tsx      # 메가메뉴 인터랙션 ('use client')
│   │   ├── MobileHeader.tsx         # 모바일 헤더 async 래퍼
│   │   ├── MobileHeaderClient.tsx   # 모바일 헤더 인터랙션 ('use client')
│   │   ├── MobileDrawer.tsx         # 모바일 사이드 드로어 메뉴
│   │   ├── LocaleSwitcher.tsx       # 언어 전환 (헤더·드로어·마이페이지 공용)
│   │   └── Footer.tsx               # 푸터 (뉴스레터, 링크, 소셜)
│   │
│   ├── sections/                    # 메인페이지 섹션
│   │   ├── HeroBanner.tsx · CategoryPills.tsx
│   │   └── NewArrivals.tsx · MdRecommendation.tsx
│   │
│   ├── product/                     # 상품 상세 전용
│   │   ├── ProductImages.tsx · ProductInfo.tsx · ProductTabs.tsx
│   │   └── AddToCartSection.tsx     # 수량·장바구니·구매 (데스크톱 박스 + 모바일 sticky 바)
│   │
│   ├── cart/                        # EmptyCart · FilledCart · OrderSummary · SuggestionsSection
│   │
│   ├── review/                      # StarRating · ReviewCard · ReviewWriteModal
│   │                                # ReviewViewModal · ImageLightbox
│   │
│   ├── mypage/                      # 마이페이지 전용
│   │   ├── ProfileCard.tsx · NameChangeForm.tsx · PasswordModal.tsx
│   │   ├── ShippingSection.tsx · ShippingModal.tsx · OrderHistory.tsx
│   │   └── LanguageSection.tsx      # 언어 설정 카드 (LocaleSwitcher 재사용)
│   │
│   ├── wishlist/                    # 찜 상태 전역 관리
│   │   └── WishlistProvider.tsx     # 찜 ID Set Context + 토글(Optimistic)
│   │
│   └── ui/                          # 재사용 단위 컴포넌트
│       ├── ProductCard.tsx · ProductCardBase.tsx · ProductGrid.tsx · CircularItem.tsx
│       ├── CategorySidebar.tsx · ShopListContent.tsx · SortBar.tsx · FilterDrawer.tsx
│       ├── QuantityControl.tsx · AddToCartButton.tsx · WishlistButton.tsx
│       ├── SignOutButton.tsx · ConfirmModal.tsx · AlertModal.tsx
│       └── Toast.tsx · ComingSoon.tsx
│
├── hooks/
│   └── useCart.ts                   # 장바구니 상태·계산·핸들러
│
├── types/
│   └── index.ts                     # 공통 타입 (Product, ActionResult 등)
│
├── prisma/
│   ├── schema.prisma                # DB 스키마 정의
│   ├── manual-sql/                  # Prisma 스키마로 표현 못 하는 제약 (CHECK 등). db push 전후로 수동 실행
│   └── seed.ts                      # 더미 상품 시딩 스크립트
│
├── references/                      # 디자인 원본 HTML (web/ · mobile/)
│
├── auth.ts                          # NextAuth v5 설정 (Credentials, JWT)
├── proxy.ts                         # 미들웨어 — 로케일 처리 + 보호 라우트 차단
├── next.config.ts                   # next-intl 플러그인, 이미지·보안 헤더
├── prisma.config.ts                 # Prisma 7 설정 (DB URL, .env.local 로드)
├── tailwind.config.ts               # 커스텀 토큰 (DESIGN_SYSTEM.md 기반)
├── AGENTS.md
├── ARCHITECTURE.md
├── DESIGN_SYSTEM.md
├── CHANGELOG.md
├── README.md
└── README.ja.md
```

---

## 컴포넌트 책임 분리

### Route Group 레이아웃
- `app/[locale]/(main)/layout.tsx`: `Header` + `MobileHeader` + `{children}` + `Footer`를 공통 배치. 홈·shop(리스트/상세)·cart·mypage가 이 그룹에 속한다. 각 page는 콘텐츠만 반환하고 공통 네비를 직접 import하지 않는다.
- `app/[locale]/(auth)/layout.tsx`: `{children}`만 렌더. login·register는 전체화면 중앙 정렬 폼이라 공통 네비를 두지 않는다.
- Route Group(`(main)`/`(auth)`)은 URL 경로에 영향을 주지 않는다 (`/auth/login`은 그대로 유지). 반면 `[locale]`은 경로에 반영되지만 기본 로케일(ko)에서는 접두사가 생략된다. 모바일 하단 네비게이션(BottomNav)은 폐기했고, 모바일 네비는 `MobileDrawer`(햄버거 메뉴)로 단일화했다.

### layout/ — 페이지 공통 요소
- `Header.tsx`: async 서버 컴포넌트. 데스크톱(md 이상)에서 표시. sticky 포지션. 메가메뉴 포함. `auth()`로 세션 확인 후 로그인 상태 표시. `getCartCount()`·`getWishlistCount()`로 장바구니(`/cart`)·찜(`/wishlist`) 아이콘 배지 표시 (0이면 숨김, 9 초과 시 `9+`).
- `MobileHeader.tsx`: async 서버 래퍼. 모바일(md 미만)에서 표시. `Promise.all([auth(), getCartCount(), getWishlistCount()])` 호출 후 session·cartCount·wishlistCount를 `MobileHeaderClient`에 전달.
- `MobileHeaderClient.tsx`: `'use client'`. MobileHeader의 인터랙션 로직 분리 컴포넌트 (햄버거 버튼, Drawer 열기). session·cartCount·wishlistCount prop 수신. 장바구니·찜 아이콘 배지 (데스크톱 Header와 동일 규칙).
- `MobileDrawer.tsx`: `'use client'`. 열림/닫힘 상태 관리. overlay 포함. session prop으로 로그인/비로그인 하단 영역 분기.
- `Footer.tsx`: async 서버 컴포넌트. 데스크톱 3컬럼 / 모바일 단일 컬럼. 뉴스레터 input 포함.
- `LocaleSwitcher.tsx`: `'use client'`. 현재 경로·쿼리를 유지한 채 로케일만 교체(`router.replace`). `isLoggedIn`이면 `updateUserLocale`로 `User.lang`에도 저장. 언어명은 각 언어 표기(한국어/日本語)를 그대로 쓴다. `useSearchParams`를 쓰므로 호출부에서 `<Suspense>`로 감싼다.

### sections/ — 메인페이지 섹션
- 각 섹션은 독립적. page.tsx에서 순서대로 배치.
- `CategoryPills.tsx`: 모바일에서만 표시 (`md:hidden`).
- `NewArrivals.tsx`: 가로 스크롤 캐러셀. 마지막 카드는 View More 카드.
- `MdRecommendation.tsx`: 데스크톱은 가로 중앙 정렬. 모바일은 가로 스크롤.

### ui/ — 재사용 단위 컴포넌트
- `ProductCard.tsx`: 배지(NEW/BEST), 이미지, 상품명, 가격, Add to Cart 버튼.
- `CircularItem.tsx`: 원형 이미지 + 라벨. MD 추천 섹션에서 사용.
- `ProductGrid.tsx`: 상품 카드를 4열 그리드로 렌더링. 상품 리스트 페이지에서 사용.
- `CategorySidebar.tsx`: 카테고리 필터 사이드바. 상품 리스트 페이지 좌측 고정.
- `ShopListContent.tsx`: 상품 리스트 페이지 공유 레이아웃 (사이드바 + 정렬 + 그리드 + 페이지네이션). `titleKey`·`products` props만으로 구성 (`titleKey`는 `messages`의 `shopMeta.<key>` 조회용).
- `AddToCartButton.tsx`: `'use client'`. 상품 카드용 장바구니 추가 버튼. 비로그인 시 `/auth/login` 리다이렉트, 성공 시 Toast 표시.
- `WishlistButton.tsx`: `'use client'`. 찜 토글 하트. `useWishlist()` 구독 → 찜 상태에 따라 채움(`icon-fill`)/비움 + 색상 분기. 클릭 시 Optimistic 토글, 비로그인이면 롤백 후 `/auth/login`. `ProductCard`·`ProductGrid`·`AddToCartSection`에서 재사용.
- `SignOutButton.tsx`: `'use client'`. `logoutUser` Server Action을 폼 액션으로 호출하는 로그아웃 버튼.
- `ConfirmModal.tsx`: `'use client'`. 삭제 확인 모달 (overlay + 확인/취소 버튼). 데이터 삭제 전 반드시 사용.
- `Toast.tsx`: `'use client'`. `ToastProvider` + `useToast` hook. `app/[locale]/layout.tsx`에 전역 등록.
- `ComingSoon.tsx`: 미구현 페이지 임시 플레이스홀더. `pageLabel` prop으로 페이지 구분 표시.

### 찜 상태 전달 전략

상품마다 "현재 찜 여부"를 알려줄 때 상품 조회(`getProducts` 등)에 per-user 데이터를 섞지 않는다 (캐싱·재사용성 유지). 대신:

1. `(main)/layout.tsx`(서버)가 `getWishlistedProductIds()`로 유저가 찜한 상품 ID 전체를 **페이지당 1회** 조회.
2. 이 ID 배열을 `WishlistProvider`에 초기값으로 주입 → Context가 `Set<string>`으로 보유.
3. `WishlistButton`은 `useWishlist().isWishlisted(id)`로 상태를 읽고, `toggle(id)`로 Optimistic 변경(즉시 UI 반영 → 서버 `toggleWishlist` → 실패 시 롤백).

상품 N개여도 찜 조회는 1쿼리. prop drilling 없이 모든 카드가 동일 Context를 공유한다.

---

## 반응형 브레이크포인트

Tailwind 기본값 사용:
- 모바일: `< 768px` (기본)
- 데스크톱: `md:` (768px 이상)

Header는 두 컴포넌트로 분리 (`Header` / `MobileHeader`). 각 컴포넌트 내부에서 `hidden md:block` / `md:hidden`으로 처리한다.

---

## URL 구조 및 라우팅

### 카테고리 구조

```
전체
├── 사료 (food)
├── 간식 (treats)
├── 용품 (supplies)
└── 영양제 (supplements)

강아지 (dog)
├── 사료 (food)
├── 간식 (treats)
├── 용품 (supplies)
└── 영양제 (supplements)

고양이 (cat)
├── 간식 (treats)
└── 용품 (supplies)
```

### URL 매핑

아래 표는 **한국어(기본 로케일)** 기준이다. 일본어는 모든 경로 앞에 `/ja`가 붙는다
(`/shop/dog` ↔ `/ja/shop/dog`). `/ko/...`로 들어오면 접두사 없는 경로로 리다이렉트된다.

| URL | 설명 |
|---|---|
| `/shop` | 전체 상품 |
| `/shop/search?q=검색어` | 검색 결과 — **미구현** (v1 목표에 남아 있음) |
| `/shop/product/[id]` | 상품 상세 |
| `/shop/food` | 전체 사료 |
| `/shop/treats` | 전체 간식 |
| `/shop/supplies` | 전체 용품 |
| `/shop/supplements` | 전체 영양제 |
| `/shop/dog` | 강아지 전체 |
| `/shop/dog/food` | 강아지 사료 |
| `/shop/dog/treats` | 강아지 간식 |
| `/shop/dog/supplies` | 강아지 용품 |
| `/shop/dog/supplements` | 강아지 영양제 |
| `/shop/cat` | 고양이 전체 |
| `/shop/cat/treats` | 고양이 간식 |
| `/shop/cat/supplies` | 고양이 용품 |
| `/wishlist` | 찜 목록 (로그인 필요, `proxy.ts` 보호 라우트) |
| `/cart` · `/checkout` · `/order/complete` · `/mypage` | 로그인 필요 (`proxy.ts` 보호 라우트) |

### 라우팅 전략

`/shop/food`(전체 유형)와 `/shop/dog/food`(동물별 서브카테고리)는 UI가 동일하다.
각 경로는 명시적 폴더(`shop/food/page.tsx`, `shop/dog/food/page.tsx` 등)로 두고, 공통 `ShopListContent` 컴포넌트를 재사용한다. 차이는 page에서 `getProducts({ animalCategory?, productCategory? })`에 넘기는 필터와 `titleKey` prop뿐이다. (동적 `[category]/[subcategory]` 라우트는 사용하지 않는다.)

### 다국어 라우팅

`localePrefix: 'as-needed'` — 기본 로케일 ko는 접두사 없이, ja만 `/ja` 접두사를 쓴다.
디렉토리 구조는 두 방식이 동일하므로 `i18n/routing.ts` 한 줄로 `'always'`(=`/ko/shop`)로 바꿀 수 있다.

**로케일 결정 우선순위**

```
1. URL 접두사          /ja/shop
2. User.lang           로그인 시 쿠키로 옮겨진다 (아래 참고)
3. NEXT_LOCALE 쿠키    미들웨어가 기록
4. Accept-Language     첫 방문
5. 기본값 ko
```

미들웨어는 Edge에서 돌고 이 프로젝트의 Prisma(`@prisma/adapter-pg`)는 Edge에서 쿼리할 수 없다.
그래서 미들웨어가 DB를 직접 읽는 대신, **로그인 시점에 `actions/auth.ts`가 `User.lang`을
`NEXT_LOCALE` 쿠키로 옮긴다.** 미들웨어는 쿠키만 읽으면 되므로 로그인/비로그인이 단일 경로로 통합된다.

`User.lang`은 nullable이다. `null`은 "아직 고르지 않음"을 뜻하고 브라우저 언어를 따른다.
`@default(ko)`로 두면 일본어 사용자가 가입 즉시 한국어로 고정된다.

**미들웨어 체이닝 (`proxy.ts`)**

로케일 처리는 모든 경로에서 필요하므로 matcher를 전체로 넓혔다(`/api`·정적 파일 제외).
그 결과 인증 리다이렉트를 보호 경로로 한정하지 않으면 **사이트 전체가 로그인으로 잠긴다.**
보호 경로 판정은 로케일 접두사를 벗겨낸 경로 기준이며(`/ja/cart`도 차단),
로그인 리다이렉트는 보던 언어를 유지한다(`/ja/cart` → `/ja/auth/login`).

**404 처리**

루트 레이아웃이 `app/[locale]/layout.tsx`에 있으면, 매칭 실패 경로는 `[locale]` 밖의
기본 셸로 빠져 Tailwind·폰트 없이 렌더된다. 이를 피하려고 `not-found.tsx`를 `(main)` 그룹 안에 두고
`[...rest]/page.tsx` catch-all이 `notFound()`를 호출하도록 했다.
그 결과 404도 헤더·푸터를 갖춘 정상 레이아웃으로 렌더된다.

**문구 관리**

`messages/{ko,ja}.json`에 UI 문구만 담는다. 상품명·설명·리뷰 본문은 DB 레코드라 번역 대상이 아니다.
카테고리 라벨은 `lib/constants.ts`가 `key`(= `messages`의 `nav.<key>`)만 갖고,
표시 문구는 컴포넌트에서 `t()`로 조회한다. `key` 하나가 메시지 키·필터 값·React key를 겸한다.

Server Action이 반환하는 에러 메시지도 `getTranslations('errors')`로 로케일을 따른다.
Server Action POST도 미들웨어를 타므로 로케일 헤더가 전달된다.

---

## 타입 정의

```typescript
// types/index.ts

export type AnimalCategory = 'dog' | 'cat';
export type ProductCategory = 'food' | 'treats' | 'supplies' | 'supplements';

export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  badges: ('NEW' | 'BEST')[];
  animalCategory: AnimalCategory | null; // null이면 전체 카테고리
  productCategory: ProductCategory;
}

export interface CircularRecommendation {
  id: string;
  label: string;
  imageUrl: string;
  bgColor: string; // Tailwind 클래스
}

// 찜 목록 (상품 정보 포함). actions/wishlist.ts의 getWishlist() 반환 타입
export interface WishlistItemWithProduct {
  id: string;
  product: { id; name; price; discountPrice; imageUrl; badges; isActive; productCategory };
}
```

### DB 모델 (prisma/schema.prisma)

`User` ↔ `Product`를 잇는 관계 테이블 2종으로 장바구니·찜을 관리한다.

- `Cart` — `userId` + `productId` + `quantity`. 장바구니 항목. `@@unique([userId, productId])`로 한 상품 한 줄을 보장한다 (`addToCart`는 `upsert`).
- `Wishlist` — `userId` + `productId` + `createdAt`. `@@unique([userId, productId])`로 중복 찜 방지. `User`·`Product`와 relation.

그 외 `Order`·`OrderItem`·`ShippingAddress`·`Review`가 있다.

`User.lang` — `enum Locale { ko ja }`, nullable. 사용자가 고른 표시 언어.
`null`이면 아직 고르지 않은 것으로 보고 브라우저 언어를 따른다.

---

## v1 구현 범위

### 완료 (껍데기)
- 메인페이지
- 상품 리스트 페이지 (`/shop`, `/shop/dog` 등)
- 상품 상세 페이지 (`/shop/product/[id]`)
- 반응형 (데스크톱 / 모바일)
- Vercel 배포

### v1 목표 (백엔드 연동)
- [x] Supabase + Prisma 연결
- [x] 상품 데이터 DB 연동 (더미 데이터 → 실제 DB)
- [x] 회원가입 / 로그인 (NextAuth.js v5 beta, Credentials Provider)
- [x] 장바구니 (Server Actions — CRUD 완전 구현, 헤더 배지 실시간 반영)
- [x] 찜하기 (스키마·Server Actions·카드/상세 토글·헤더 배지·`/wishlist` 목록 페이지 완료)
- [x] 다국어 한국어/일본어 (라우팅·미들웨어·UI 문구 전량·Server Action 에러·`User.lang` 저장)
- [ ] 검색 (`/shop/search?q=`)
- [ ] 상품 데이터 다국어 (현재는 UI 문구만. 상품명·리뷰는 원어 유지)

### v2 이후
- 결제 (토스페이먼츠 또는 포트원)
- 주문 내역
- 마이페이지