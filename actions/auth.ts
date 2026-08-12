'use server';

import bcrypt from 'bcryptjs';
import { AuthError } from 'next-auth';
import { getLocale, getTranslations } from 'next-intl/server';
import { signIn, signOut } from '@/auth';
import { prisma } from '@/lib/prisma';
import { setLocaleCookie } from '@/lib/locale-cookie';
import { redirect } from '@/i18n/navigation';
import type { ActionResult } from '@/types';

export async function loginUser(
  email: string,
  password: string,
): Promise<ActionResult> {
  const t = await getTranslations('errors');
  try {
    // redirect: false — 리다이렉트 전에 언어 설정을 쿠키로 옮겨야 하므로
    // signIn이 NEXT_REDIRECT를 던지지 않게 하고 아래에서 직접 이동한다.
    await signIn('credentials', { email, password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: t('invalidCredentials') };
    }
    throw error;
  }

  // 저장된 언어 설정을 쿠키로 옮겨 다른 기기에서도 같은 언어로 이어지게 한다.
  // 인증에 성공한 뒤에만 조회한다 — 실패 시에도 조회하면 쿠키가 붙는지 여부로
  // 계정 존재 여부가 드러난다.
  const user = await prisma.user.findUnique({
    where: { email },
    select: { lang: true },
  });
  if (user?.lang) await setLocaleCookie(user.lang);

  // redirect는 NEXT_REDIRECT를 throw하므로 try 블록 밖에서 호출한다
  redirect({ href: '/shop', locale: user?.lang ?? (await getLocale()) });
}

export async function logoutUser() {
  await signOut({ redirectTo: '/' });
}

export async function registerUser(
  email: string,
  password: string,
  name: string,
): Promise<ActionResult> {
  const t = await getTranslations('errors');
  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return { success: false, error: t('emailInUse') };
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    await prisma.user.create({
      data: { email, password: hashedPassword, name },
    });

    return { success: true };
  } catch {
    return { success: false, error: t('generic') };
  }
}
