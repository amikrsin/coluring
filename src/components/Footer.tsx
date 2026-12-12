import React from 'react';
import { Palette } from 'lucide-react';
import { Locale } from '../types';
import { SUPPORTED_LOCALES, TranslationDictionary } from '../i18n/translations';
import { getTracingLocalePack } from '../data/letter-tracing-i18n';
import { getMazeLocalePack } from '../data/maze-i18n';
import { getMathLocalePack } from '../data/math-i18n';
import { getLinedPaperLocalePack } from '../data/lined-paper-i18n';

interface FooterProps {
  locale: Locale;
  t: TranslationDictionary;
  populatedCategories: { id: string; label: string }[];
  onNavigate: (path: string) => void;
  onChangeLocale: (locale: Locale) => void;
  onOpenCookieSettings: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  locale,
  t,
  populatedCategories,
  onNavigate,
  onChangeLocale,
  onOpenCookieSettings,
}) => {
  return (
    <footer className="no-print bg-[#0F1E36] text-slate-300 border-t border-white/10 mt-12">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Brand */}
        <div className="md:col-span-3 space-y-3">
          <button
            type="button"
            onClick={() => onNavigate(`/${locale}/`)}
            className="flex items-center gap-2.5 text-white cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-[#E63946] flex items-center justify-center">
              <Palette className="w-5 h-5 text-white" />
            </span>
            <span className="text-xl font-extrabold tracking-tight">Clorzilla</span>
          </button>
          <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
            {t.footer.tagline}
          </p>
        </div>

        {/* Dynamic Non-Empty Categories Only */}
        <div className="md:col-span-3">
          <h3 className="text-sm font-extrabold text-white mb-3">{t.footer.categories}</h3>
          <div className="grid grid-cols-2 gap-y-2 gap-x-4">
            {populatedCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(`/${locale}/category/${cat.id}`)}
                className="text-left text-sm text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Legal & Trust (AdSense Compliance) */}
        <div className="md:col-span-3">
          <h3 className="text-sm font-extrabold text-white mb-3">{t.footer.aboutLegal}</h3>
          <div className="flex flex-col gap-2 text-sm">
            <button
              type="button"
              onClick={() => onNavigate(locale === 'en' ? '/about' : `/${locale}/about`)}
              className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {t.footer.aboutUs}
            </button>
            <button
              type="button"
              onClick={() => onNavigate(locale === 'en' ? '/contact' : `/${locale}/contact`)}
              className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {t.footer.contactUs}
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate(locale === 'en' ? '/privacy-policy' : `/${locale}/privacy-policy`)
              }
              className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {t.footer.privacyPolicy}
            </button>
            <button
              type="button"
              onClick={() =>
                onNavigate(locale === 'en' ? '/terms-of-use' : `/${locale}/terms-of-use`)
              }
              className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {t.footer.termsOfUse}
            </button>
            <button
              type="button"
              onClick={() => onNavigate(locale === 'en' ? '/dmca' : `/${locale}/dmca`)}
              className="text-left text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              {t.footer.dmca}
            </button>
          </div>
        </div>

        {/* International Locales & Resources */}
        <div className="md:col-span-3 space-y-5">
          <div>
            <h3 className="text-sm font-extrabold text-white mb-3">{t.footer.languages}</h3>
            <div className="flex flex-wrap gap-1.5">
              {SUPPORTED_LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => onChangeLocale(loc.code)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    loc.code === locale
                      ? 'bg-[#E63946] text-white'
                      : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                  }`}
                >
                  {loc.nativeName}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-extrabold text-white mb-2">{t.footer.resources}</h3>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    locale === 'en'
                      ? '/tools/letter-tracing-generator'
                      : `/${locale}/tools/letter-tracing-generator`
                  )
                }
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                {getTracingLocalePack(locale).ui.pageTitle}
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    locale === 'en'
                      ? '/tools/maze-generator'
                      : `/${locale}/tools/maze-generator`
                  )
                }
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                {getMazeLocalePack(locale).ui.breadcrumbCurrent}
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    locale === 'en'
                      ? '/tools/math-worksheet-generator'
                      : `/${locale}/tools/math-worksheet-generator`
                  )
                }
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                {getMathLocalePack(locale).ui.breadcrumbCurrent}
              </button>
              <button
                type="button"
                onClick={() =>
                  onNavigate(
                    locale === 'en'
                      ? '/tools/lined-paper-generator'
                      : `/${locale}/tools/lined-paper-generator`
                  )
                }
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                {getLinedPaperLocalePack(locale).ui.breadcrumbCurrent}
              </button>
              <button
                type="button"
                onClick={() => onNavigate(`/${locale}/guides`)}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                {t.nav.guides}
              </button>
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              >
                {t.footer.cookieSettings}
              </button>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="text-slate-400 hover:text-white transition-colors"
              >
                {t.footer.sitemap}
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-24 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} {t.footer.copyright}</span>
          <span>{t.card.freePdfSpec}</span>
        </div>
      </div>
    </footer>
  );
};
