import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ShieldCheck,
  CreditCard,
  FileText,
  RefreshCw,
  CheckCircle2,
  Lock,
  Eye,
  QrCode,
  Building2,
  User,
  Printer,
  FileCheck,
} from 'lucide-react';
import { CurrentUser } from '../types';

interface GarantiesPageProps {
  onStartBooking: () => void;
  onExploreCatalog: () => void;
  currentUser?: CurrentUser;
}

export const GarantiesPage: React.FC<GarantiesPageProps> = ({
  onStartBooking,
  onExploreCatalog,
  currentUser,
}) => {
  const { t } = useTranslation('legal');
  const [isContractModalOpen, setIsContractModalOpen] = useState(false);
  const [usePersonalData, setUsePersonalData] = useState(false);

  const hasLoueurProfile =
    currentUser && (currentUser.role === 'loueur_pro' || currentUser.role === 'loueur_particulier');

  return (
    <div className="py-12 lg:py-20 bg-[#F8FAFC] text-slate-900 min-h-[calc(100vh-80px)] space-y-16 font-sans">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header Hero */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{t('garanties.hero.badge')}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-950 tracking-tight leading-tight">
            {t('garanties.hero.titleLine1')} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800">
              {t('garanties.hero.titleLine2')}
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl mx-auto">
            {t('garanties.hero.intro')}
          </p>
        </div>

        {/* Engagement strip — factual only */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex items-start gap-3">
            <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-slate-950">{t('garanties.strip.stripeTitle')}</div>
              <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                {t('garanties.strip.stripeText')}
              </p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex items-start gap-3">
            <Eye className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-slate-950">{t('garanties.strip.inspectionTitle')}</div>
              <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                {t('garanties.strip.inspectionText')}
              </p>
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex items-start gap-3">
            <FileText className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <div className="text-sm font-bold text-slate-950">{t('garanties.strip.contractTitle')}</div>
              <p className="text-[11px] text-slate-600 leading-relaxed mt-0.5">
                {t('garanties.strip.contractText')}
              </p>
            </div>
          </div>
        </div>

        {/* 3 Pillars Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950">{t('garanties.pillars.depositTitle')}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t('garanties.pillars.depositTextBefore')}
              <strong> {t('garanties.pillars.depositTextStrong')}</strong>{' '}
              {t('garanties.pillars.depositTextAfter')}
            </p>
            <ul className="text-xs text-slate-600 space-y-2 pt-2 border-t border-slate-100">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t('garanties.pillars.depositItem1')}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t('garanties.pillars.depositItem2')}</span>
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950">{t('garanties.pillars.contractTitle')}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t('garanties.pillars.contractText')}
            </p>
            <ul className="text-xs text-slate-600 space-y-2 pt-2 border-t border-slate-100">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t('garanties.pillars.contractItem1')}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t('garanties.pillars.contractItem2')}</span>
              </li>
            </ul>
          </div>

          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
              <RefreshCw className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-950">{t('garanties.pillars.returnTitle')}</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {t('garanties.pillars.returnText')}
            </p>
            <ul className="text-xs text-slate-600 space-y-2 pt-2 border-t border-slate-100">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t('garanties.pillars.returnItem1')}</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t('garanties.pillars.returnItem2')}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Deep Dive Section 1: Stripe Caution Diagram */}
        <div className="p-8 sm:p-10 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
              {t('garanties.mechanism.kicker')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-950">
              {t('garanties.mechanism.title')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {t('garanties.mechanism.text')}
            </p>
          </div>

          {/* Steps Visual */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-bold flex items-center justify-center text-xs">
                1
              </div>
              <div className="font-bold text-slate-950 text-sm">{t('garanties.mechanism.step1Title')}</div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                {t('garanties.mechanism.step1Text')}
              </p>
              <div className="text-[11px] text-emerald-700 font-bold tabular-nums">
                {t('garanties.mechanism.step1Footer')}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-bold flex items-center justify-center text-xs">
                2
              </div>
              <div className="font-bold text-slate-950 text-sm">{t('garanties.mechanism.step2Title')}</div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                {t('garanties.mechanism.step2Text')}
              </p>
              <div className="text-[11px] text-amber-700 font-bold">
                {t('garanties.mechanism.step2Footer')}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-bold flex items-center justify-center text-xs">
                3
              </div>
              <div className="font-bold text-slate-950 text-sm">{t('garanties.mechanism.step3Title')}</div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                {t('garanties.mechanism.step3Text')}
              </p>
              <div className="text-[11px] text-blue-700 font-bold">
                {t('garanties.mechanism.step3Footer')}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 font-bold flex items-center justify-center text-xs">
                4
              </div>
              <div className="font-bold text-slate-950 text-sm">{t('garanties.mechanism.step4Title')}</div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                {t('garanties.mechanism.step4Text')}
              </p>
              <div className="text-[11px] text-emerald-700 font-bold">
                {t('garanties.mechanism.step4Footer')}
              </div>
            </div>
          </div>
        </div>

        {/* Deep Dive Section 2: Contract Preview & Specimen Template */}
        <div className="p-8 sm:p-10 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                <FileCheck className="w-3.5 h-3.5 text-amber-600" />
                <span>{t('garanties.contract.kicker')}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                {t('garanties.contract.title')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                {t('garanties.contract.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {hasLoueurProfile && (
                <button
                  type="button"
                  onClick={() => setUsePersonalData(!usePersonalData)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                    usePersonalData
                      ? 'bg-amber-100 text-amber-950 border-amber-300'
                      : 'bg-slate-100 text-slate-700 hover:text-slate-950 border-slate-200'
                  }`}
                >
                  {usePersonalData
                    ? t('garanties.contract.personalDataOn')
                    : t('garanties.contract.personalDataOff')}
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsContractModalOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-sm shadow-amber-400/20"
              >
                <Eye className="w-4 h-4 text-slate-950" />
                <span>{t('garanties.contract.openFull')}</span>
              </button>
            </div>
          </div>

          {/* Clean Contract Specimen Card (vierge et structuré) */}
          <div className="p-6 sm:p-8 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-6 text-xs text-slate-800 shadow-2xs">
            {/* Header Document */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-2">
              <div className="space-y-0.5">
                <div className="text-[11px] font-bold text-amber-800 uppercase tracking-wider">
                  {t('garanties.contract.docTitle')}
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  {t('garanties.contract.docSubtitle')}
                </div>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-slate-700">
                  {t('garanties.contract.docRef')}
                </span>
              </div>
            </div>

            {/* Contract Parties Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-xl bg-white border border-slate-200">
              {/* Party 1: Le Loueur */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 uppercase tracking-wide">
                  <Building2 className="w-4 h-4 text-amber-600" />
                  <span>{t('garanties.contract.party1Title')}</span>
                </div>

                {usePersonalData && hasLoueurProfile ? (
                  <div className="space-y-1 text-slate-700">
                    <div className="font-bold text-slate-950 text-sm">
                      {currentUser && 'companyName' in currentUser
                        ? currentUser.companyName
                        : `${(currentUser as any)?.prenom || ''} ${(currentUser as any)?.nom || ''}`}
                    </div>
                    {currentUser && 'siret' in currentUser && (
                      <div className="text-slate-600">
                        {t('garanties.contract.siretLabel')} :{' '}
                        <span className="font-semibold">{currentUser.siret}</span>
                      </div>
                    )}
                    <div className="text-slate-600">
                      {t('garanties.contract.managerLabel')} :{' '}
                      <span className="font-semibold">
                        {currentUser && 'name' in currentUser
                          ? currentUser.name
                          : currentUser && 'prenom' in currentUser
                          ? `${currentUser.prenom} ${currentUser.nom}`
                          : '-'}
                      </span>
                    </div>
                    <div className="text-slate-500">{currentUser?.email} · {currentUser?.city}</div>
                  </div>
                ) : (
                  <div className="space-y-1.5 text-slate-600 bg-slate-50 p-3 rounded-lg border border-dashed border-slate-300">
                    <div className="text-slate-800 font-semibold italic">
                      {t('garanties.contract.party1NamePlaceholder')}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {t('garanties.contract.party1IdPlaceholder')}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {t('garanties.contract.party1ContactPlaceholder')}
                    </div>
                  </div>
                )}
              </div>

              {/* Party 2: Le Locataire */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 uppercase tracking-wide">
                  <User className="w-4 h-4 text-emerald-600" />
                  <span>{t('garanties.contract.party2Title')}</span>
                </div>

                <div className="space-y-1.5 text-slate-600 bg-slate-50 p-3 rounded-lg border border-dashed border-slate-300">
                  <div className="text-slate-800 font-semibold italic">
                    {t('garanties.contract.party2NamePlaceholder')}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {t('garanties.contract.party2StatusPlaceholder')}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {t('garanties.contract.party2ContactPlaceholder')}
                  </div>
                </div>
              </div>
            </div>

            {/* Articles Details in Contract */}
            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                <div className="text-slate-950 font-bold text-xs uppercase tracking-wide">
                  {t('garanties.contract.article1Title')}
                </div>
                <p className="text-slate-600 leading-relaxed text-xs">
                  {t('garanties.contract.article1TextBefore')}{' '}
                  <span className="font-semibold text-slate-800 italic">
                    {t('garanties.contract.article1Ref')}
                  </span>
                  {t('garanties.contract.article1TextAfter')}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                <div className="text-slate-950 font-bold text-xs uppercase tracking-wide">
                  {t('garanties.contract.article2Title')}
                </div>
                <p className="text-slate-600 leading-relaxed text-xs">
                  {t('garanties.contract.article2TextBefore')}{' '}
                  <span className="font-semibold text-amber-700 italic">
                    {t('garanties.contract.article2Ref')}
                  </span>{' '}
                  {t('garanties.contract.article2TextAfter')}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-1.5">
                <div className="text-slate-950 font-bold text-xs uppercase tracking-wide">
                  {t('garanties.contract.article3Title')}
                </div>
                <p className="text-slate-600 leading-relaxed text-xs">
                  {t('garanties.contract.article3TextBefore')}{' '}
                  <span className="italic font-semibold text-slate-800">
                    {t('garanties.contract.article3Ref')}
                  </span>
                  {t('garanties.contract.article3TextAfter')}
                </p>
              </div>
            </div>

            {/* Signature Blocks Mockup */}
            <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                <div className="text-slate-500 font-semibold text-[11px]">
                  {t('garanties.contract.signatureOwnerLabel')}
                </div>
                <div className="text-slate-900 font-bold">
                  {t('garanties.contract.signatureOwnerTitle')}
                </div>
                <div className="text-[10px] text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>{t('garanties.contract.signatureOwnerNote')}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs space-y-1">
                <div className="text-slate-500 font-semibold text-[11px]">
                  {t('garanties.contract.signatureTenantLabel')}
                </div>
                <div className="text-slate-900 font-bold">
                  {t('garanties.contract.signatureTenantTitle')}
                </div>
                <div className="text-[10px] text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>{t('garanties.contract.signatureTenantNote')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Processus de restitution */}
        <div className="p-8 sm:p-10 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              {t('garanties.return.kicker')}
            </span>
            <h2 className="text-2xl font-bold text-slate-950">
              {t('garanties.return.title')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {t('garanties.return.text')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-extrabold text-sm shadow-xs">
                A
              </div>
              <h4 className="font-bold text-slate-950 text-sm">{t('garanties.return.stepATitle')}</h4>
              <p className="text-slate-600 leading-relaxed text-xs">
                {t('garanties.return.stepAText')}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-extrabold text-sm shadow-xs">
                B
              </div>
              <h4 className="font-bold text-slate-950 text-sm">{t('garanties.return.stepBTitle')}</h4>
              <p className="text-slate-600 leading-relaxed text-xs">
                {t('garanties.return.stepBText')}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-extrabold text-sm shadow-xs">
                C
              </div>
              <h4 className="font-bold text-slate-950 text-sm">{t('garanties.return.stepCTitle')}</h4>
              <p className="text-slate-600 leading-relaxed text-xs">
                {t('garanties.return.stepCText')}
              </p>
            </div>
          </div>
        </div>

        {/* CTA Bottom Banner */}
        <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-slate-950 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-xl sm:text-2xl font-black tracking-tight">
              {t('garanties.cta.title')}
            </h3>
            <p className="text-xs sm:text-sm font-medium text-slate-900 max-w-xl">
              {t('garanties.cta.text')}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExploreCatalog}
              className="px-6 py-3 rounded-xl bg-slate-950 text-white hover:bg-slate-900 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer shadow-md"
            >
              {t('garanties.cta.button')}
            </button>
          </div>
        </div>
      </div>

      {/* Contract Modal Specimen (Complet et Imprimable) */}
      {isContractModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Top Actions */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-600" />
                <h3 className="text-lg font-bold text-slate-950">{t('garanties.modal.title')}</h3>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>{t('garanties.modal.print')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsContractModalOpen(false)}
                  className="text-slate-500 hover:text-slate-900 text-xs font-bold cursor-pointer"
                >
                  {t('garanties.modal.close')}
                </button>
              </div>
            </div>

            {/* Contract Complete Content */}
            <div className="space-y-4 text-xs text-slate-700 leading-relaxed font-sans">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-1">
                <div className="font-bold text-slate-950 uppercase text-xs">
                  {t('garanties.modal.docTitle')}
                </div>
                <div className="text-[11px] text-slate-500">
                  {t('garanties.modal.docSubtitle')}
                </div>
              </div>

              <div className="space-y-3">
                <p>
                  <strong className="text-slate-950">{t('garanties.modal.article1Label')}</strong>{' '}
                  {t('garanties.modal.article1Text')}
                </p>
                <p>
                  <strong className="text-slate-950">{t('garanties.modal.article2Label')}</strong>{' '}
                  {t('garanties.modal.article2Text')}
                </p>
                <p>
                  <strong className="text-slate-950">{t('garanties.modal.article3Label')}</strong>{' '}
                  {t('garanties.modal.article3Text')}
                </p>
                <p>
                  <strong className="text-slate-950">{t('garanties.modal.article4Label')}</strong>{' '}
                  {t('garanties.modal.article4Text')}
                </p>
                <p>
                  <strong className="text-slate-950">{t('garanties.modal.article5Label')}</strong>{' '}
                  {t('garanties.modal.article5Text')}
                </p>
                <p>
                  <strong className="text-slate-950">{t('garanties.modal.article6Label')}</strong>{' '}
                  {t('garanties.modal.article6Text')}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setIsContractModalOpen(false)}
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                {t('garanties.modal.understood')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
