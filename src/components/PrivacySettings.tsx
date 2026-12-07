import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download, Trash2, ShieldCheck, AlertTriangle, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

/**
 * PrivacySettings — droits RGPD de la personne connectée.
 *
 * - Export : télécharge un fichier JSON avec toutes les données du compte.
 * - Suppression : efface annonces, photos, réservations et compte lui-même,
 *   après une confirmation écrite. La route serveur refuse si une location
 *   est encore en cours.
 */

const getAccessToken = async (): Promise<string> => {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token || '';
};

const readError = async (response: Response, fallback: string): Promise<string> => {
  try {
    const payload = await response.json();
    return payload?.error || payload?.message || fallback;
  } catch {
    return fallback;
  }
};

export const PrivacySettings: React.FC = () => {
  const { t } = useTranslation('dashboard');

  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [error, setError] = useState<string>('');
  const [info, setInfo] = useState<string>('');

  const handleExport = async () => {
    setError('');
    setInfo('');
    setIsExporting(true);

    try {
      const token = await getAccessToken();
      if (!token) {
        setError(t('privacy.errors.session'));
        return;
      }

      const response = await fetch('/api/account', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setError(await readError(response, t('privacy.errors.generic')));
        return;
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `matik-donnees-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setInfo(t('privacy.info.exported'));
    } catch (err: any) {
      setError(err?.message || t('privacy.errors.export'));
    } finally {
      setIsExporting(false);
    }
  };

  const handleDelete = async () => {
    setError('');
    setInfo('');
    setIsDeleting(true);

    try {
      const token = await getAccessToken();
      if (!token) {
        setError(t('privacy.errors.session'));
        return;
      }

      const response = await fetch('/api/account', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        setError(await readError(response, t('privacy.errors.generic')));
        return;
      }

      await supabase.auth.signOut();
      setInfo(t('privacy.info.deleted'));
      window.setTimeout(() => {
        window.location.href = '/';
      }, 1200);
    } catch (err: any) {
      setError(err?.message || t('privacy.errors.delete'));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-slate-900 text-amber-400 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold text-slate-950 tracking-tight">
            {t('privacy.title')}
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
            {t('privacy.subtitle')}
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {error}
        </div>
      )}

      {info && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {info}
        </div>
      )}

      {!isConfirming ? (
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="flex-1 px-4 py-3 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Download className="w-4 h-4 text-slate-700" />
            <span>{isExporting ? t('privacy.exporting') : t('privacy.export')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setIsConfirming(true);
              setError('');
              setInfo('');
            }}
            className="px-4 py-3 rounded-xl text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t('privacy.deleteAccount')}</span>
          </button>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-red-50/70 border border-red-200 space-y-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs text-red-900 leading-relaxed space-y-1">
              <p className="font-bold">{t('privacy.warning.title')}</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>{t('privacy.warning.listings')}</li>
                <li>{t('privacy.warning.tenantBookings')}</li>
                <li>{t('privacy.warning.ownerBookings')}</li>
                <li>{t('privacy.warning.account')}</li>
              </ul>
              <p>{t('privacy.warning.activeBooking')}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsConfirming(false);
                setConfirmText('');
              }}
              className="ml-auto p-1.5 rounded-lg hover:bg-red-100 text-red-700 cursor-pointer shrink-0"
              aria-label={t('privacy.cancelAria')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <label className="block text-[11px] font-bold uppercase tracking-wider text-red-900" htmlFor="confirm-deletion">
            {t('privacy.confirmLabel')}
          </label>
          <input
            id="confirm-deletion"
            type="text"
            value={confirmText}
            onChange={(event) => setConfirmText(event.target.value)}
            placeholder={t('privacy.confirmWord')}
            autoComplete="off"
            className="w-full px-3.5 py-2.5 rounded-xl border border-red-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-400"
          />

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleDelete}
              disabled={confirmText.trim().toUpperCase() !== t('privacy.confirmWord') || isDeleting}
              className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {isDeleting ? t('privacy.deleting') : t('privacy.deleteForever')}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsConfirming(false);
                setConfirmText('');
              }}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {t('privacy.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
