import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';

export default function HeroBanner() {
  const t = useTranslations('home');

  return (
    <>
      {/* Desktop hero */}
      <section className="hidden md:flex w-full rounded-2xl overflow-hidden shadow-sm relative h-[400px] items-center bg-surface-container-low">
        <Image
          src="/images/hero-banner.jpg"
          alt={t('heroAlt')}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="relative z-10 p-12 bg-white/70 backdrop-blur-sm rounded-xl ml-12 max-w-lg">
          <h2 className="text-headline-lg text-on-surface mb-4">
            {t('heroTitle')}
          </h2>
          <p className="text-body-lg text-on-surface-variant mb-6">
            {t('heroSubtitle')}
          </p>
          <Link
            href="/shop"
            className="inline-block bg-primary-container text-white px-8 py-3 rounded-full text-label-md hover:opacity-90 transition-opacity shadow-sm"
          >
            {t('shopNow')}
          </Link>
        </div>
      </section>

      {/* Mobile hero */}
      <section className="md:hidden relative w-full aspect-[4/3] bg-surface-container overflow-hidden">
        <Image
          src="/images/hero-banner.jpg"
          alt={t('heroAlt')}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-margin-mobile pb-8">
          <h2 className="text-headline-lg-mobile text-on-primary mb-2">
            {t('heroTitleMobile')}
          </h2>
          <p className="text-body-md text-surface-bright mb-6 max-w-sm">
            {t('heroSubtitleMobile')}
          </p>
          <Link
            href="/shop"
            className="inline-block bg-primary-container text-on-primary text-label-md py-3 px-6 rounded-lg w-full max-w-[200px] text-center shadow-sm active:scale-95 transition-transform duration-150"
          >
            {t('shopNow')}
          </Link>
        </div>
      </section>
    </>
  );
}
