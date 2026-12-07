import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, FileText, Lock, ShieldCheck } from 'lucide-react';
import { LEGAL_ENTITY } from '../data/legal';

export type LegalPageType = 'mentions-legales' | 'cgu' | 'confidentialite';

interface LegalPageProps {
  page: LegalPageType;
  onBack: () => void;
}

const LastUpdated: React.FC = () => {
  const { t } = useTranslation('legal');
  return (
    <p className="text-xs text-slate-500">
      {t('common.lastUpdated', {
        date: LEGAL_ENTITY.lastUpdated,
        version: LEGAL_ENTITY.termsVersion,
      })}
    </p>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-3">
    <h2 className="text-lg sm:text-xl font-bold text-slate-950 tracking-tight">{title}</h2>
    <div className="space-y-3 text-sm text-slate-700 leading-relaxed">{children}</div>
  </section>
);

/** Ligne d'identité affichée uniquement lorsque l'information est renseignée. */
const IdentityRow: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const { t } = useTranslation('legal');
  if (!value.trim()) return null;
  return (
    <li>
      <strong className="text-slate-900">{t('common.label', { label })}</strong> {value}
    </li>
  );
};

const EditorIdentity: React.FC = () => {
  const { t } = useTranslation('legal');
  return (
    <ul className="space-y-1.5">
      <li>
        <strong className="text-slate-900">{t('common.label', { label: t('common.denomination') })}</strong>{' '}
        {LEGAL_ENTITY.companyName} {t('common.commercial', { brand: LEGAL_ENTITY.brand })}
      </li>
      <IdentityRow label={t('common.identity.legalForm')} value={LEGAL_ENTITY.legalForm} />
      <IdentityRow label={t('common.identity.capital')} value={LEGAL_ENTITY.capital} />
      <IdentityRow label={t('common.identity.address')} value={LEGAL_ENTITY.address} />
      <IdentityRow label={t('common.identity.siret')} value={LEGAL_ENTITY.siret} />
      <IdentityRow label={t('common.identity.registration')} value={LEGAL_ENTITY.rcs} />
      <IdentityRow label={t('common.identity.vat')} value={LEGAL_ENTITY.vat} />
      <IdentityRow label={t('common.identity.publicationDirector')} value={LEGAL_ENTITY.publicationDirector} />
      <li>
        <strong className="text-slate-900">{t('common.label', { label: t('common.contact') })}</strong>{' '}
        <a
          href={`mailto:${LEGAL_ENTITY.email}`}
          className="text-amber-700 underline underline-offset-2 hover:text-amber-800"
        >
          {LEGAL_ENTITY.email}
        </a>
      </li>
    </ul>
  );
};

