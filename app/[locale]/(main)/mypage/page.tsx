import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';
import { auth } from '@/auth';
import { getShippingAddresses } from '@/actions/shipping';
import { getOrders } from '@/actions/order';
import { getMyReviewedKeys } from '@/actions/review';
import MypageClient from './MypageClient';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('mypage');
  return { title: `${t('title')} | GIFT PET` };
}

export default async function MypagePage() {
  const session = await auth();
  if (!session) {
    redirect({
      href: { pathname: '/auth/login', query: { callbackUrl: '/mypage' } },
      locale: await getLocale(),
    });
  }

  const [initialAddresses, initialOrders, initialReviewedKeys] = await Promise.all([
    getShippingAddresses(),
    getOrders(),
    getMyReviewedKeys(),
  ]);

  return (
    <MypageClient
      name={session.user.name ?? ''}
      email={session.user.email}
      initialAddresses={initialAddresses}
      initialOrders={initialOrders}
      initialReviewedKeys={initialReviewedKeys}
    />
  );
}
