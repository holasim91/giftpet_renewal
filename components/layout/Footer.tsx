import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

// labelKey는 messages/{locale}.json의 footer.* 키
const LINKS = [
  { labelKey: 'about', href: '#' },
  { labelKey: 'contact', href: '#' },
  { labelKey: 'shipping', href: '#' },
  { labelKey: 'returns', href: '#' },
  { labelKey: 'terms', href: '#' },
  { labelKey: 'privacy', href: '#' },
];

const CUSTOMER_CARE = [
  { labelKey: 'contact', href: '#' },
  { labelKey: 'shipping', href: '#' },
  { labelKey: 'returns', href: '#' },
];

const COMPANY = [
  { labelKey: 'about', href: '#' },
  { labelKey: 'terms', href: '#' },
  { labelKey: 'privacy', href: '#' },
];

export default async function Footer() {
  const t = await getTranslations('footer');

  return (
    <footer className="bg-surface-container-low w-full py-12 px-4 md:px-margin-desktop mt-16 md:mt-24 border-t border-surface-container">
      <div className="max-w-container mx-auto">

        {/* Desktop layout */}
        <div className="hidden md:grid md:grid-cols-3 gap-gutter">
          {/* Column 1: Brand + Newsletter */}
          <div className="col-span-1">
            <div className="text-headline-sm font-bold text-on-surface mb-4">GIFT PET</div>
            <p className="text-body-md text-on-surface-variant mb-6">
              {t('tagline')}
            </p>
            <h4 className="text-label-md text-on-surface font-semibold mb-2">{t('newsletter')}</h4>
            <div className="flex">
              <input
                type="email"
                placeholder={t('emailPlaceholder')}
                className="bg-white border border-surface-container-high rounded-l-md px-4 py-2 w-full focus:outline-none focus:border-primary-container text-body-md text-on-surface"
              />
              <button
                type="button"
                aria-label={t('subscribeAria')}
                className="bg-primary-container text-white px-4 py-2 rounded-r-md hover:opacity-90 transition-opacity flex items-center justify-center"
              >
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* Column 2-3: Links + Social */}
          <div className="col-span-2 flex justify-end space-x-16">
            <div>
              <h4 className="text-label-md text-on-surface font-semibold mb-4 uppercase tracking-wider">{t('links')}</h4>
              <ul className="space-y-3 text-body-md">
                {LINKS.map((link) => (
                  <li key={link.labelKey}>
                    <Link
                      href={link.href}
                      className="text-on-surface-variant hover:text-primary hover:underline underline-offset-4 transition-all duration-200"
                    >
                      {t(link.labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-start space-x-4">
              <Link
                href="#"
                aria-label={t('websiteAria')}
                className="text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">public</span>
              </Link>
              <Link
                href="#"
                aria-label={t('instagramAria')}
                className="text-on-surface-variant hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">photo_camera</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Mobile layout */}
        <div className="md:hidden flex flex-col space-y-8">
          {/* Brand + Newsletter */}
          <div className="flex flex-col">
            <span className="text-headline-sm font-bold text-on-surface mb-2">GIFT PET</span>
            <p className="text-body-md text-[14px] text-on-surface-variant mb-4">
              {t('mobileTagline')}
            </p>
            <div className="flex w-full">
              <input
                type="email"
                placeholder={t('emailPlaceholderShort')}
                className="flex-grow bg-surface border border-outline-variant rounded-l-lg px-3 py-2 text-body-md text-sm text-on-surface focus:outline-none focus:border-primary-container"
              />
              <button
                type="button"
                className="bg-primary-container text-on-primary text-label-md px-4 py-2 rounded-r-lg"
              >
                {t('subscribe')}
              </button>
            </div>
          </div>

          {/* Customer Care */}
          <div className="border-b border-outline-variant/50 pb-2">
            <h4 className="text-label-md text-on-surface mb-2">{t('customerCare')}</h4>
            <ul className="flex flex-col space-y-2">
              {CUSTOMER_CARE.map((link) => (
                <li key={link.labelKey}>
                  <Link
                    href={link.href}
                    className="text-body-md text-[14px] text-on-surface-variant hover:text-primary transition-colors"
                  >
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="border-b border-outline-variant/50 pb-2">
            <h4 className="text-label-md text-on-surface mb-2">{t('company')}</h4>
            <ul className="flex flex-col space-y-2">
              {COMPANY.map((link) => (
                <li key={link.labelKey}>
                  <Link
                    href={link.href}
                    className="text-body-md text-[14px] text-on-surface-variant hover:text-primary transition-colors"
                  >
                    {t(link.labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Copyright */}
          <div className="pt-4 flex flex-col items-center text-center">
            <p className="text-body-md text-[12px] text-on-surface-variant">
              {t('tagline')}
            </p>
          </div>
        </div>

      </div>
    </footer>
  );
}
