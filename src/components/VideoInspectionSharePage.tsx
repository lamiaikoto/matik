import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Film,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  Tag,
  Trash2,
  Video,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MatikLogo } from './MatikLogo';
import {
  VideoInspection,
  buildInspectionShareUrl,
  deleteInspection,
  fetchVideoInspection,
  formatInspectionDate,
  validateVideoInspection,
} from '../lib/videoInspectionService';

export interface VideoInspectionSharePageProps {
  id: string;
  onNavigateHome: () => void;
}

const copyText = async (value: string): Promise<boolean> => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch {}

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
};

export const VideoInspectionSharePage: React.FC<VideoInspectionSharePageProps> = ({
  id,
  onNavigateHome,
}) => {
  const { t } = useTranslation('video');
  const [inspection, setInspection] = useState<VideoInspection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      const row = await fetchVideoInspection(id);
      if (cancelled) return;

      if (!row) {
        setError(t('share.notFound'));
      } else {
        setInspection(row);
      }
      setLoading(false);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleCopy = useCallback(async () => {
    const ok = await copyText(buildInspectionShareUrl(id));
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  }, [id]);

  const handleValidate = useCallback(async () => {
    if (!inspection || inspection.client_validated_at) return;

    const confirmed = window.confirm(t('share.confirmValidate'));
    if (!confirmed) return;

    setValidating(true);
    setValidationError(null);

    const validatedAt = await validateVideoInspection(inspection.id);

    if (!validatedAt) {
      setValidationError(t('share.validationFailed'));
      setValidating(false);
      return;
    }

    setInspection((current) => (current ? { ...current, client_validated_at: validatedAt } : current));
    setValidating(false);
  }, [inspection]);

  const handleDelete = useCallback(async () => {
    if (!inspection || deleting) return;

    const confirmed = window.confirm(
      inspection.client_validated_at ? t('share.confirmDeleteValidated') : t('share.confirmDelete')
    );
    if (!confirmed) return;

    setDeleting(true);
    setDeleteError(null);
    const result = await deleteInspection(inspection.id);
    if (!result.success) {
      setDeleteError(result.error || t('share.deleteFailed'));
      setDeleting(false);
      return;
    }
    setDeleted(true);
    setDeleting(false);
  }, [inspection, deleting]);

  const isValidated = Boolean(inspection?.client_validated_at);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* En-tête minimal, sans navigation marchande */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <MatikLogo size="sm" onClick={onNavigateHome} />
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
            <Video className="w-3.5 h-3.5 text-amber-600" />
            {t('share.headerBadge')}
          </span>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-4xl px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {t('share.goToSite')}
        </button>

        {loading && (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 flex flex-col items-center gap-3 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
            <p className="text-xs font-semibold">{t('share.loading')}</p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-3xl border border-red-200 bg-red-50 p-8 space-y-3 text-center">
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
            <h1 className="text-sm font-black text-red-900">{t('share.unavailableTitle')}</h1>
            <p className="text-xs text-red-800 leading-relaxed max-w-md mx-auto">
              {typeof error === 'object' && error !== null
                ? (error as any).message || (error as any).error || JSON.stringify(error)
                : String(error)}
            </p>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {t('share.backHome')}
            </button>
          </div>
        )}

        {!loading && inspection && !deleted && (
          <>
            {/* Bandeau titre + statut */}
            <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="px-5 sm:px-7 py-5 border-b border-slate-200 bg-slate-950 text-white space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-widest">
                    <Film className="w-3 h-3" />
                    {t(`typeShort.${inspection.inspection_type}`)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[10px] font-bold text-slate-200">
                    <Tag className="w-3 h-3 text-amber-300" />
                    {t(`category.${inspection.category}`)}
                  </span>
                  {isValidated ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-[10px] font-extrabold text-emerald-300 uppercase tracking-wider">
                      <BadgeCheck className="w-3.5 h-3.5" />
                      {t('share.validatedByClient')}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[10px] font-bold text-slate-200">
                      <Clock className="w-3 h-3 text-amber-300" />
                      {t('share.pendingValidation')}
                    </span>
                  )}
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
                  {inspection.item_title}
                </h1>
              </div>

              {/* Lecteur vidéo : le bandeau date/heure est incrusté dans l'image */}
              <div className="bg-black">
                <video
                  src={inspection.video_url}
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full max-h-[70vh] bg-black"
                >
                  {t('share.videoUnsupported')}
                </video>
              </div>

              <div className="px-5 sm:px-7 py-5 space-y-5">
                {/* Horodatage certifié */}
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3.5 space-y-2">
                  <div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-amber-900">
                    <ShieldCheck className="w-4 h-4" />
                    {t('share.certifiedTimestamp')}
                  </div>
                  <p className="text-sm font-bold text-slate-950">
                    {formatInspectionDate(inspection.server_timestamp, inspection.timezone)}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-700" />
                      {t('share.timezone', { tz: inspection.timezone || 'Europe/Paris' })}
                    </span>
                    {inspection.location_label && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-amber-700" />
                        {inspection.location_label}
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    {t('share.timestampHint')}
                  </p>
                </div>

                {inspection.notes && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 space-y-1.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                      {t('share.notesTitle')}
                    </div>
                    <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
                      {inspection.notes}
                    </p>
                  </div>
                )}

                {/* Partage */}
                <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 space-y-2">
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">
                    {t('share.shareLinkTitle')}
                  </div>
                  <div className="text-[11px] font-mono text-slate-600 break-all">
                    {buildInspectionShareUrl(inspection.id)}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopy()}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? t('share.linkCopied') : t('share.copyLink')}
                  </button>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    {t('share.shareHint')}
                  </p>
                </div>

                {/* Validation client */}
                <div
                  className={`rounded-2xl border px-4 py-4 space-y-3 ${
                    isValidated
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  {isValidated ? (
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-black text-emerald-900">{t('share.validatedByClient')}</p>
                        <p className="text-[11px] text-emerald-800">
                          {t('share.validatedOn', {
                            date: formatInspectionDate(
                              inspection.client_validated_at || inspection.server_timestamp,
                              inspection.timezone
                            ),
                          })}
                        </p>
                        <p className="text-[10px] text-emerald-700 leading-relaxed">
                          {t('share.validatedHint')}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
                          <CalendarCheck2 className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-black text-slate-950">{t('share.confirmTitle')}</p>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {t('share.confirmText')}
                          </p>
                        </div>
                      </div>

                      {validationError && (
                        <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                          {typeof validationError === 'object' && validationError !== null
                            ? (validationError as any).message || (validationError as any).error || JSON.stringify(validationError)
                            : String(validationError)}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() => void handleValidate()}
                        disabled={validating}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 disabled:cursor-not-allowed text-slate-950 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        {validating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-4 h-4" />
                        )}
                        {validating ? t('share.validating') : t('share.confirmCta')}
                      </button>
                    </>
                  )}

                  {/* Suppression (créateur et détenteur du lien) — possible avant ET après validation */}
                  <div className="border-t border-slate-200 pt-3 space-y-2">
                    {deleteError && (
                      <p className="text-[11px] text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                        {typeof deleteError === 'object' && deleteError !== null
                          ? (deleteError as any).message || (deleteError as any).error || JSON.stringify(deleteError)
                          : String(deleteError)}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDelete()}
                      disabled={deleting}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 disabled:opacity-60 disabled:cursor-not-allowed text-rose-700 text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {deleting
                        ? t('share.deleting')
                        : isValidated
                          ? t('share.deleteValidated')
                          : t('share.deleteInspection')}
                    </button>
                    <p className="text-[10px] leading-relaxed text-slate-500">
                      {isValidated ? t('share.deleteHintValidated') : t('share.deleteHint')}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <p className="text-[10px] leading-relaxed text-slate-500">
                {t('share.privacyNote')}
              </p>
            </div>
          </>
        )}

        {!loading && deleted && (
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 space-y-4 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h1 className="text-sm font-black text-emerald-900">{t('share.deletedTitle')}</h1>
            <p className="text-xs text-emerald-800 leading-relaxed max-w-md mx-auto">
              {t('share.deletedText')}
            </p>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {t('share.backHome')}
            </button>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-500">
          <span>© {new Date().getFullYear()} {t('share.footerCopyright')}</span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            {t('share.footerProof')}
          </span>
        </div>
      </footer>
    </div>
  );
};
