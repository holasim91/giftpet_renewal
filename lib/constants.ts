export const SHIPPING_FEE = 3000;
export const FREE_SHIPPING_THRESHOLD = 100000;

export type AnimalKey = 'dog' | 'cat';
export type TypeKey = 'food' | 'treats' | 'supplies' | 'supplements';

// key 하나가 세 가지 역할을 겸한다: messages의 nav.<key> 조회 · 필터 값 · React key.
// 표시 문구는 상수에 두지 않고 컴포넌트에서 t()로 조회한다.
export interface NavSubItem {
  icon: string;
  key: TypeKey;
  href: string;
}

export interface NavCategory {
  key: AnimalKey;
  href: string;
  items: NavSubItem[];
}

// 동물별 카테고리.
// 데스크톱 메가메뉴 · 모바일 드로어 · 상품목록 사이드바 · 필터 드로어가 공유한다.
export const NAV_CATEGORIES: NavCategory[] = [
  {
    key: 'dog',
    href: '/shop/dog',
    items: [
      { icon: 'set_meal',     key: 'food',        href: '/shop/dog/food' },
      { icon: 'pet_supplies', key: 'treats',      href: '/shop/dog/treats' },
      { icon: 'home',         key: 'supplies',    href: '/shop/dog/supplies' },
      { icon: 'healing',      key: 'supplements', href: '/shop/dog/supplements' },
    ],
  },
  {
    key: 'cat',
    href: '/shop/cat',
    items: [
      { icon: 'cruelty_free', key: 'treats',   href: '/shop/cat/treats' },
      { icon: 'toys',         key: 'supplies', href: '/shop/cat/supplies' },
    ],
  },
];

// 상품 유형 카테고리(동물 무관). GNB · 드로어 · 사이드바 · 필터가 공유한다.
export const PRODUCT_CATEGORIES: { key: TypeKey; href: string }[] = [
  { key: 'food',        href: '/shop/food' },
  { key: 'treats',      href: '/shop/treats' },
  { key: 'supplies',    href: '/shop/supplies' },
  { key: 'supplements', href: '/shop/supplements' },
];

// 모바일 카테고리 칩. 전체 목록이 아니라 자주 쓰는 것만 고른 부분집합이라
// NAV_CATEGORIES에서 파생하지 않고 별도로 둔다.
export const CATEGORY_PILLS: { key: 'all' | AnimalKey | TypeKey; href: string }[] = [
  { key: 'all',         href: '/shop' },
  { key: 'dog',         href: '/shop/dog' },
  { key: 'cat',         href: '/shop/cat' },
  { key: 'supplies',    href: '/shop/supplies' },
  { key: 'supplements', href: '/shop/supplements' },
];
