'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { useRouter } from '@/i18n/navigation';
import { useToast } from '@/components/ui/Toast';
import CheckoutSummary from '@/components/checkout/CheckoutSummary';
import { confirmOrder } from '@/actions/order';
import type { ShippingData, PendingOrderForCheckout } from '@/actions/order';
import { formatPhone, normalizePhone, isValidPhone } from '@/lib/format';
import { openPostcode } from '@/lib/postcode';
import type { ShippingAddress } from '@/types';

type Tab = 'saved' | 'new';

type NewAddressForm = {
  recipientName: string;
  phone: string;
  zipCode: string;
  address: string;
  addressDetail: string;
};

interface Props {
  orderId: string;
  order: PendingOrderForCheckout;
  shippingAddresses: ShippingAddress[];
}

export default function CheckoutClient({ orderId, order, shippingAddresses }: Props) {
  const t = useTranslations('checkout');
  const router = useRouter();
  const { showToast } = useToast();

  // 배송 요청사항 프리셋은 로케일별 문구라 메시지에서 배열로 가져온다
  const deliveryMemoOptions = t.raw('memoOptions') as string[];

  const defaultTab: Tab = shippingAddresses.length > 0 ? 'saved' : 'new';
  const [activeTab, setActiveTab] = useState<Tab>(defaultTab);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    shippingAddresses.find((a) => a.isDefault)?.id ?? shippingAddresses[0]?.id ?? null,
  );
  const [memoOption, setMemoOption] = useState('');
  const [customMemo, setCustomMemo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<NewAddressForm>();

  const watchedZipCode = watch('zipCode', '');

  const handleFindAddress = () =>
    openPostcode(({ zipCode, address }) => {
      setValue('zipCode', zipCode, { shouldValidate: true });
      setValue('address', address, { shouldValidate: true });
    });

  const processPayment = async (shippingData: ShippingData) => {
    setIsSubmitting(true);
    try {
      const memo =
        memoOption === 'custom' ? (customMemo.trim() || undefined) : (memoOption || undefined);
      const result = await confirmOrder(orderId, shippingData, memo);
      if (result.success) {
        router.push(`/order/complete?order_id=${orderId}`);
      } else {
        showToast(result.error, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePayment = () => {
    if (activeTab === 'saved') {
      const selected = shippingAddresses.find((a) => a.id === selectedAddressId);
      if (!selected) {
        showToast(t('selectAddress'), 'error');
        return;
      }
      processPayment({
        recipientName: selected.recipientName,
        phone: selected.phone,
        zipCode: selected.zipCode,
        address: selected.address,
        addressDetail: selected.addressDetail ?? undefined,
      });
    } else {
      handleSubmit((data) =>
        processPayment({
          recipientName: data.recipientName,
          phone: data.phone,
          zipCode: data.zipCode,
          address: data.address,
          addressDetail: data.addressDetail || undefined,
        }),
      )();
    }
  };

  const inputCls =
    'w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-primary focus:outline-none bg-surface-container-lowest text-body-md transition-colors';
  const readonlyCls =
    'px-4 py-3 rounded-lg border border-outline-variant bg-surface-container-low text-body-md outline-none';
  const labelCls = 'block text-label-md font-semibold text-on-surface-variant mb-1';

  return (
    <main className="flex-grow w-full max-w-container mx-auto px-margin-mobile md:px-margin-desktop py-8 md:py-12">
      <h1 className="text-headline-md md:text-headline-lg font-bold text-on-surface mb-8">
        {t('title')}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ── 좌측: 배송지 + 요청사항 ── */}
        <div className="lg:col-span-8 space-y-6">
          <section className="bg-surface-container-lowest rounded-xl p-6 md:p-8 shadow-[0px_4px_20px_rgba(0,0,0,0.05)] border border-outline-variant/30">
            {/* 헤더 */}
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-primary text-[20px]">
                local_shipping
              </span>
              <h2 className="text-headline-sm font-semibold">{t('shippingInfo')}</h2>
            </div>

            {/* 탭 */}
            <div className="flex border-b border-outline-variant mb-6">
              {(['saved', 'new'] as Tab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-6 py-3 text-label-md font-semibold tracking-widest border-b-2 transition-colors ${
                    activeTab === tab
                      ? 'border-primary text-primary'
                      : 'border-transparent text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {tab === 'saved' ? t('tabSaved') : t('tabNew')}
                </button>
              ))}
            </div>

            {/* 기존 배송지 목록 */}
            {activeTab === 'saved' && (
              <div className="space-y-3">
                {shippingAddresses.length === 0 ? (
                  <p className="py-6 text-center text-body-md text-on-surface-variant">
                    {t('noSavedAddress')}
                  </p>
                ) : (
                  shippingAddresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                        selectedAddressId === addr.id
                          ? 'border-primary bg-surface-container-low/50'
                          : 'border-outline-variant hover:border-primary'
                      }`}
                    >
                      <input
                        type="radio"
                        name="savedAddress"
                        className="mt-1 h-4 w-4 accent-primary"
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                      />
                      <div>
                        <p className="text-label-md font-semibold text-on-surface mb-1 flex items-center gap-2">
                          {addr.recipientName}
                          {addr.isDefault && (
                            <span className="bg-primary-fixed text-on-primary-fixed-variant px-2 py-0.5 rounded text-[10px]">
                              {t('defaultBadge')}
                            </span>
                          )}
                        </p>
                        <p className="text-body-md text-on-surface-variant">
                          {formatPhone(addr.phone)}
                        </p>
                        <p className="text-body-md text-on-surface-variant">
                          {addr.address}
                          {addr.addressDetail && `, ${addr.addressDetail}`}{' '}
                          ({addr.zipCode})
                        </p>
                      </div>
                    </label>
                  ))
                )}
              </div>
            )}

            {/* 신규 배송지 폼 */}
            {activeTab === 'new' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelCls}>{t('recipient')}</label>
                    <input
                      {...register('recipientName', { required: t('recipientRequired') })}
                      type="text"
                      placeholder={t('recipientPlaceholder')}
                      className={inputCls}
                    />
                    {errors.recipientName && (
                      <p className="mt-1 text-label-sm text-error">
                        {errors.recipientName.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <label className={labelCls}>{t('phone')}</label>
                    {(() => {
                      // 저장 형식을 마이페이지 배송지와 맞추려고 입력 중 숫자만 남긴다
                      const phoneField = register('phone', {
                        required: t('phoneRequired'),
                        validate: (v) => isValidPhone(v) || t('phoneInvalid'),
                      });
                      return (
                        <input
                          {...phoneField}
                          type="tel"
                          maxLength={11}
                          onChange={(e) => {
                            e.target.value = normalizePhone(e.target.value);
                            phoneField.onChange(e);
                          }}
                          placeholder="01000000000"
                          className={inputCls}
                        />
                      );
                    })()}
                    {errors.phone && (
                      <p className="mt-1 text-label-sm text-error">{errors.phone.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className={labelCls}>{t('address')}</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      {...register('zipCode', { required: true })}
                      type="text"
                      placeholder={t('zipPlaceholder')}
                      readOnly
                      className={`${readonlyCls} w-2/5`}
                    />
                    <button
                      type="button"
                      onClick={handleFindAddress}
                      className="w-3/5 px-4 py-3 bg-secondary-container text-on-secondary-container text-label-md font-semibold rounded-lg hover:opacity-80 transition-opacity"
                    >
                      {t('findAddress')}
                    </button>
                  </div>
                  <input
                    {...register('address', { required: true })}
                    type="text"
                    placeholder={t('addressPlaceholder')}
                    readOnly
                    className={`${readonlyCls} w-full mb-2`}
                  />
                  {(errors.zipCode || errors.address) && !watchedZipCode && (
                    <p className="mb-2 text-label-sm text-error">{t('addressRequired')}</p>
                  )}
                  <input
                    {...register('addressDetail')}
                    type="text"
                    placeholder={t('addressDetailPlaceholder')}
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            {/* 배송 요청사항 */}
            <div className="mt-8 pt-6 border-t border-outline-variant/30">
              <label className={labelCls}>{t('deliveryMemo')}</label>
              <div className="relative">
                <select
                  value={memoOption}
                  onChange={(e) => setMemoOption(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-primary focus:outline-none bg-surface-container-lowest text-body-md appearance-none cursor-pointer transition-colors"
                >
                  <option value="">{t('memoNone')}</option>
                  {deliveryMemoOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                  <option value="custom">{t('memoCustom')}</option>
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-on-surface-variant">
                  expand_more
                </span>
              </div>
              {memoOption === 'custom' && (
                <textarea
                  value={customMemo}
                  onChange={(e) => setCustomMemo(e.target.value)}
                  maxLength={50}
                  placeholder={t('memoPlaceholder')}
                  className="mt-3 w-full px-4 py-3 rounded-lg border border-outline-variant focus:border-primary focus:outline-none bg-surface-container-lowest text-body-md resize-none h-24 transition-colors"
                />
              )}
            </div>
          </section>
        </div>

        {/* ── 우측: 주문 요약 ── */}
        <aside className="lg:col-span-4">
          <CheckoutSummary order={order} onPay={handlePayment} isSubmitting={isSubmitting} />
        </aside>
      </div>
    </main>
  );
}
