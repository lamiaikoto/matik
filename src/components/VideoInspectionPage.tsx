import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Film,
  Home,
  Lock,
  MapPin,
  RefreshCw,
  ScanLine,
  ShieldCheck,
  Trash2,
  Video,
} from 'lucide-react';
import { CurrentUser } from '../types';
import {
  VideoInspection,
  VideoInspectionPrefill,
  buildInspectionShareUrl,
  deleteInspection,
  fetchMyVideoInspections,
  formatInspectionDate,
} from '../lib/videoInspectionService';
import { useTranslation } from 'react-i18next';
import { VideoInspectionStudio } from './VideoInspectionStudio';

export interface VideoInspectionPageProps {
  currentUser?: CurrentUser;
  prefill?: VideoInspectionPrefill | null;
  onNavigateHome: () => void;
}

const STEPS = [
  {
    icon: ScanLine,
    title: 'page.steps.oneTitle',
    text: 'page.steps.oneText',
  },
  {
    icon: Video,
    title: 'page.steps.twoTitle',
    text: 'page.steps.twoText',
  },
  {
    icon: Lock,
    title: 'page.steps.threeTitle',
    text: 'page.steps.threeText',
  },
];

export const VideoInspectionPage: React.FC<VideoInspectionPageProps> = ({
  currentUser,
  prefill,
  onNavigateHome,
}) => {
  const { t } = useTranslation('video');
  const [mine, setMine] = useState<VideoInspection[]>([]);
  const [loadingMine, setLoadingMine] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingInspection, setEditingInspection] = useState<VideoInspection | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const studioRef = useRef<HTMLDivElement | null>(null);

  const loadMine = useCallback(async () => {
    if (!currentUser) {
      setMine([]);
      return;
    }

    setLoadingMine(true);
    try {
      const rows = await fetchMyVideoInspections();
      setMine(rows);
    } finally {
      setLoadingMine(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadMine();
  }, [loadMine]);

  const handleCopy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(buildInspectionShareUrl(id));
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2500);
    } catch {
      setCopiedId(null);
    }
  };

  /** Refaire la vidéo d'un état des lieux non validé : ouvre le studio en mode remplacement. */
  const handleRetake = (row: VideoInspection) => {
    if (row.client_validated_at) return;
    setActionError(null);
    setEditingInspection(row);
    window.setTimeout(() => {
      studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  /** Suppression définitive (ligne + fichier Storage), créateur ou client (lien). */
  const handleDelete = async (row: VideoInspection) => {
    const message = row.client_validated_at
      ? t('page.confirmDeleteValidated')
      : t('page.confirmDelete');
    if (!window.confirm(message)) return;

    setDeletingId(row.id);
    setActionError(null);
    const result = await deleteInspection(row.id);
    if (!result.success) {
      const rawError = result.error || t('page.deleteFailed');
      const msg =
        typeof rawError === 'object' && rawError !== null
          ? (rawError as any).message || (rawError as any).error || JSON.stringify(rawError)
          : String(rawError);
      setActionError(msg);
      setDeletingId(null);
      return;
    }
    setMine((prev) => prev.filter((item) => item.id !== row.id));
    if (editingInspection?.id === row.id) setEditingInspection(null);
    setDeletingId(null);
  };

  return (
    <div className="w-full">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-slate-950 text-white">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,#F59E0B,transparent_45%),radial-gradient(circle_at_80%_0%,#FBBF24,transparent_40%)]" />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-6">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('page.backHome')}
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end gap-8 lg:gap-12">
            <div className="flex-1 space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[10px] font-extrabold uppercase tracking-widest">
                <Film className="w-3.5 h-3.5" />
                {t('page.heroBadge')}
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.05]">
                {t('page.heroTitle')}
                <span className="block text-amber-400">{t('page.heroTitleAccent')}</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                {t('page.heroText')}
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  t('page.chip1'),
                  t('page.chip2'),
                  t('page.chip3'),
                  t('page.chip4'),
                ].map((label) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-semibold text-slate-200"
                  >
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {label}
                  </span>
                ))}
              </div>
            </div>

            <div className="w-full lg:w-72 rounded-2xl border border-white/10 bg-white/5 backdrop-blur px-5 py-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                {t('page.whyTitle')}
              </div>
              <ul className="space-y-2 text-[11px] leading-relaxed text-slate-300">
                <li>• {t('page.why1')}</li>
                <li>• {t('page.why2')}</li>
                <li>• {t('page.why3')}</li>
                <li>• {t('page.why4')}</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* ÉTAPES */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {STEPS.map((step) => (
            <div key={step.title} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center">
                <step.icon className="w-4 h-4" />
              </div>
              <h3 className="text-xs font-extrabold text-slate-900">{t(step.title)}</h3>
              <p className="text-[11px] leading-relaxed text-slate-500">{t(step.text)}</p>
            </div>
          ))}
        </div>

        {/* STUDIO */}
        <section id="studio" ref={studioRef} className="scroll-mt-24 space-y-3">
          {editingInspection && !editingInspection.client_validated_at && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              <RefreshCw className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <strong>{t('page.retakeNoticeTitle')}</strong>{' '}
                {t('page.retakeNoticeText', { name: editingInspection.item_title })}
                <button
                  type="button"
                  onClick={() => setEditingInspection(null)}
                  className="ml-2 underline font-bold hover:no-underline cursor-pointer"
                >
                  {t('page.cancelRetake')}
                </button>
              </div>
            </div>
          )}
          <VideoInspectionStudio
            prefill={prefill}
            onPublished={loadMine}
            existingInspection={editingInspection}
            onReplaced={() => {
              setEditingInspection(null);
              void loadMine();
            }}
          />
        </section>

        {/* MES ÉTATS DES LIEUX */}
        {currentUser && (
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-slate-950 uppercase tracking-wider">
                {t('page.myInspections')}
              </h2>
              <button
                type="button"
                onClick={() => void loadMine()}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
              >
                {t('page.refresh')}
              </button>
            </div>

            {actionError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  {typeof actionError === 'object' && actionError !== null
                    ? (actionError as any).message || (actionError as any).error || JSON.stringify(actionError)
                    : String(actionError)}
                </span>
              </div>
            )}

            {loadingMine && mine.length === 0 ? (
              <p className="text-xs text-slate-500">{t('common.loading')}</p>
            ) : mine.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                {t('page.empty')}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mine.map((inspection) => (
                  <div
                    key={inspection.id}
                    className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {t(`category.${inspection.category}`)}
                        </span>
                        <h3 className="text-xs font-extrabold text-slate-950 truncate">
                          {inspection.item_title}
                        </h3>
                      </div>
                      <span
                        className={`shrink-0 px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                          inspection.inspection_type === 'entree'
                            ? 'bg-amber-100 text-amber-900 border border-amber-200'
                            : 'bg-slate-900 text-white'
                        }`}
                      >
                        {t(`typeShort.${inspection.inspection_type}`)}
                      </span>
                    </div>

                    <div className="space-y-1 text-[11px] text-slate-500">
                      <p>{formatInspectionDate(inspection.server_timestamp, inspection.timezone)}</p>
                      {inspection.location_label && (
                        <p className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-amber-600" />
                          {inspection.location_label}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      {inspection.client_validated_at ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-700">
                          <CheckCircle2 className="w-3 h-3" />
                          {t('page.validatedLocked')}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-500">
                          {t('page.pendingValidation')}
                        </span>
                      )}

                      {inspection.client_validated_at && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                          <Lock className="w-3 h-3" />
                          {t('page.noReplaceHint')}
                        </span>
                      )}

                      <div className="ml-auto flex items-center gap-1.5 flex-wrap justify-end">
                        {!inspection.client_validated_at && (
                          <button
                            type="button"
                            onClick={() => handleRetake(inspection)}
                            disabled={deletingId === inspection.id}
                            title={t('page.retakeTitle')}
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-[10px] font-bold text-amber-800 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <RefreshCw className="w-3 h-3" />
                            {t('page.retake')}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDelete(inspection)}
                          disabled={deletingId === inspection.id}
                                                      title={t('page.deleteTitle')}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-[10px] font-bold text-rose-700 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3" />
                          {deletingId === inspection.id ? '…' : t('common.delete')}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleCopy(inspection.id)}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[10px] font-bold text-slate-700 transition-colors cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          {copiedId === inspection.id ? t('page.copied') : t('page.link')}
                        </button>
                        <a
                          href={`/etat-des-lieux/${inspection.id}`}
                          className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-[10px] font-bold text-white transition-colors"
                        >
                          <ExternalLink className="w-3 h-3" />
                          {t('page.open')}
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* USAGES */}
        <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-7 space-y-4">
          <div className="flex items-center gap-2">
            <Home className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-black text-slate-950 uppercase tracking-wider">
              {t('page.useCasesTitle')}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] leading-relaxed text-slate-600">
            <p>
              <strong className="text-slate-900">{t('page.useCase1Title')}</strong>{' '}
              {t('page.useCase1Text')}
            </p>
            <p>
              <strong className="text-slate-900">{t('page.useCase2Title')}</strong>{' '}
              {t('page.useCase2Text')}
            </p>
            <p>
              <strong className="text-slate-900">{t('page.useCase3Title')}</strong>{' '}
              {t('page.useCase3Text')}
            </p>
            <p>
              <strong className="text-slate-900">{t('page.useCase4Title')}</strong>{' '}
              {t('page.useCase4Text')}
            </p>
          </div>
          <p className="text-[11px] text-slate-500 border-t border-slate-200 pt-3">
            {t('page.privacyNote')}
          </p>
        </section>
      </div>
    </div>
  );
};
