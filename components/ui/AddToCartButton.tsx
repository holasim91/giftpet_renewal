'use client';

import { useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { addToCart } from '@/actions/cart';
import { useToast } from '@/components/ui/Toast';
import { useWishlist } from '@/components/wishlist/WishlistProvider';

interface Props {
  productId: string;
  disabled?: boolean;
  /** 미지정 시 '품절'(로케일 적용) */
  disabledLabel?: string;
}

export default function AddToCartButton({ productId, disabled = false, disabledLabel }: Props) {
  const t = useTranslations('product');
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const { showToast } = useToast();
  const { isLoggedIn } = useWishlist();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (disabled) return;
    if (!isLoggedIn) {
      router.push('/auth/login');
      return;
    }
    startTransition(async () => {
      const result = await addToCart(productId, 1);
      if (!result.success) {
        showToast(t('addToCartFailed'), 'error');
      } else {
        showToast(t('addedToCart'), 'success');
        router.refresh();
      }
    });
  };

  if (disabled) {
    return (
      <div className="hidden md:block bg-surface-container text-tertiary px-4 py-1.5 rounded-full text-[12px] text-label-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-not-allowed select-none">
        {disabledLabel ?? t('soldOut')}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="hidden md:block bg-primary-container text-white px-4 py-1.5 rounded-full text-[12px] text-label-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer select-none"
    >
      {isPending ? '...' : t('addToCart')}
    </button>
  );
}
