'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { updateUserPassword } from '@/actions/user';
import ConfirmModal from '@/components/ui/ConfirmModal';

type PwFormValues = {
  currentPw: string;
  newPw: string;
  confirmPw: string;
};

export default function PasswordModal() {
  const t = useTranslations('mypage');
  const ta = useTranslations('auth');
  const tc = useTranslations('common');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [pwError, setPwError] = useState('');
  const [isPwPending, startPwTransition] = useTransition();

  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const {
    register,
    handleSubmit: rhfHandleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<PwFormValues>({
    defaultValues: { currentPw: '', newPw: '', confirmPw: '' },
  });

  const watchCurrentPw = watch('currentPw');
  const watchNewPw = watch('newPw');
  const watchConfirmPw = watch('confirmPw');

  const hasInput = !!(watchCurrentPw || watchNewPw || watchConfirmPw);
  const showMatchIndicator = watchConfirmPw.length > 0;
  const passwordsMatch = watchNewPw === watchConfirmPw;

  function openModal() {
    reset({ currentPw: '', newPw: '', confirmPw: '' });
    setPwError('');
    setShowCurrentPw(false);
    setShowNewPw(false);
    setShowConfirmPw(false);
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setIsConfirmOpen(false);
    reset();
    setPwError('');
    setShowCurrentPw(false);
    setShowNewPw(false);
    setShowConfirmPw(false);
  }

  function requestClose() {
    if (hasInput) {
      setIsConfirmOpen(true);
    } else {
      closeModal();
    }
  }

  function onPwSubmit(data: PwFormValues) {
    setPwError('');
    if (data.newPw !== data.confirmPw) {
      setPwError(t('newPasswordMismatch'));
      return;
    }
    startPwTransition(async () => {
      const result = await updateUserPassword(data.currentPw, data.newPw, data.confirmPw);
      if (!result.success) {
        setPwError(result.error);
      }
      // 성공 시 서버 액션이 signOut + redirect 처리
    });
  }

  return (
    <>
      {/* 비밀번호 변경 카드 */}
      <div className="bg-surface-container-lowest rounded-xl p-6 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-surface-container">
        <h2 className="text-headline-sm mb-6 flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">lock</span>
          {t('passwordChange')}
        </h2>
        <button
          onClick={openModal}
          className="w-full border border-primary text-primary text-label-md py-3 rounded-lg hover:bg-primary-fixed/40 active:scale-95 transition-all"
        >
          {t('passwordChangeBtn')}
        </button>
      </div>

      {/* 비밀번호 변경 모달 */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
          onClick={requestClose}
        >
          <div
            className="bg-surface-container-lowest rounded-xl p-6 md:p-8 w-full max-w-md mx-4 shadow-[0px_8px_30px_rgba(0,0,0,0.15)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-headline-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">lock</span>
                {t('passwordChange')}
              </h3>
              <button
                onClick={requestClose}
                className="text-secondary hover:text-on-surface transition-colors"
                aria-label={tc('close')}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={rhfHandleSubmit(onPwSubmit)} className="space-y-4">
              {/* 현재 비밀번호 */}
              <div>
                <label className="block text-label-sm text-secondary mb-2">{t('currentPassword')}</label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    {...register('currentPw', { required: true })}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 pr-11 bg-surface-container-low border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-body-md"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowCurrentPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-on-surface transition-colors"
                    aria-label={showCurrentPw ? ta('hidePassword') : ta('showPassword')}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showCurrentPw ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* 새 비밀번호 */}
              <div>
                <label className="block text-label-sm text-secondary mb-2">{t('newPassword')}</label>
                <div className="relative">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    {...register('newPw', {
                      required: true,
                      minLength: { value: 8, message: t('passwordMinLength') },
                    })}
                    placeholder={t('newPasswordPlaceholder')}
                    className="w-full px-4 py-3 pr-11 bg-surface-container-low border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-body-md"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowNewPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-on-surface transition-colors"
                    aria-label={showNewPw ? ta('hidePassword') : ta('showPassword')}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showNewPw ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {errors.newPw?.message && (
                  <p className="text-label-sm text-error mt-1.5">{errors.newPw.message}</p>
                )}
              </div>

              {/* 새 비밀번호 확인 */}
              <div>
                <label className="block text-label-sm text-secondary mb-2">{t('confirmNewPassword')}</label>
                <div className="relative">
                  <input
                    type={showConfirmPw ? 'text' : 'password'}
                    {...register('confirmPw', { required: true })}
                    placeholder={t('confirmNewPasswordPlaceholder')}
                    className="w-full px-4 py-3 pr-11 bg-surface-container-low border border-outline-variant rounded-lg focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all text-body-md"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowConfirmPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-on-surface transition-colors"
                    aria-label={showConfirmPw ? ta('hidePassword') : ta('showPassword')}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {showConfirmPw ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
                {showMatchIndicator && (
                  <p className={`flex items-center gap-1 text-label-sm mt-1.5 ${passwordsMatch ? 'text-green-600' : 'text-error'}`}>
                    <span className="material-symbols-outlined text-[16px]">
                      {passwordsMatch ? 'check_circle' : 'cancel'}
                    </span>
                    {passwordsMatch ? ta('passwordMatch') : ta('passwordMismatch')}
                  </p>
                )}
              </div>

              {pwError && (
                <p className="text-label-sm text-error">{pwError}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={requestClose}
                  disabled={isPwPending}
                  className="flex-1 py-3 border border-outline-variant text-secondary text-label-md rounded-lg hover:bg-surface-container transition-colors disabled:opacity-60"
                >
                  {tc('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isPwPending}
                  className="flex-1 py-3 bg-primary text-on-primary text-label-md rounded-lg hover:bg-surface-tint active:scale-95 transition-all disabled:opacity-60"
                >
                  {isPwPending ? t('changing') : t('change')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 닫기 확인 모달 (입력값 있을 때 모달 밖/X/취소 클릭 시) */}
      <ConfirmModal
        isOpen={isConfirmOpen}
        title={tc('confirm')}
        message={t('unsavedConfirm')}
        confirmLabel={tc('close')}
        onConfirm={closeModal}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </>
  );
}
