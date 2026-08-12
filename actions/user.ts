'use server';

import { getTranslations } from 'next-intl/server';

import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
import { auth, signOut } from '@/auth';
import { prisma } from '@/lib/prisma';
import { setLocaleCookie } from '@/lib/locale-cookie';
import type { Locale } from '@/i18n/routing';
import type { ActionResult } from '@/types';

export async function updateUserName(name: string): Promise<ActionResult> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session) return { success: false, error: t('loginRequired') };

  const trimmed = name.trim();
  if (!trimmed) return { success: false, error: t('nameRequired') };

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: trimmed },
    });
    revalidatePath('/mypage');
    return { success: true };
  } catch {
    return { success: false, error: t('generic') };
  }
}

// 로그인 유저의 언어 설정을 저장한다. 쿠키도 함께 갱신해 다른 기기에서
// 로그인했을 때와 같은 언어로 즉시 이어지게 한다.
export async function updateUserLocale(locale: Locale): Promise<ActionResult> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session) return { success: false, error: t('loginRequired') };

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { lang: locale },
    });
    await setLocaleCookie(locale);
    revalidatePath('/mypage');
    return { success: true };
  } catch {
    return { success: false, error: t('generic') };
  }
}

export async function updateUserPassword(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
): Promise<ActionResult> {
  const t = await getTranslations('errors');
  const session = await auth();
  if (!session) return { success: false, error: t('loginRequired') };

  if (newPassword !== confirmPassword) {
    return { success: false, error: t('newPasswordMismatch') };
  }
  if (newPassword.length < 8) {
    return { success: false, error: t('newPasswordMinLength') };
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) return { success: false, error: t('userNotFound') };

    const isValid = await bcrypt.compare(currentPassword, user.password);
    if (!isValid) return { success: false, error: t('currentPasswordWrong') };

    const hashed = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: hashed },
    });
  } catch {
    return { success: false, error: t('generic') };
  }

  // signOut은 NEXT_REDIRECT를 throw하므로 try/catch 밖에서 호출
  await signOut({ redirectTo: '/auth/login' });
  return { success: true };
}