const MentionsLegales: React.FC = () => {
  const { t } = useTranslation('legal');
  return (
    <div className="space-y-8">
      <Section title={t('mentions.editorTitle')}>
        <p>
          {t('mentions.editorText', {
            siteUrl: LEGAL_ENTITY.siteUrl,
            companyName: LEGAL_ENTITY.companyName,
            brand: LEGAL_ENTITY.brand,
          })}
        </p>
        <EditorIdentity />
      </Section>

      <Section title={t('mentions.hostingTitle')}>
        <p>
          {t('mentions.hostingBefore')}{' '}
          <strong className="text-slate-900">{LEGAL_ENTITY.hostingName}</strong>
          {t('mentions.hostingAfter', { address: LEGAL_ENTITY.hostingAddress })}
        </p>
        {LEGAL_ENTITY.hostingUrl && (
          <p>
            {t('mentions.hostingLink')}{' '}
            <a
              href={LEGAL_ENTITY.hostingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-700 underline underline-offset-2 hover:text-amber-800"
            >
              {LEGAL_ENTITY.hostingUrl}
            </a>
          </p>
        )}
      </Section>

      <Section title={t('mentions.activityTitle')}>
        <p>{t('mentions.activityText1', { brand: LEGAL_ENTITY.brand })}</p>
        <p>{t('mentions.activityText2', { brand: LEGAL_ENTITY.brand })}</p>
      </Section>

      <Section title={t('mentions.ipTitle')}>
        <p>{t('mentions.ipText1', { companyName: LEGAL_ENTITY.companyName })}</p>
        <p>{t('mentions.ipText2')}</p>
      </Section>

      <Section title={t('mentions.liabilityTitle')}>
        <p>{t('mentions.liabilityText1', { companyName: LEGAL_ENTITY.companyName })}</p>
        <p>{t('mentions.liabilityText2', { companyName: LEGAL_ENTITY.companyName })}</p>
      </Section>

      <Section title={t('mentions.linksTitle')}>
        <p>{t('mentions.linksText', { companyName: LEGAL_ENTITY.companyName })}</p>
      </Section>

      <Section title={t('mentions.lawTitle')}>
        <p>{t('mentions.lawText')}</p>
      </Section>
    </div>
  );
};

const CGU: React.FC = () => {
  const { t } = useTranslation('legal');
  return (
    <div className="space-y-8">
      <Section title={t('cgu.objectTitle')}>
        <p>
          {t('cgu.objectText1', {
            siteUrl: LEGAL_ENTITY.siteUrl,
            brand: LEGAL_ENTITY.brand,
            companyName: LEGAL_ENTITY.companyName,
          })}
        </p>
        <p>{t('cgu.objectText2')}</p>
      </Section>

      <Section title={t('cgu.accountTitle')}>
        <p>{t('cgu.accountText1')}</p>
        <p>{t('cgu.accountText2', { brand: LEGAL_ENTITY.brand })}</p>
      </Section>

      <Section title={t('cgu.roleTitle')}>
        <p>{t('cgu.roleText1', { brand: LEGAL_ENTITY.brand })}</p>
        <p>{t('cgu.roleText2', { brand: LEGAL_ENTITY.brand })}</p>
      </Section>

      <Section title={t('cgu.ownerTitle')}>
        <p>{t('cgu.ownerIntro')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{t('cgu.ownerItem1')}</li>
          <li>{t('cgu.ownerItem2')}</li>
          <li>{t('cgu.ownerItem3')}</li>
          <li>{t('cgu.ownerItem4')}</li>
          <li>{t('cgu.ownerItem5')}</li>
        </ul>
      </Section>

      <Section title={t('cgu.tenantTitle')}>
        <p>{t('cgu.tenantIntro')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{t('cgu.tenantItem1')}</li>
          <li>{t('cgu.tenantItem2')}</li>
          <li>{t('cgu.tenantItem3')}</li>
          <li>{t('cgu.tenantItem4')}</li>
          <li>{t('cgu.tenantItem5')}</li>
        </ul>
      </Section>

      <Section title={t('cgu.priceTitle')}>
        <p>{t('cgu.priceText1')}</p>
        <p>{t('cgu.priceText2', { brand: LEGAL_ENTITY.brand })}</p>
      </Section>

      <Section title={t('cgu.depositTitle')}>
        <p>{t('cgu.depositText1')}</p>
        <p>{t('cgu.depositText2')}</p>
        <p>{t('cgu.depositText3')}</p>
      </Section>

      <Section title={t('cgu.inspectionTitle')}>
        <p>{t('cgu.inspectionText')}</p>
      </Section>

      <Section title={t('cgu.cancelTitle')}>
        <p>{t('cgu.cancelText')}</p>
      </Section>

      <Section title={t('cgu.insuranceTitle')}>
        <p>{t('cgu.insuranceText1', { brand: LEGAL_ENTITY.brand })}</p>
        <p>{t('cgu.insuranceText2')}</p>
      </Section>

      <Section title={t('cgu.reviewsTitle')}>
        <p>{t('cgu.reviewsText')}</p>
      </Section>

      <Section title={t('cgu.dataTitle')}>
        <p>{t('cgu.dataText')}</p>
      </Section>

      <Section title={t('cgu.disputeTitle')}>
        <p>
          {t('cgu.disputeText')}
          {LEGAL_ENTITY.mediator
            ? t('cgu.mediatorNamed', { mediator: LEGAL_ENTITY.mediator })
            : t('cgu.mediatorAnonymous')}
        </p>
        <p>{t('cgu.disputeText2')}</p>
      </Section>

      <Section title={t('cgu.changesTitle')}>
        <p>{t('cgu.changesText', { companyName: LEGAL_ENTITY.companyName })}</p>
      </Section>
    </div>
  );
};

const Confidentialite: React.FC = () => {
  const { t } = useTranslation('legal');
  return (
    <div className="space-y-8">
      <Section title={t('privacy.controllerTitle')}>
        <p>
          {t('privacy.controllerText', { companyName: LEGAL_ENTITY.companyName })}
          {LEGAL_ENTITY.address
            ? t('privacy.controllerAddress', { address: LEGAL_ENTITY.address })
            : ''}
          .
        </p>
        <p>{t('privacy.controllerContact', { email: LEGAL_ENTITY.dpoContact })}</p>
      </Section>

      <Section title={t('privacy.collectedTitle')}>
        <p>{t('privacy.collectedIntro')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-slate-900">{t('privacy.dataIdentityLabel')}</strong>{' '}
            {t('privacy.dataIdentityText')}
          </li>
          <li>
            <strong className="text-slate-900">{t('privacy.dataAccountLabel')}</strong>{' '}
            {t('privacy.dataAccountText')}
          </li>
          <li>
            <strong className="text-slate-900">{t('privacy.dataBookingLabel')}</strong>{' '}
            {t('privacy.dataBookingText')}
          </li>
          <li>
            <strong className="text-slate-900">{t('privacy.dataPaymentLabel')}</strong>{' '}
            {t('privacy.dataPaymentText', { brand: LEGAL_ENTITY.brand })}
          </li>
          <li>
            <strong className="text-slate-900">{t('privacy.dataTechnicalLabel')}</strong>{' '}
            {t('privacy.dataTechnicalText')}
          </li>
        </ul>
      </Section>

      <Section title={t('privacy.purposesTitle')}>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border border-slate-200 rounded-xl overflow-hidden">
            <thead className="bg-slate-50 text-slate-900">
              <tr>
                <th className="text-left font-bold p-3 border-b border-slate-200">
                  {t('privacy.purposesPurpose')}
                </th>
                <th className="text-left font-bold p-3 border-b border-slate-200">
                  {t('privacy.purposesBasis')}
                </th>
              </tr>
            </thead>
            <tbody className="text-slate-700">
              <tr>
                <td className="p-3 border-b border-slate-100">{t('privacy.purpose1')}</td>
                <td className="p-3 border-b border-slate-100">{t('privacy.basisContract')}</td>
              </tr>
              <tr>
                <td className="p-3 border-b border-slate-100">{t('privacy.purpose2')}</td>
                <td className="p-3 border-b border-slate-100">{t('privacy.basisContract')}</td>
              </tr>
              <tr>
                <td className="p-3 border-b border-slate-100">{t('privacy.purpose3')}</td>
                <td className="p-3 border-b border-slate-100">{t('privacy.basisContract')}</td>
              </tr>
              <tr>
                <td className="p-3 border-b border-slate-100">{t('privacy.purpose4')}</td>
                <td className="p-3 border-b border-slate-100">{t('privacy.basisLegitimate')}</td>
              </tr>
              <tr>
                <td className="p-3 border-b border-slate-100">{t('privacy.purpose5')}</td>
                <td className="p-3 border-b border-slate-100">{t('privacy.basisContract')}</td>
              </tr>
              <tr>
                <td className="p-3">{t('privacy.purpose6')}</td>
                <td className="p-3">{t('privacy.basisLegal')}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>{t('privacy.purposesMarketing')}</p>
      </Section>

      <Section title={t('privacy.recipientsTitle')}>
        <p>{t('privacy.recipientsIntro', { companyName: LEGAL_ENTITY.companyName })}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-slate-900">{t('privacy.recipientDbLabel')}</strong>
            {t('privacy.recipientDbText')}
          </li>
          <li>
            <strong className="text-slate-900">{t('privacy.recipientStripeLabel')}</strong>
            {t('privacy.recipientStripeText')}
          </li>
          <li>
            <strong className="text-slate-900">{t('privacy.recipientHostingLabel')}</strong>
            {t('privacy.recipientHostingText')}
          </li>
          <li>
            <strong className="text-slate-900">{t('privacy.recipientEmailLabel')}</strong>
            {t('privacy.recipientEmailText')}
          </li>
        </ul>
        <p>{t('privacy.recipientsOutro')}</p>
      </Section>

      <Section title={t('privacy.transfersTitle')}>
        <p>{t('privacy.transfersText')}</p>
      </Section>

      <Section title={t('privacy.retentionTitle')}>
        <p>{t('privacy.retentionIntro')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{t('privacy.retentionItem1')}</li>
          <li>{t('privacy.retentionItem2')}</li>
          <li>{t('privacy.retentionItem3')}</li>
          <li>{t('privacy.retentionItem4')}</li>
        </ul>
      </Section>

      <Section title={t('privacy.rightsTitle')}>
        <p>{t('privacy.rightsIntro')}</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>{t('privacy.right1')}</li>
          <li>{t('privacy.right2')}</li>
          <li>{t('privacy.right3')}</li>
          <li>{t('privacy.right4')}</li>
          <li>{t('privacy.right5')}</li>
          <li>{t('privacy.right6')}</li>
          <li>{t('privacy.right7')}</li>
        </ul>
        <p>{t('privacy.rightsContact', { email: LEGAL_ENTITY.dpoContact })}</p>
      </Section>

      <Section title={t('privacy.cookiesTitle')}>
        <p>{t('privacy.cookiesText1')}</p>
        <p>{t('privacy.cookiesText2')}</p>
      </Section>

      <Section title={t('privacy.securityTitle')}>
        <p>{t('privacy.securityText')}</p>
      </Section>

      <Section title={t('privacy.policyTitle')}>
        <p>{t('privacy.policyText')}</p>
      </Section>
    </div>
  );
};

const PAGE_META: Record<
  LegalPageType,
  { titleKey: string; subtitleKey: string; icon: React.ReactNode }
> = {
  'mentions-legales': {
    titleKey: 'meta.mentions.title',
    subtitleKey: 'meta.mentions.subtitle',
    icon: <FileText className="w-5 h-5" />,
  },
  cgu: {
    titleKey: 'meta.cgu.title',
    subtitleKey: 'meta.cgu.subtitle',
    icon: <ShieldCheck className="w-5 h-5" />,
  },
  confidentialite: {
    titleKey: 'meta.privacy.title',
    subtitleKey: 'meta.privacy.subtitle',
    icon: <Lock className="w-5 h-5" />,
  },
};

export const LegalPage: React.FC<LegalPageProps> = ({ page, onBack }) => {
  const { t } = useTranslation('legal');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [page]);

  const meta = PAGE_META[page];

  return (
    <div className="py-10 lg:py-16 bg-[#F8FAFC] text-slate-900 min-h-[calc(100vh-80px)]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('common.backToSite')}</span>
        </button>

        <header className="space-y-3 pb-6 border-b border-slate-200">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
            <span className="text-amber-600">{meta.icon}</span>
            <span>
              {LEGAL_ENTITY.brand} · {t('common.legalBadge')}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-950">
            {t(meta.titleKey)}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">{t(meta.subtitleKey)}</p>
          <LastUpdated />
        </header>

        <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-sm">
          {page === 'mentions-legales' && <MentionsLegales />}
          {page === 'cgu' && <CGU />}
          {page === 'confidentialite' && <Confidentialite />}
        </div>

        <div className="text-xs text-slate-500 leading-relaxed">
          {t('common.questions')}{' '}
          <a
            href={`mailto:${LEGAL_ENTITY.email}`}
            className="text-amber-700 underline underline-offset-2 hover:text-amber-800"
          >
            {LEGAL_ENTITY.email}
          </a>
          .
        </div>
      </div>
    </div>
  );
};
