'use client';

import { useTranslations } from 'next-intl';
import { logoutUser } from '@/actions/auth';

interface SignOutButtonProps {
  className?: string;
  children?: React.ReactNode;
}

export default function SignOutButton({ className, children }: SignOutButtonProps) {
  const t = useTranslations('header');

  return (
    <form action={logoutUser}>
      <button type="submit" className={className}>
        {children ?? t('logout')}
      </button>
    </form>
  );
}
