'use server';

import { getTranslations } from 'next-intl/server';

import bcrypt from 'bcryptjs';
import { AuthError } from 'next-auth';
import { signIn, signOut } from '@/auth';
import { prisma } from '@/lib/prisma';
import type { ActionResult } from '@/types';

export async function loginUser(
  email: string,
  password: string,
): Promise<ActionResult> {
  const t = await getTranslations('errors');
  try {
    await signIn('credentials', { email, password, redirectTo: '/shop' });
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: t('invalidCredentials') };
    }
    // NEXT_REDIRECT는 throw가 정상 동작 — 그대로 re-throw
    throw error;
  }
  return { success: true };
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
