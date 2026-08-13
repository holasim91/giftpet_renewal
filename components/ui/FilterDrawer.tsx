'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { usePathname, useRouter } from '@/i18n/navigation';
import { NAV_CATEGORIES, PRODUCT_CATEGORIES } from '@/lib/constants';
import type { AnimalKey, TypeKey } from '@/lib/constants';

type AnimalValue = AnimalKey | null;
type TypeValue = TypeKey | null;

const ANIMAL_KEYS = NAV_CATEGORIES.map((c) => c.key);
const TYPE_KEYS = PRODUCT_CATEGORIES.map((c) => c.key);

// 고양이 전용 서브카테고리: 간식·용품만 존재 (/shop/cat/food 같은 URL 없음)
const CAT_VALID_TYPES = new Set<string>(
  NAV_CATEGORIES.find((c) => c.key === 'cat')?.items.map((i) => i.key) ?? [],
);

function parsePathname(pathname: string): { animal: AnimalValue; type: TypeValue } {
  const parts = pathname.replace('/shop', '').split('/').filter(Boolean);
  const animal = ANIMAL_KEYS.find((a) => parts.includes(a)) ?? null;
  const type = TYPE_KEYS.find((t) => parts.includes(t)) ?? null;
  return { animal, type };
}

function buildUrl(animal: AnimalValue, type: TypeValue): string {
  if (!animal && !type) return '/shop';
  if (!animal) return `/shop/${type}`;
  if (!type) return `/shop/${animal}`;
  if (animal === 'cat' && !CAT_VALID_TYPES.has(type)) return '/shop/cat';
  return `/shop/${animal}/${type}`;
}

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FilterDrawer({ isOpen, onClose }: FilterDrawerProps) {
  const t = useTranslations('filter');
  const tNav = useTranslations('nav');
  const pathname = usePathname();
  const router = useRouter();

  const [animal, setAnimal] = useState<AnimalValue>(null);
  const [type, setType] = useState<TypeValue>(null);

  // 드로어가 열릴 때(그리고 열린 채 경로가 바뀔 때) 현재 URL 기준으로 선택 상태를 초기화한다.
  // effect가 아니라 렌더 중 조정하는 React 공식 패턴 — effect에서 setState하면
  // 불필요한 리렌더가 한 번 더 돌고 react-hooks/set-state-in-effect에 걸린다.
  const resetKey = isOpen ? pathname : null;
  const [lastResetKey, setLastResetKey] = useState<string | null>(null);
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    if (isOpen) {
      const parsed = parsePathname(pathname);
      setAnimal(parsed.animal);
      setType(parsed.type);
    }
  }

  const handleApply = () => {
    router.push(buildUrl(animal, type));
    onClose();
  };

  const pillBase = 'px-4 py-2 rounded-full text-label-md transition-colors';
  const pillActive = 'bg-primary text-on-primary shadow-sm';
  const pillInactive = 'bg-surface-container-low border border-outline-variant text-on-surface';

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      {/* Bottom sheet */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('dialogAria')}
        className={`fixed bottom-0 left-0 right-0 z-50 bg-surface rounded-t-2xl shadow-xl transition-transform duration-300 ${
          isOpen ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* Handle bar */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-outline-variant" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-surface-variant">
          <h2 className="text-headline-sm text-on-surface">{t('title')}</h2>
          <button
            type="button"
            aria-label={t('closeAria')}
            onClick={onClose}
            className="text-on-surface-variant hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-5 flex flex-col gap-6">

          {/* 동물별 */}
          <div>
            <p className="text-label-md text-secondary mb-3">{tNav('byAnimal')}</p>
            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setAnimal(null)}
                className={`${pillBase} ${animal === null ? pillActive : pillInactive}`}
              >
                {tNav('all')}
              </button>
              {ANIMAL_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setAnimal(key)}
                  className={`${pillBase} ${animal === key ? pillActive : pillInactive}`}
                >
                  {tNav(key)}
                </button>
              ))}
            </div>
          </div>

          {/* 상품 유형 */}
          <div>
            <p className="text-label-md text-secondary mb-3">{tNav('byType')}</p>
            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setType(null)}
                className={`${pillBase} ${type === null ? pillActive : pillInactive}`}
              >
                {tNav('all')}
              </button>
              {TYPE_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setType(key)}
                  className={`${pillBase} ${type === key ? pillActive : pillInactive}`}
                >
                  {tNav(key)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 적용하기 */}
        <div className="px-6 pb-8 pt-2">
          <button
            type="button"
            onClick={handleApply}
            className="w-full h-12 bg-primary-container text-on-primary rounded-xl text-label-md font-bold hover:opacity-90 active:scale-[0.98] transition-all shadow-sm"
          >
            {t('apply')}
          </button>
        </div>
      </div>
    </>
  );
}
