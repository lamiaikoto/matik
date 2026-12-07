import React from 'react';
import { Mail, MapPin, Smartphone, Video } from 'lucide-react';
import { PageType } from '../types';
import { MatikLogo } from './MatikLogo';
import { useTranslation } from 'react-i18next';

export const Footer: React.FC<{
  onOpenInstallModal?: () => void;
  onNavigate?: (page: PageType) => void;
}> = ({ onOpenInstallModal, onNavigate }) => {
  const { t } = useTranslation('landing');

  return (
    <footer className="bg-white border-t border-slate-200 text-slate-600 text-xs">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b border-slate-200">
          {/* Brand Info */}
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <MatikLogo
              size="sm"
              onClick={() => {
                onNavigate?.('accueil');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <p className="text-slate-600 text-xs leading-relaxed">
              {t('footer.tagline')}
            </p>
            {onOpenInstallModal && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={onOpenInstallModal}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 hover:text-amber-800 bg-amber-50/80 hover:bg-amber-100/80 px-3 py-1.5 rounded-lg border border-amber-200 transition-colors cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 text-amber-600" />
                  <span>{t('footer.install')}</span>
                </button>
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h5 className="font-semibold text-slate-950 uppercase tracking-wider text-[11px]">{t('footer.navTitle')}</h5>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.('accueil');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-slate-950 transition-colors cursor-pointer text-left"
                >
                  {t('footer.navHome')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.('catalogue');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-slate-950 transition-colors cursor-pointer text-left"
                >
                  {t('footer.navCatalog')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.('etat-des-lieux');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-slate-950 transition-colors cursor-pointer text-left inline-flex items-center gap-1.5 font-medium"
                >
                  <Video className="w-3 h-3 text-amber-600" />
                  {t('footer.navInspection')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.('espace-loueur');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-amber-700 transition-colors cursor-pointer text-left font-medium"
                >
                  {t('footer.navLender')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.('garanties');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-slate-950 transition-colors cursor-pointer text-left"
                >
                  {t('footer.navGuarantees')}
                </button>
              </li>
            </ul>
          </div>

          {/* Guarantees */}
          <div className="space-y-3">
            <h5 className="font-semibold text-slate-950 uppercase tracking-wider text-[11px]">{t('footer.commitmentsTitle')}</h5>
            <ul className="space-y-2">
              <li><span className="text-slate-600">{t('footer.commitment1')}</span></li>
              <li><span className="text-slate-600">{t('footer.commitment2')}</span></li>
              <li><span className="text-slate-600">{t('footer.commitment3')}</span></li>
              <li><span className="text-slate-600">{t('footer.commitment4')}</span></li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-3">
            <h5 className="font-semibold text-slate-950 uppercase tracking-wider text-[11px]">{t('footer.legalTitle')}</h5>
            <ul className="space-y-2">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.('mentions-legales');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-slate-950 transition-colors cursor-pointer text-left"
                >
                  {t('footer.legalNotice')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.('cgu');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-slate-950 transition-colors cursor-pointer text-left"
                >
                  {t('footer.legalTerms')}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate?.('confidentialite');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-slate-950 transition-colors cursor-pointer text-left"
                >
                  {t('footer.legalPrivacy')}
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h5 className="font-semibold text-slate-950 uppercase tracking-wider text-[11px]">{t('footer.supportTitle')}</h5>
            <ul className="space-y-2">
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-amber-600" />
                <span>contact@matikilou.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-600" />
                <span>{t('footer.supportNetwork')}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <div>
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-600">{t('footer.payment')}</span>
            <span>·</span>
            <span className="text-slate-600">{t('footer.contract')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};