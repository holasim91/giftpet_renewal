export const SHIPPING_FEE = 3000;
export const FREE_SHIPPING_THRESHOLD = 100000;

// labelKey는 messages/{locale}.json의 nav.* 키. 표시 문구는 컴포넌트에서 t()로 조회한다.
export interface NavSubItem {
  icon: string;
  labelKey: string;
  href: string;
}

export interface NavCategory {
  key: 'dog' | 'cat';
  labelKey: string;
  href: string;
  items: NavSubItem[];
}

// 동물별 카테고리. 데스크톱 메가메뉴 + 모바일 드로어 아코디언이 공유한다.
export const NAV_CATEGORIES: NavCategory[] = [
  {
    key: 'dog',
    labelKey: 'dog',
    href: '/shop/dog',
    items: [
      { icon: 'set_meal',     labelKey: 'food',        href: '/shop/dog/food' },
      { icon: 'pet_supplies', labelKey: 'treats',      href: '/shop/dog/treats' },
      { icon: 'home',         labelKey: 'supplies',    href: '/shop/dog/supplies' },
      { icon: 'healing',      labelKey: 'supplements', href: '/shop/dog/supplements' },
    ],
  },
  {
    key: 'cat',
    labelKey: 'cat',
    href: '/shop/cat',
    items: [
      { icon: 'cruelty_free', labelKey: 'treats',   href: '/shop/cat/treats' },
      { icon: 'toys',         labelKey: 'supplies', href: '/shop/cat/supplies' },
    ],
  },
];

// 상품 유형 카테고리(동물 무관). GNB + 드로어 하단 카테고리 링크가 공유한다.
export const PRODUCT_CATEGORIES: { labelKey: string; href: string }[] = [
  { labelKey: 'food',        href: '/shop/food' },
  { labelKey: 'treats',      href: '/shop/treats' },
  { labelKey: 'supplies',    href: '/shop/supplies' },
  { labelKey: 'supplements', href: '/shop/supplements' },
];
