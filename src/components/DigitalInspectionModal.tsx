import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useModalDismiss } from '../hooks/useModalDismiss';
import {
  Camera,
  X,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
  FileCheck2,
  Upload,
  RotateCcw,
  Clock,
  UserCheck,
  Lock,
  Star,
} from 'lucide-react';
import { Equipment, BookingRecord, InspectionReport } from '../types';

interface DigitalInspectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipment: Equipment | null;
  booking?: BookingRecord | null;
  type: 'check_in' | 'check_out';
  isTenantSignaling?: boolean;
  onSaveReport: (report: InspectionReport, releaseCaution?: boolean) => void;
  onOpenReview?: (equipment: Equipment) => void;
}

export const DigitalInspectionModal: React.FC<DigitalInspectionModalProps> = ({
  isOpen,
  onClose,
  equipment,
  booking,
  type,
  isTenantSignaling = false,
  onSaveReport,
  onOpenReview,
}) => {
  const { t, i18n } = useTranslation('video');
  useModalDismiss(isOpen, onClose);
  const [photo1, setPhoto1] = useState<string>('');
  const [photo2, setPhoto2] = useState<string>('');
  const [photo3, setPhoto3] = useState<string>('');
  const [cleanliness, setCleanliness] = useState<'impeccable' | 'correct' | 'a_nettoyer'>('impeccable');
  const [functionalStatus, setFunctionalStatus] = useState<'conforme' | 'remarque'>('conforme');
  const [notes, setNotes] = useState('');
  const [validatedByBoth, setValidatedByBoth] = useState(false);
  const [hasDispute, setHasDispute] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [isSuccessStep, setIsSuccessStep] = useState(false);

  if (!isOpen || (!equipment && !booking)) return null;

  const equipName = equipment?.name || booking?.equipmentName || t('inspection.equipmentFallback');
  const cautionAmount = equipment?.depositAmount || booking?.cautionAmount || 300;

  // Pre-load default sample photos if user clicks quick fill
  const handleSimulatePhotos = () => {
    const defaultImg = equipment?.image || booking?.equipmentImage || '';
    if (defaultImg) {
      setPhoto1(defaultImg);
      setPhoto2(defaultImg);
      setPhoto3(defaultImg);
    }
  };

  const handleFileUpload = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const res = reader.result as string;
        if (index === 1) setPhoto1(res);
        if (index === 2) setPhoto2(res);
        if (index === 3) setPhoto3(res);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const photos = [photo1, photo2, photo3].filter(Boolean);

    const shouldReleaseCaution = type === 'check_out' && !hasDispute && !isTenantSignaling;

    const report: InspectionReport = {
      id: `report-${Date.now()}`,
      bookingId: booking?.id || `sim-${Date.now()}`,
      type,
      submittedBy: isTenantSignaling ? 'client' : 'loueur',
      timestamp: new Date().toISOString(),
      photos: photos.length > 0 ? photos : [equipment?.image || ''],
      cleanliness,
      functionalStatus: hasDispute ? 'remarque' : functionalStatus,
      notes: hasDispute && disputeReason ? `[LITIGE SIGNALÉ] ${disputeReason} - ${notes.trim()}` : notes.trim(),
      validatedByOwner: !isTenantSignaling,
      validatedByTenant: true,
      cautionReleased: shouldReleaseCaution,
    };

    onSaveReport(report, shouldReleaseCaution);
    setIsSuccessStep(true);
  };

  const handleFinish = () => {
    setIsSuccessStep(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={i18n.language === 'en' ? 'Equipment condition report' : 'État des lieux'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 ${
                type === 'check_in'
                  ? 'bg-amber-400 text-slate-950'
                  : isTenantSignaling
                  ? 'bg-blue-500 text-white'
                  : 'bg-emerald-500 text-white'
              }`}
            >
              <Camera className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-white">
                  {type === 'check_in'
                    ? t('inspection.titleCheckIn')
                    : isTenantSignaling
                    ? t('inspection.titleTenant')
                    : t('inspection.titleCheckOut')}
                </h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    type === 'check_in'
                      ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                      : isTenantSignaling
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {isTenantSignaling ? t('inspection.badgeTenant') : t('inspection.badgeTimestamped')}
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate max-w-md">
                {t('inspection.subtitle', { name: equipName, amount: cautionAmount })}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label={t('common.close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        {isSuccessStep ? (
          <div className="p-8 text-center space-y-6 my-auto">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
              hasDispute
                ? 'bg-amber-100 text-amber-600'
                : isTenantSignaling
                ? 'bg-blue-100 text-blue-600'
                : 'bg-emerald-100 text-emerald-600'
            }`}>
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <h4 className="text-2xl font-black text-slate-950">
                {type === 'check_in'
                  ? t('inspection.successCheckIn')
                  : isTenantSignaling
                  ? t('inspection.successTenant')
                  : hasDispute
                  ? t('inspection.successDispute')
                  : t('inspection.successReturn')}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600">
                {type === 'check_in'
                  ? t('inspection.successCheckInText', { amount: cautionAmount })
                  : isTenantSignaling
                  ? t('inspection.successTenantText', { amount: cautionAmount })
                  : hasDispute
                  ? t('inspection.successDisputeText', { amount: cautionAmount })
                  : t('inspection.successReturnText', { amount: cautionAmount })}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 max-w-md mx-auto flex items-center justify-between">
              <span className="font-semibold text-slate-900">{t('inspection.dateTime')}</span>
              <span className="font-mono text-slate-500">
                {new Date().toLocaleString(i18n.language === 'fr' ? 'fr-FR' : 'en-GB')}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              {type === 'check_out' && onOpenReview && (
                <button
                  type="button"
                  onClick={() => {
                    const targetEq = equipment || {
                      id: booking?.equipmentId || 'eq-1',
                      name: booking?.equipmentName || equipName,
                      category: booking?.equipmentCategory || '',
                      dailyRate: 30,
                      depositAmount: cautionAmount,
                      image: booking?.equipmentImage || '',
                      description: '',
                      specs: [],
                      partnerArtisan: '',
                      inStock: true,
                    };
                    handleFinish();
                    onOpenReview(targetEq);
                  }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-amber-400/20"
                >
                  <Star className="w-4 h-4 fill-slate-950 text-slate-950" />
                  <span>{t('inspection.leaveReview')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleFinish}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-950 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {t('common.close')}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
            {/* Context Notice */}
            <div className={`p-4 rounded-2xl border text-xs flex items-start gap-3 ${
              isTenantSignaling
                ? 'bg-blue-50/80 border-blue-200 text-blue-900'
                : 'bg-amber-50/80 border-amber-200 text-amber-900'
            }`}>
              <ShieldCheck className={`w-4 h-4 shrink-0 mt-0.5 ${isTenantSignaling ? 'text-blue-700' : 'text-amber-700'}`} />
              <div>
                {isTenantSignaling ? (
                  <>
                    <strong>{t('inspection.tenantNoticeTitle')}</strong> {t('inspection.tenantNoticeText')}
                  </>
                ) : (
                  <>
                    <strong>{t('inspection.ownerNoticeTitle')}</strong> {t('inspection.ownerNoticeText')}
                  </>
                )}
              </div>
            </div>

            {/* Quick Simulation trigger */}
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('inspection.photosTitle')}
              </span>
              <button
                type="button"
                onClick={handleSimulatePhotos}
                className="text-xs text-amber-800 hover:text-amber-950 font-bold bg-amber-100 hover:bg-amber-200 px-3 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>{t('inspection.fillSamplePhotos')}</span>
              </button>
            </div>

            {/* Photo Upload Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Photo 1 */}
              <div className="border border-slate-200 rounded-2xl p-3 bg-slate-50 flex flex-col items-center justify-between min-h-[160px] text-center relative overflow-hidden">
                {photo1 ? (
                  <div className="relative w-full h-full flex flex-col items-center">
                    <img src={photo1} alt="Angle 1" className="w-full h-28 object-cover rounded-xl" />
                    <span className="text-[10px] font-bold text-emerald-800 mt-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {t('inspection.photo1Ok')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhoto1('')}
                      className="absolute top-1 right-1 w-6 h-6 bg-slate-900/80 text-white rounded-full flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-4 hover:bg-slate-100/60 rounded-xl transition-colors">
                    <Camera className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-xs font-bold text-slate-700">{t('inspection.photo1Label')}</span>
                    <span className="text-[10px] text-slate-400">{t('inspection.photo1Hint')}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => handleFileUpload(1, e)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Photo 2 */}
              <div className="border border-slate-200 rounded-2xl p-3 bg-slate-50 flex flex-col items-center justify-between min-h-[160px] text-center relative overflow-hidden">
                {photo2 ? (
                  <div className="relative w-full h-full flex flex-col items-center">
                    <img src={photo2} alt="Angle 2" className="w-full h-28 object-cover rounded-xl" />
                    <span className="text-[10px] font-bold text-emerald-800 mt-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {t('inspection.photo2Ok')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhoto2('')}
                      className="absolute top-1 right-1 w-6 h-6 bg-slate-900/80 text-white rounded-full flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-4 hover:bg-slate-100/60 rounded-xl transition-colors">
                    <Camera className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-xs font-bold text-slate-700">{t('inspection.photo2Label')}</span>
                    <span className="text-[10px] text-slate-400">{t('inspection.photo2Hint')}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => handleFileUpload(2, e)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Photo 3 */}
              <div className="border border-slate-200 rounded-2xl p-3 bg-slate-50 flex flex-col items-center justify-between min-h-[160px] text-center relative overflow-hidden">
                {photo3 ? (
                  <div className="relative w-full h-full flex flex-col items-center">
                    <img src={photo3} alt="Angle 3" className="w-full h-28 object-cover rounded-xl" />
                    <span className="text-[10px] font-bold text-emerald-800 mt-2 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {t('inspection.photo3Ok')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhoto3('')}
                      className="absolute top-1 right-1 w-6 h-6 bg-slate-900/80 text-white rounded-full flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer p-4 hover:bg-slate-100/60 rounded-xl transition-colors">
                    <Camera className="w-6 h-6 text-slate-400 mb-1" />
                    <span className="text-xs font-bold text-slate-700">{t('inspection.photo3Label')}</span>
                    <span className="text-[10px] text-slate-400">{t('inspection.photo3Hint')}</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={(e) => handleFileUpload(3, e)}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Checklist: Propreté & Fonctionnement */}
            <div className="space-y-4 pt-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('inspection.checklistTitle')}
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('inspection.cleanlinessLabel')}</label>
                  <select
                    value={cleanliness}
                    onChange={(e) => setCleanliness(e.target.value as any)}
                    className="w-full h-11 px-3 text-xs font-semibold bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="impeccable">{t('inspection.cleanlinessImpeccable')}</option>
                    <option value="correct">{t('inspection.cleanlinessCorrect')}</option>
                    <option value="a_nettoyer">{t('inspection.cleanlinessDusty')}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">{t('inspection.functionalLabel')}</label>
                  <select
                    value={functionalStatus}
                    onChange={(e) => setFunctionalStatus(e.target.value as any)}
                    className="w-full h-11 px-3 text-xs font-semibold bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="conforme">{t('inspection.functionalOk')}</option>
                    <option value="remarque">{t('inspection.functionalRemark')}</option>
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">
                  {t('inspection.notesLabel')}
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('inspection.notesPlaceholder')}
                  className="w-full h-11 px-3.5 text-xs text-slate-900 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Option Signalement de litige (seulement en check-out par le loueur) */}
            {type === 'check_out' && !isTenantSignaling && (
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-3">
                <label className="flex items-start gap-3 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={hasDispute}
                    onChange={(e) => setHasDispute(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded text-red-600 focus:ring-red-400"
                  />
                  <div>
                    <span className="text-xs font-bold text-red-900 block">
                      {t('inspection.disputeLabel')}
                    </span>
                    <span className="text-[11px] text-amber-800 leading-relaxed block mt-0.5">
                      {t('inspection.disputeHint', { amount: cautionAmount })}
                    </span>
                  </div>
                </label>

                {hasDispute && (
                  <div className="space-y-1.5 pt-1">
                    <label className="text-xs font-bold text-red-950">
                      {t('inspection.disputeReasonLabel')}
                    </label>
                    <input
                      type="text"
                      required={hasDispute}
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      placeholder={t('inspection.disputeReasonPlaceholder')}
                      className="w-full h-11 px-3.5 text-xs text-slate-900 bg-white rounded-xl border border-red-300 focus:outline-none focus:border-red-500"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Validation Checkbox */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={validatedByBoth}
                  onChange={(e) => setValidatedByBoth(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded text-amber-500 focus:ring-amber-400"
                  required
                />
                <span className="text-xs text-slate-700">
                  {isTenantSignaling ? (
                    <>
                      <strong>{t('inspection.attestTenantTitle')}</strong> {t('inspection.attestTenantText')}
                    </>
                  ) : (
                    <>
                      <strong>{t('inspection.attestOwnerTitle')}</strong> {t('inspection.attestOwnerText')}
                    </>
                  )}
                </span>
              </label>
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer text-center"
              >
                {t('common.cancel')}
              </button>

              <button
                type="submit"
                disabled={!validatedByBoth}
                className={`px-7 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                  type === 'check_in'
                    ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-400/20 disabled:opacity-50 disabled:cursor-not-allowed'
                    : isTenantSignaling
                    ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20 disabled:opacity-50 disabled:cursor-not-allowed'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                <span>
                  {type === 'check_in'
                    ? t('inspection.submitCheckIn')
                    : isTenantSignaling
                    ? t('inspection.submitTenant')
                    : hasDispute
                    ? t('inspection.submitDispute')
                    : t('inspection.submitReturn')}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
