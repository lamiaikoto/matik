import React, { useState, useEffect, useMemo } from 'react';
import { Equipment, LoueurProProfile, LoueurParticulierProfile, ClientProfile, CurrentUser, BookingRecord } from '../types';
import { PrivacySettings } from './PrivacySettings';
import { CounterpartContactCard } from './CounterpartContactCard';
import { BookingMessages } from './BookingMessages';
import type { VideoInspectionCategory, VideoInspectionPrefill } from '../lib/videoInspectionService';
import { isEquipmentRented } from '../utils/availability';
import { maskEmail, anonymizeFullName, buildPublicDisplayNameSuggestion } from '../lib/publicIdentity';
import {
  Building2,
  Plus,
  Edit3,
  Power,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Layers,
  ArrowRight,
  TrendingUp,
  FileCheck2,
  Search,
  Lock,
  HeartHandshake,
  MapPin,
  Mail,
  Phone,
  User,
  Check,
  RotateCcw,
  Sparkles,
  Info,
  CheckCircle,
  Hash,
  Briefcase,
  QrCode,
  Camera,
  Calendar,
  Calculator,
  Star,
  MessageSquare,
  LogOut,
  Eye,
  EyeOff,
  Package,
  AlertTriangle,
  Clock,
  ExternalLink,
  Loader2,
  Video,
} from 'lucide-react';
import {
  getStripeConnectStatus,
  startStripeConnectOnboarding,
  getStripeConnectDashboardLink,
  type StripeConnectStatusResponse,
} from '../lib/stripeConnect';

interface LoueurDashboardProps {
  currentUser: CurrentUser;
  equipmentList: Equipment[];
  bookingList?: BookingRecord[];
  initialTab?: 'annonces' | 'reservations' | 'materiel';
  onOpenAddModal: () => void;
  onEditEquipment: (equipment: Equipment) => void;
  onToggleActive: (id: string) => void;
  onDeleteEquipment: (id: string) => void;
  onNavigateToCatalog: () => void;
  onOpenLoginModal: () => void;
  onUpdateProfile: (user: LoueurProProfile | LoueurParticulierProfile) => void;
  onLogout?: () => void;
  onOpenPassportModal?: (equipment: Equipment) => void;
  onOpenInspectionModal?: (
    equipment: Equipment | null,
    booking: BookingRecord | null,
    type: 'check_in' | 'check_out',
    isTenantSignaling?: boolean
  ) => void;
  onReleaseCaution?: (bookingId: string) => void;
  onDisputeCaution?: (bookingId: string, reason: string) => void;
  onEquipmentPostRestitutionAction?: (
    equipmentId: string,
    action: 'available' | 'hide' | 'delete'
  ) => void;
  onOpenProfitSimulator?: () => void;
  onViewReviews?: (equipment: Equipment) => void;
  /** Ouvre l'outil d'état des lieux vidéo, éventuellement prérempli. */
  onOpenVideoInspection?: (prefill?: VideoInspectionPrefill) => void;
}

/** Devine la catégorie d'état des lieux à partir de la catégorie de l'annonce. */
const guessInspectionCategory = (category?: string): VideoInspectionCategory => {
  const value = (category || '').toLowerCase();
  if (/(appart|maison|logement|chambre|studio|immobil|villa|gîte|gite)/.test(value)) return 'logement';
  if (/(véhicule|vehicule|voiture|utilitaire|van|camion|scooter|moto|remorque)/.test(value)) return 'vehicule';
  if (/(événement|evenement|son|hi-fi|hifi|audio|lumière|lumiere|vaisselle|mobilier)/.test(value)) return 'evenementiel';
  if (/(outil|bricolage|btp|chantier|matériel|materiel|jardin|nettoyage|échelle|echelle)/.test(value)) return 'outillage';
  return 'autre';
};

// Reusable Enterprise Floating Input with Leading Icon & Visual Validation States
interface FloatingInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  icon?: React.ReactNode;
  type?: string;
  required?: boolean;
  placeholder?: string;
  helperText?: string;
  errorMessage?: string;
  isValid?: boolean;
  isTouched?: boolean;
  onBlur?: () => void;
  badge?: string;
  autoComplete?: string;
}

const EnterpriseFloatingInput: React.FC<FloatingInputProps> = ({
  id,
  label,
  value,
  onChange,
  icon,
  type = 'text',
  required = false,
  placeholder = '',
  helperText,
  errorMessage,
  isValid = true,
  isTouched = false,
  onBlur,
  badge,
  autoComplete,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const hasValue = Boolean(value && value.length > 0);
  const isFloated = isFocused || hasValue;

  const showError = isTouched && !isValid && Boolean(errorMessage);
  const showSuccess = isTouched && isValid && hasValue;

  return (
    <div className="space-y-1.5 group">
      <div
        className={`relative rounded-2xl border transition-all duration-200 bg-white ${
          showError
            ? 'border-red-400 ring-4 ring-red-500/10 focus-within:border-red-500 focus-within:ring-red-500/20 shadow-xs'
            : showSuccess
            ? 'border-emerald-400 ring-2 ring-emerald-500/10 focus-within:border-emerald-500 focus-within:ring-emerald-500/20 shadow-xs'
            : isFocused
            ? 'border-amber-500 ring-4 ring-amber-400/20 shadow-xs'
            : 'border-slate-200 hover:border-slate-300 shadow-2xs'
        }`}
      >
        {/* Leading icon if provided */}
        {icon && (
          <div
            className={`absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none duration-150 ${
              showError
                ? 'text-red-500'
                : showSuccess
                ? 'text-emerald-600'
                : isFocused
                ? 'text-amber-600'
                : 'text-slate-400'
            }`}
          >
            {icon}
          </div>
        )}

        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => {
            setIsFocused(false);
            onBlur?.();
          }}
          autoComplete={autoComplete}
          required={required}
          placeholder={isFocused ? placeholder : ''}
          className={`block w-full h-14 ${
            icon ? 'pl-11' : 'pl-4'
          } pr-10 pt-5 pb-1.5 text-sm font-semibold text-slate-900 bg-transparent rounded-2xl focus:outline-none placeholder-slate-400/70`}
        />

        {/* Floating Label */}
        <label
          htmlFor={id}
          className={`absolute transition-all duration-150 ease-out pointer-events-none select-none ${
            icon ? 'left-11' : 'left-4'
          } ${
            isFloated
              ? 'top-2 text-[10px] font-bold tracking-wider uppercase'
              : 'top-4 text-sm font-medium'
          } ${
            showError
              ? 'text-red-600'
              : showSuccess
              ? 'text-emerald-700'
              : isFocused
              ? 'text-amber-700'
              : 'text-slate-400'
          }`}
        >
          {label} {required && <span className="text-amber-600 font-bold">*</span>}
        </label>

        {/* Right Status Indicator */}
        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5 pointer-events-none">
          {showError && (
            <span title={errorMessage}>
              <AlertCircle className="w-4 h-4 text-red-500 animate-in fade-in zoom-in-75 duration-150" />
            </span>
          )}
          {showSuccess && (
            <span title="Champ vérifié et conforme">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 animate-in fade-in zoom-in-75 duration-150" />
            </span>
          )}
          {badge && !showError && !showSuccess && (
            <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
              {badge}
            </span>
          )}
        </div>
      </div>

      {/* Validation or Helper Message */}
      {showError ? (
        <p className="text-[11px] text-red-600 font-semibold flex items-center gap-1.5 pl-1 animate-in fade-in slide-in-from-top-1 duration-150">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 text-red-500" />
          <span>{errorMessage}</span>
        </p>
      ) : helperText ? (
        <p className="text-[11px] text-slate-500 pl-1">{helperText}</p>
      ) : null}
    </div>
  );
};

export const LoueurDashboard: React.FC<LoueurDashboardProps> = ({
  currentUser,
  equipmentList,
  bookingList = [],
  initialTab,
  onOpenAddModal,
  onEditEquipment,
  onToggleActive,
  onDeleteEquipment,
  onNavigateToCatalog,
  onOpenLoginModal,
  onUpdateProfile,
  onLogout,
  onOpenPassportModal,
  onOpenInspectionModal,
  onReleaseCaution,
  onDisputeCaution,
  onEquipmentPostRestitutionAction,
  onOpenProfitSimulator,
  onViewReviews,
  onOpenVideoInspection,
}) => {
  const [dashboardTab, setDashboardTab] = useState<'annonces' | 'reservations' | 'materiel'>(() => {
    if (initialTab) return initialTab;
    return currentUser?.role === 'client' ? 'reservations' : 'annonces';
  });

  useEffect(() => {
    if (initialTab) {
      setDashboardTab(initialTab);
    }
  }, [initialTab]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tous');

  // Profile Edit / View state
  const [isEditingProfile, setIsEditingProfile] = useState<boolean>(!currentUser);
  const [profileRole, setProfileRole] = useState<'loueur_pro' | 'loueur_particulier'>(
    currentUser?.role === 'loueur_particulier' ? 'loueur_particulier' : 'loueur_pro'
  );
  const [saveSuccessToast, setSaveSuccessToast] = useState(false);

  // Pro Form Fields
  const [proDisplayName, setProDisplayName] = useState<string>(
    currentUser?.displayName || (currentUser && 'companyName' in currentUser ? currentUser.companyName : '')
  );
  const [proCompanyName, setProCompanyName] = useState<string>(
    currentUser && 'companyName' in currentUser ? currentUser.companyName : ''
  );
  const [proSiret, setProSiret] = useState<string>(
    currentUser && 'siret' in currentUser ? currentUser.siret : ''
  );
  const [proName, setProName] = useState<string>(
    currentUser && 'name' in currentUser ? currentUser.name || '' : ''
  );
  const [proEmail, setProEmail] = useState<string>(
    currentUser && 'email' in currentUser ? currentUser.email : ''
  );
  const [proPhone, setProPhone] = useState<string>(
    currentUser && 'phone' in currentUser ? currentUser.phone : ''
  );
  const [proCity, setProCity] = useState<string>(
    currentUser && 'city' in currentUser ? currentUser.city || '' : ''
  );

  // Particulier Form Fields
  const [particulierDisplayName, setParticulierDisplayName] = useState<string>(
    currentUser?.displayName || (currentUser ? buildPublicDisplayNameSuggestion(currentUser) : '')
  );
  const [particulierPrenom, setParticulierPrenom] = useState<string>(
    currentUser && 'prenom' in currentUser ? currentUser.prenom || '' : ''
  );
  const [particulierNom, setParticulierNom] = useState<string>(
    currentUser && 'nom' in currentUser ? currentUser.nom || '' : ''
  );
  const [particulierEmail, setParticulierEmail] = useState<string>(
    currentUser && 'email' in currentUser ? currentUser.email : ''
  );
  const [particulierPhone, setParticulierPhone] = useState<string>(
    currentUser && 'phone' in currentUser ? currentUser.phone : ''
  );
  const [particulierCity, setParticulierCity] = useState<string>(
    currentUser && 'city' in currentUser ? currentUser.city || '' : ''
  );

  // Field Touched Tracking for enterprise validation on blur
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const markTouched = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  // Sync state if currentUser prop changes
  useEffect(() => {
    if (currentUser) {
      if (currentUser.role === 'loueur_pro') {
        setProfileRole('loueur_pro');
        setProDisplayName(currentUser.displayName || currentUser.companyName || '');
        setProCompanyName(currentUser.companyName || '');
        setProSiret(currentUser.siret || '');
        setProName(currentUser.name || '');
        setProEmail(currentUser.email || '');
        setProPhone(currentUser.phone || '');
        setProCity(currentUser.city || '');
      } else if (currentUser.role === 'loueur_particulier') {
        setProfileRole('loueur_particulier');
        setParticulierDisplayName(currentUser.displayName || buildPublicDisplayNameSuggestion(currentUser) || '');
        setParticulierPrenom(currentUser.prenom || '');
        setParticulierNom(currentUser.nom || '');
        setParticulierEmail(currentUser.email || '');
        setParticulierPhone(currentUser.phone || '');
        setParticulierCity(currentUser.city || '');
      }
      setIsEditingProfile(false);
    } else {
      setIsEditingProfile(true);
    }
  }, [currentUser]);

  // Stripe Connect Express State
  const [connectStatus, setConnectStatus] = useState<StripeConnectStatusResponse | null>(null);
  const [connectLoading, setConnectLoading] = useState<boolean>(false);
  const [connectError, setConnectError] = useState<string | null>(null);

  const fetchConnectStatus = async () => {
    if (!currentUser?.id) return;
    try {
      const status = await getStripeConnectStatus(currentUser.stripeConnectAccountId);
      setConnectStatus(status);
      if (!status.success && status.error) {
        setConnectError(status.error);
      }
    } catch (err: any) {
      console.warn('⚠️ [Stripe Connect] Statut non disponible :', err?.message || err);
      setConnectError(err?.message || 'Impossible de récupérer le statut Stripe Connect.');
    }
  };

  useEffect(() => {
    if (currentUser?.id) {
      void fetchConnectStatus();
    }
  }, [currentUser?.id, currentUser?.stripeConnectAccountId]);

  const handleStartOnboarding = async () => {
    setConnectLoading(true);
    setConnectError(null);
    try {
      const businessType = currentUser?.role === 'loueur_pro' ? 'company' : 'individual';
      const result = await startStripeConnectOnboarding(businessType);
      if (result.success && result.url) {
        window.location.href = result.url;
      } else {
        setConnectError(result.error || "Impossible d'initier la configuration Stripe Connect.");
      }
    } catch (err: any) {
      setConnectError(err?.message || "Une erreur est survenue lors de la redirection vers Stripe.");
    } finally {
      setConnectLoading(false);
    }
  };

  const handleOpenDashboard = async () => {
    setConnectLoading(true);
    setConnectError(null);
    try {
      const result = await getStripeConnectDashboardLink(currentUser?.stripeConnectAccountId);
      if (result.success && result.url) {
        window.open(result.url, '_blank', 'noopener,noreferrer');
      } else {
        setConnectError(result.error || "Impossible d'accéder au tableau de bord Stripe.");
      }
    } catch (err: any) {
      setConnectError(err?.message || "Erreur lors de l'accès au tableau de bord Stripe.");
    } finally {
      setConnectLoading(false);
    }
  };

  // Validation Rules
  const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isValidPhone = (phone: string) => phone.replace(/\D/g, '').length >= 10;
  const isValidSiret = (siret: string) => siret.replace(/\D/g, '').length === 14;

  // Real-time validation computation
  const proValidations = useMemo(() => {
    return {
      companyName: proCompanyName.trim().length >= 2,
      siret: isValidSiret(proSiret),
      name: proName.trim().length >= 2,
      email: isValidEmail(proEmail),
      phone: isValidPhone(proPhone),
      city: proCity.trim().length >= 2,
    };
  }, [proCompanyName, proSiret, proName, proEmail, proPhone, proCity]);

  const particulierValidations = useMemo(() => {
    return {
      prenom: particulierPrenom.trim().length >= 2,
      nom: particulierNom.trim().length >= 2,
      email: isValidEmail(particulierEmail),
      phone: isValidPhone(particulierPhone),
      city: particulierCity.trim().length >= 2,
    };
  }, [particulierPrenom, particulierNom, particulierEmail, particulierPhone, particulierCity]);

  // Overall form validity
  const isProFormValid = Object.values(proValidations).every(Boolean);
  const isParticulierFormValid = Object.values(particulierValidations).every(Boolean);

  const completionCount =
    profileRole === 'loueur_pro'
      ? Object.values(proValidations).filter(Boolean).length
      : Object.values(particulierValidations).filter(Boolean).length;
  const totalCount = profileRole === 'loueur_pro' ? 6 : 5;
  const completionPercent = Math.round((completionCount / totalCount) * 100);

  // Handle SIRET formatting with groups: 834 920 194 00028
  const handleSiretChange = (val: string) => {
    const raw = val.replace(/\D/g, '').slice(0, 14);
    let formatted = raw;
    if (raw.length > 9) {
      formatted = `${raw.slice(0, 3)} ${raw.slice(3, 6)} ${raw.slice(6, 9)} ${raw.slice(9)}`;
    } else if (raw.length > 6) {
      formatted = `${raw.slice(0, 3)} ${raw.slice(3, 6)} ${raw.slice(6)}`;
    } else if (raw.length > 3) {
      formatted = `${raw.slice(0, 3)} ${raw.slice(3)}`;
    }
    setProSiret(formatted);
  };

  // Handle Save Profile
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();

    // Mark all as touched on submit
    if (profileRole === 'loueur_pro') {
      const allTouched = {
        proCompanyName: true,
        proSiret: true,
        proName: true,
        proEmail: true,
        proPhone: true,
        proCity: true,
      };
      setTouched((prev) => ({ ...prev, ...allTouched }));

      if (!isProFormValid) return;

      const updatedUser: LoueurProProfile = {
        id: currentUser?.id || `pro-${Date.now()}`,
        role: 'loueur_pro',
        displayName: proDisplayName.trim() || undefined,
        companyName: proCompanyName.trim(),
        siret: proSiret.trim(),
        name: proName.trim(),
        email: proEmail.trim(),
        phone: proPhone.trim(),
        city: proCity.trim(),
        stripeConnectAccountId: currentUser?.stripeConnectAccountId,
      };
      onUpdateProfile(updatedUser);
    } else {
      const allTouched = {
        particulierPrenom: true,
        particulierNom: true,
        particulierEmail: true,
        particulierPhone: true,
        particulierCity: true,
      };
      setTouched((prev) => ({ ...prev, ...allTouched }));

      if (!isParticulierFormValid) return;

      const updatedUser: LoueurParticulierProfile = {
        id: currentUser?.id || `part-${Date.now()}`,
        role: 'loueur_particulier',
        displayName: particulierDisplayName.trim() || undefined,
        prenom: particulierPrenom.trim(),
        nom: particulierNom.trim(),
        email: particulierEmail.trim(),
        phone: particulierPhone.trim(),
        city: particulierCity.trim(),
        stripeConnectAccountId: currentUser?.stripeConnectAccountId,
      };
      onUpdateProfile(updatedUser);
    }

    setSaveSuccessToast(true);
    setTimeout(() => setSaveSuccessToast(false), 3000);
    setIsEditingProfile(false);
  };

  const isParticulier = currentUser?.role === 'loueur_particulier';
  const isPro = currentUser?.role === 'loueur_pro';

  // Dans l'espace gestion loueur, afficher les équipements appartenant à ce compte
  const myEquipments = useMemo(() => {
    if (!currentUser?.id) return equipmentList;
    const userOwned = equipmentList.filter(
      (item) => item.ownerId === currentUser.id || (Boolean(currentUser.email) && item.ownerEmail === currentUser.email)
    );
    if (userOwned.length > 0) return userOwned;
    return equipmentList.filter((item) => !item.ownerId || item.ownerId === currentUser.id);
  }, [equipmentList, currentUser]);

  const filtered = myEquipments.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'Tous' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalCautionManaged = filtered.reduce((acc, item) => acc + item.depositAmount, 0);
  const activeCount = filtered.filter((i) => i.isActive !== false && i.is_published !== false).length;

  return (
    <div className="py-10 lg:py-16 bg-[#F8FAFC] text-slate-900 min-h-[calc(100vh-80px)] font-sans">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Success Toast */}
        {saveSuccessToast && (
          <div className="p-4 rounded-2xl bg-emerald-500 text-white shadow-lg flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-4 duration-200">
            <div className="flex items-center gap-2 text-sm font-bold">
              <CheckCircle className="w-5 h-5 text-white" />
              <span>Profil loueur mis à jour et validé avec succès !</span>
            </div>
            <span className="text-xs bg-emerald-600 px-2.5 py-1 rounded-lg">Synchronisé</span>
          </div>
        )}

        {/* Loueur Identity & Profile Section */}
        {isEditingProfile ? (
          /* ENTERPRISE TABBED INTERFACE WITH FLOATING LABELS */
          <div className="p-6 sm:p-10 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-8 animate-in fade-in duration-200">
            {/* Top Bar with Description & Help */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Gestion des statuts & coordonnées légales</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                  Gestionnaire de Profil Loueur
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
                  Basculez entre le mode Professionnel et Particulier. Vos coordonnées seront automatiquement reprises sur vos contrats de location numériques et vos empreintes Stripe.
                </p>
              </div>

              {/* Progress & Quick Fill Action */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <div className="px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-3">
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[10px] font-bold text-slate-500">
                      <span>Complétude</span>
                      <span className="text-amber-800 font-extrabold">{completionPercent}%</span>
                    </div>
                    <div className="w-28 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 rounded-full ${
                          completionPercent === 100 ? 'bg-emerald-500' : 'bg-amber-400'
                        }`}
                        style={{ width: `${completionPercent}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-slate-700">
                    {completionCount}/{totalCount}
                  </span>
                </div>
              </div>
            </div>

            {/* Sleek Segmented Tabbed Interface for Pro vs Particulier */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-1.5 bg-slate-100/90 rounded-2xl border border-slate-200/90">
              <button
                type="button"
                onClick={() => setProfileRole('loueur_pro')}
                className={`group relative flex items-start gap-4 p-4 rounded-xl text-left transition-all duration-200 cursor-pointer ${
                  profileRole === 'loueur_pro'
                    ? 'bg-white text-slate-950 shadow-md ring-1 ring-amber-500/20 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 border border-transparent'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
                    profileRole === 'loueur_pro'
                      ? 'bg-amber-400 text-slate-950 shadow-sm shadow-amber-400/30'
                      : 'bg-slate-200/90 text-slate-600 group-hover:bg-slate-300'
                  }`}
                >
                  <Building2 className="w-5 h-5 stroke-[2]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-xs uppercase tracking-wider text-slate-900">
                      Loueur Professionnel
                    </span>
                    <div className="flex items-center gap-1.5">
                      {profileRole === 'loueur_pro' && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 animate-pulse" />
                      )}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          profileRole === 'loueur_pro'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300/80 font-bold'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        SIRET requis
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Artisans, BTP, sociétés et ateliers. Facturation B2B, TVA et attestations pro.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setProfileRole('loueur_particulier')}
                className={`group relative flex items-start gap-4 p-4 rounded-xl text-left transition-all duration-200 cursor-pointer ${
                  profileRole === 'loueur_particulier'
                    ? 'bg-white text-slate-950 shadow-md ring-1 ring-emerald-500/20 border border-slate-200'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-200/70 border border-transparent'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
                    profileRole === 'loueur_particulier'
                      ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/30'
                      : 'bg-slate-200/90 text-slate-600 group-hover:bg-slate-300'
                  }`}
                >
                  <User className="w-5 h-5 stroke-[2]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-xs uppercase tracking-wider text-slate-900">
                      Loueur Particulier
                    </span>
                    <div className="flex items-center gap-1.5">
                      {profileRole === 'loueur_particulier' && (
                        <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
                      )}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          profileRole === 'loueur_particulier'
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300/80 font-bold'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        0 SIRET requis
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Particuliers & propriétaires indépendants. Rentabilisez votre matériel avec caution Stripe.
                  </p>
                </div>
              </button>
            </div>

            {/* Form Section with Floating Labels and Strict Validation States */}
            <form onSubmit={handleSaveProfile} className="space-y-8">
              {profileRole === 'loueur_pro' ? (
                /* PRO FORM CONTENT */
                <div className="space-y-6">
                  {/* Informative Pro Banner */}
                  <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
                    <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold">Espace Professionnel Matik :</strong> Votre numéro SIRET (14 chiffres) est repris sur vos contrats de location numériques et vos empreintes de caution Stripe, sans blocage de fonds.
                    </div>
                  </div>

                  {/* Inputs Grid with floating labels & enterprise spacing */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    <EnterpriseFloatingInput
                      id="proDisplayName"
                      label="Nom public affiché / Enseigne"
                      value={proDisplayName}
                      onChange={setProDisplayName}
                      icon={<User className="w-4 h-4" />}
                      placeholder="Ex: Atelier BTP Moreau"
                      helperText="Nom ou enseigne public visible sur les annonces et menus"
                    />

                    <EnterpriseFloatingInput
                      id="proCompanyName"
                      label="Raison sociale ou Atelier"
                      value={proCompanyName}
                      onChange={setProCompanyName}
                      icon={<Building2 className="w-4 h-4" />}
                      required
                      placeholder="Ex: Atelier BTP & Matériel Moreau"
                      helperText="Le nom commercial affiché aux locataires"
                      errorMessage="La raison sociale doit contenir au moins 2 caractères"
                      isValid={proValidations.companyName}
                      isTouched={Boolean(touched.proCompanyName)}
                      onBlur={() => markTouched('proCompanyName')}
                      autoComplete="organization"
                    />

                    <EnterpriseFloatingInput
                      id="proSiret"
                      label="Numéro SIRET (14 chiffres)"
                      value={proSiret}
                      onChange={handleSiretChange}
                      icon={<Hash className="w-4 h-4" />}
                      required
                      placeholder="Ex: 834 920 194 00028"
                      helperText="Format officiel à 14 chiffres"
                      errorMessage="Le SIRET doit comporter exactement 14 chiffres"
                      isValid={proValidations.siret}
                      isTouched={Boolean(touched.proSiret)}
                      onBlur={() => markTouched('proSiret')}
                      badge="14 chiffres"
                    />

                    <EnterpriseFloatingInput
                      id="proName"
                      label="Nom & Prénom du responsable"
                      value={proName}
                      onChange={setProName}
                      icon={<User className="w-4 h-4" />}
                      required
                      placeholder="Ex: Thomas Moreau"
                      helperText="Personne habilitée pour les remises de clés"
                      errorMessage="Le nom du responsable est obligatoire"
                      isValid={proValidations.name}
                      isTouched={Boolean(touched.proName)}
                      onBlur={() => markTouched('proName')}
                      autoComplete="name"
                    />

                    <EnterpriseFloatingInput
                      id="proEmail"
                      label="Email professionnel"
                      type="email"
                      value={proEmail}
                      onChange={setProEmail}
                      icon={<Mail className="w-4 h-4" />}
                      required
                      placeholder="contact@atelier-moreau.fr"
                      helperText="Réception des contrats et alertes de caution"
                      errorMessage="Adresse e-mail invalide (ex: contact@societe.fr)"
                      isValid={proValidations.email}
                      isTouched={Boolean(touched.proEmail)}
                      onBlur={() => markTouched('proEmail')}
                      autoComplete="email"
                    />

                    <EnterpriseFloatingInput
                      id="proPhone"
                      label="Téléphone professionnel"
                      type="tel"
                      value={proPhone}
                      onChange={setProPhone}
                      icon={<Phone className="w-4 h-4" />}
                      required
                      placeholder="01 45 67 89 00"
                      helperText="Pour coordonner la mise à disposition"
                      errorMessage="Format de téléphone invalide (10 chiffres min)"
                      isValid={proValidations.phone}
                      isTouched={Boolean(touched.proPhone)}
                      onBlur={() => markTouched('proPhone')}
                      autoComplete="tel"
                    />

                    <EnterpriseFloatingInput
                      id="proCity"
                      label="Ville / Dépôt de retrait"
                      value={proCity}
                      onChange={setProCity}
                      icon={<MapPin className="w-4 h-4" />}
                      required
                      placeholder="Ex: Paris & Île-de-France"
                      helperText="Zone géographique où le matériel est retiré"
                      errorMessage="La ville ou localisation est obligatoire"
                      isValid={proValidations.city}
                      isTouched={Boolean(touched.proCity)}
                      onBlur={() => markTouched('proCity')}
                      autoComplete="address-level2"
                    />
                  </div>
                </div>
              ) : (
                /* PARTICULIER FORM CONTENT */
                <div className="space-y-6">
                  {/* Informative Particulier Banner */}
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold">Espace Particulier Simplifié :</strong> Aucun numéro SIRET requis. Vous bénéficiez des mêmes outils : empreinte Stripe sans débit immédiat et contrat de location numérique horodaté.
                    </div>
                  </div>

                  {/* Inputs Grid with floating labels & enterprise spacing */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    <EnterpriseFloatingInput
                      id="particulierDisplayName"
                      label="Pseudo / Nom affiché public"
                      value={particulierDisplayName}
                      onChange={setParticulierDisplayName}
                      icon={<User className="w-4 h-4" />}
                      placeholder="Ex: Maxime R. ou BricoMax"
                      helperText="Seul identifiant public visible sur vos annonces et échanges (vos vrais contacts restent privés)"
                    />

                    <EnterpriseFloatingInput
                      id="particulierPrenom"
                      label="Prénom (civil privé)"
                      value={particulierPrenom}
                      onChange={setParticulierPrenom}
                      icon={<User className="w-4 h-4" />}
                      required
                      placeholder="Ex: Maxime"
                      helperText="Votre prénom usuel"
                      errorMessage="Le prénom doit contenir au moins 2 caractères"
                      isValid={particulierValidations.prenom}
                      isTouched={Boolean(touched.particulierPrenom)}
                      onBlur={() => markTouched('particulierPrenom')}
                      autoComplete="given-name"
                    />

                    <EnterpriseFloatingInput
                      id="particulierNom"
                      label="Nom de famille"
                      value={particulierNom}
                      onChange={setParticulierNom}
                      icon={<User className="w-4 h-4" />}
                      required
                      placeholder="Ex: Robert"
                      helperText="Votre nom de famille officiel"
                      errorMessage="Le nom doit contenir au moins 2 caractères"
                      isValid={particulierValidations.nom}
                      isTouched={Boolean(touched.particulierNom)}
                      onBlur={() => markTouched('particulierNom')}
                      autoComplete="family-name"
                    />

                    <EnterpriseFloatingInput
                      id="particulierEmail"
                      label="Email personnel"
                      type="email"
                      value={particulierEmail}
                      onChange={setParticulierEmail}
                      icon={<Mail className="w-4 h-4" />}
                      required
                      placeholder="maxime.robert@email.fr"
                      helperText="Notifications et copies des contrats signés"
                      errorMessage="Adresse e-mail invalide (ex: nom@email.fr)"
                      isValid={particulierValidations.email}
                      isTouched={Boolean(touched.particulierEmail)}
                      onBlur={() => markTouched('particulierEmail')}
                      autoComplete="email"
                    />

                    <EnterpriseFloatingInput
                      id="particulierPhone"
                      label="Téléphone portable"
                      type="tel"
                      value={particulierPhone}
                      onChange={setParticulierPhone}
                      icon={<Phone className="w-4 h-4" />}
                      required
                      placeholder="06 24 58 91 30"
                      helperText="Pour convenir du rendez-vous de remise"
                      errorMessage="Format de téléphone invalide (10 chiffres min)"
                      isValid={particulierValidations.phone}
                      isTouched={Boolean(touched.particulierPhone)}
                      onBlur={() => markTouched('particulierPhone')}
                      autoComplete="tel"
                    />

                    <EnterpriseFloatingInput
                      id="particulierCity"
                      label="Ville / Quartier de remise"
                      value={particulierCity}
                      onChange={setParticulierCity}
                      icon={<MapPin className="w-4 h-4" />}
                      required
                      placeholder="Ex: Lyon 3e / Part-Dieu"
                      helperText="Où le locataire viendra chercher l'équipement"
                      errorMessage="La ville ou le secteur est obligatoire"
                      isValid={particulierValidations.city}
                      isTouched={Boolean(touched.particulierCity)}
                      onBlur={() => markTouched('particulierCity')}
                    />
                  </div>
                </div>
              )}

              {/* Real-time Contract Preview Strip */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="text-slate-500 font-medium">Aperçu en temps réel sur vos contrats :</span>
                  <strong className="text-slate-900 truncate max-w-xs">
                    {profileRole === 'loueur_pro'
                      ? proCompanyName || 'Raison sociale'
                      : `${particulierPrenom || 'Prénom'} ${particulierNom || 'Nom'}`}
                  </strong>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600 truncate max-w-[150px]">
                    {profileRole === 'loueur_pro' ? proCity || 'Ville' : particulierCity || 'Ville'}
                  </span>
                </div>

                <div className="text-[11px] text-slate-500 font-semibold shrink-0">
                  {profileRole === 'loueur_pro' && proSiret ? `SIRET : ${proSiret}` : 'Particulier'}
                </div>
              </div>

              {/* Form Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
                {currentUser && (
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer text-center"
                  >
                    Annuler les modifications
                  </button>
                )}

                <button
                  type="submit"
                  className="px-7 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-98 shadow-md shadow-amber-400/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Enregistrer mon profil {profileRole === 'loueur_pro' ? 'Pro' : 'Particulier'}</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          /* AFFICHAGE DU PROFIL ENREGISTRÉ (AVEC BOUTON D'ÉDITION DIRECTE) */
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${
                    isParticulier
                      ? 'bg-emerald-500 text-white'
                      : 'bg-amber-400 text-slate-950'
                  }`}
                >
                  {isParticulier ? 'Loueur Particulier' : 'Loueur Professionnel'}
                </span>

                {isParticulier ? (
                  <span className="flex items-center gap-1.5 text-xs text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Profil Particulier Vérifié (0 SIRET requis)
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 text-xs text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Compte Professionnel Vérifié
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
                  {currentUser?.displayName ||
                    (isParticulier && currentUser
                      ? anonymizeFullName(`${currentUser.prenom} ${currentUser.nom}`)
                      : currentUser && 'companyName' in currentUser
                      ? currentUser.companyName
                      : 'Atelier & Matériel')}
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-200 uppercase tracking-wide">
                  Identifiant public
                </span>
              </div>

              {/* Profile Details Strip */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
                {!isParticulier && currentUser && 'siret' in currentUser && (
                  <>
                    <span>
                      SIRET : <strong className="text-slate-950 font-bold">{currentUser.siret}</strong>
                    </span>
                    <span className="text-slate-300">·</span>
                  </>
                )}

                <span>
                  Nom civil (privé) :{' '}
                  <strong className="text-slate-800 font-medium">
                    {isParticulier && currentUser
                      ? `${currentUser.prenom} ${currentUser.nom}`
                      : currentUser && 'name' in currentUser
                      ? currentUser.name
                      : '-'}
                  </strong>
                </span>

                <span className="text-slate-300">·</span>

                <span>
                  Email (protégé) :{' '}
                  <strong className="text-slate-800 font-mono text-[11px]">
                    {currentUser?.email ? maskEmail(currentUser.email) : '-'}
                  </strong>
                </span>

                <span className="text-slate-300">·</span>

                <span>
                  Téléphone (protégé) :{' '}
                  <strong className="text-slate-800 font-mono text-[11px]">
                    {currentUser?.phone ? `${currentUser.phone.slice(0, 4)}••••••` : '-'}
                  </strong>
                </span>

                <span className="text-slate-300">·</span>

                <span>
                  Zone de remise :{' '}
                  <strong className="text-slate-950 font-bold">
                    {currentUser?.city || '-'}
                  </strong>
                </span>
              </div>

              <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Coordonnées directes et adresse protégées : seules les parties d’une réservation payée y ont accès.</span>
              </p>
            </div>

            {/* Action Buttons: Modifier mon profil + Déconnexion + Déposer annonce */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className="px-4 py-3 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                title="Modifier vos informations, passer de pro à particulier ou changer vos coordonnées"
              >
                <Edit3 className="w-4 h-4 text-amber-600" />
                <span>Modifier mes coordonnées</span>
              </button>

              {onLogout && (
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-3.5 py-3 rounded-xl text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100/80 border border-red-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Se déconnecter de votre compte pour changer de profil"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Déconnexion</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenAddModal}
                className="px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-98 shadow-sm shadow-amber-400/25 transition-all flex items-center justify-center gap-2.5 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>+ Déposer une annonce</span>
              </button>
            </div>
          </div>
        )}

        <PrivacySettings />

        {/* Loueur KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
            <div className="text-xs text-slate-500 font-medium">Annonces actives en ligne</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-950 tabular-nums">
              {activeCount}{' '}
              <span className="text-xs font-normal text-slate-500">/ {filtered.length} au catalogue</span>
            </div>
            <p className="text-[11px] text-emerald-700 font-semibold">Prêts pour réservation immédiate</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
            <div className="text-xs text-slate-500 font-medium">Empreintes de caution Stripe</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-700 tabular-nums">
              {totalCautionManaged} €
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Pré-autorisations sans débit immédiat</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
            <div className="text-xs text-slate-500 font-medium">Contrats horodatés</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-950 tabular-nums">
              100%
            </div>
            <p className="text-[11px] text-blue-700 font-semibold">Date et heure enregistrées</p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1">
            <div className="text-xs text-slate-500 font-medium">Réservations suivies</div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tabular-nums">
              {bookingList.length}
            </div>
            <p className="text-[11px] text-slate-500 font-medium">Suivi en temps réel</p>
          </div>
        </div>

        {/* STRIPE CONNECT EXPRESS ONBOARDING & COMMISSION BANNER */}
        <div className={`p-6 rounded-2xl border transition-all duration-200 shadow-xs ${
          connectStatus?.chargesEnabled
            ? 'bg-emerald-50/60 border-emerald-200/80 text-emerald-950'
            : connectStatus?.hasAccount || currentUser?.stripeConnectAccountId
            ? 'bg-amber-50/70 border-amber-200/90 text-amber-950'
            : 'bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-white border-amber-300/80 text-slate-900'
        }`}>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
            <div className="flex items-start gap-4 max-w-2xl">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                connectStatus?.chargesEnabled
                  ? 'bg-emerald-600 text-white'
                  : connectStatus?.hasAccount || currentUser?.stripeConnectAccountId
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-500 text-slate-950'
              }`}>
                {connectStatus?.chargesEnabled ? (
                  <CheckCircle2 className="w-6 h-6 text-white" />
                ) : (
                  <CreditCard className="w-6 h-6" />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-extrabold tracking-tight">
                    {connectStatus?.chargesEnabled
                      ? 'Paiements Stripe Connect Express actifs'
                      : connectStatus?.hasAccount || currentUser?.stripeConnectAccountId
                      ? 'Finalisation de vos paiements requise (Stripe Express)'
                      : 'Versements bancaires automatiques (Stripe Connect Express)'}
                  </h3>
                  {connectStatus?.chargesEnabled && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                      Compte Express lié
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {connectStatus?.chargesEnabled ? (
                    <>
                      Votre compte bancaire est connecté. Lors de chaque réservation validée, la commission de <strong className="text-emerald-900">10 % de la plateforme</strong> est automatiquement prélevée et <strong className="text-emerald-900">90 % du montant</strong> est transféré directement sur votre compte Stripe.
                    </>
                  ) : connectStatus?.hasAccount || currentUser?.stripeConnectAccountId ? (
                    <>
                      Votre compte Express a été créé mais nécessite des informations complémentaires (IBAN, identité) pour autoriser les virements automatiques de vos locations (90 % nets).
                      <br />
                      <strong className="text-amber-900">Tant que cette étape n'est pas terminée, vos annonces ne peuvent pas être réservées</strong> : la plateforme bloque la location, car Stripe ne peut pas encore vous verser le loyer.
                    </>
                  ) : (
                    <>
                      Liez votre compte bancaire pour recevoir automatiquement vos loyers par virement. La plateforme applique automatiquement la répartition : <strong className="text-slate-950">90 % pour vous</strong> et <strong className="text-slate-950">10 % de commission Matik</strong> lors de la validation d'une réservation.
                      <br />
                      <strong className="text-slate-950">Sans compte Stripe actif, vos annonces ne peuvent pas être réservées.</strong>
                    </>
                  )}
                </p>
                {connectError && (
                  <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 p-2 rounded-lg mt-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{connectError}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0 w-full sm:w-auto">
              {connectStatus?.chargesEnabled ? (
                <>
                  <button
                    type="button"
                    onClick={handleOpenDashboard}
                    disabled={connectLoading}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emerald-900 border border-emerald-300 font-bold text-xs uppercase tracking-wider hover:bg-emerald-50 transition shadow-xs cursor-pointer disabled:opacity-50"
                  >
                    {connectLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                    ) : (
                      <ExternalLink className="w-4 h-4 text-emerald-700" />
                    )}
                    <span>Tableau de bord Stripe</span>
                  </button>
                  <button
                    type="button"
                    onClick={fetchConnectStatus}
                    title="Actualiser le statut Stripe"
                    className="p-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-50 transition shadow-xs cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </>
              ) : connectStatus?.hasAccount || currentUser?.stripeConnectAccountId ? (
                <>
                  <button
                    type="button"
                    onClick={handleStartOnboarding}
                    disabled={connectLoading}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs uppercase tracking-wider shadow-sm transition cursor-pointer disabled:opacity-50"
                  >
                    {connectLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <CreditCard className="w-4 h-4 text-white" />
                    )}
                    <span>Finaliser mon inscription Stripe</span>
                  </button>
                  <button
                    type="button"
                    onClick={fetchConnectStatus}
                    title="Actualiser le statut Stripe"
                    className="p-3 rounded-xl bg-white border border-amber-300 text-amber-900 hover:bg-amber-50 transition shadow-xs cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleStartOnboarding}
                  disabled={connectLoading}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all transform active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {connectLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                  ) : (
                    <CreditCard className="w-4 h-4 text-slate-950" />
                  )}
                  <span>Configurer mes paiements (Stripe Connect)</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* SUB-TABS: MES ANNONCES VS RÉSERVATIONS REÇUES */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="inline-flex p-1.5 bg-slate-200/80 rounded-2xl border border-slate-300/80 gap-1.5">
            <button
              type="button"
              onClick={() => setDashboardTab('annonces')}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-150 flex items-center gap-2 cursor-pointer ${
                dashboardTab === 'annonces' || dashboardTab === 'materiel'
                  ? 'bg-white text-slate-950 shadow-sm ring-1 ring-slate-950/10'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-white/50'
              }`}
            >
              <Package className="w-4 h-4 text-amber-600" />
              <span>Mes Annonces</span>
              <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-mono font-bold">
                {myEquipments.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDashboardTab('reservations')}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-150 flex items-center gap-2 cursor-pointer ${
                dashboardTab === 'reservations'
                  ? 'bg-white text-slate-950 shadow-sm ring-1 ring-slate-950/10'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-white/50'
              }`}
            >
              <Calendar className="w-4 h-4 text-emerald-600" />
              <span>Réservations & Cautions Stripe</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-mono font-bold ${
                  bookingList.length > 0
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {bookingList.length}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Accès direct à l'état des lieux vidéo horodaté */}
            {onOpenVideoInspection && (
              <button
                type="button"
                onClick={() => onOpenVideoInspection()}
                className="px-4 py-2.5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-extrabold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs shrink-0"
                title="Filmer un état des lieux vidéo horodaté et partager le lien au client"
              >
                <Video className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline">État des lieux vidéo</span>
                <span className="sm:hidden">Vidéo</span>
              </button>
            )}

            {/* Quick button to add equipment right from the tabs bar */}
            <button
              type="button"
              onClick={onOpenAddModal}
              className="px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs shrink-0"
              title="Déposer une nouvelle annonce d'équipement"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>+ Déposer une annonce</span>
            </button>

            {/* Quick simulator shortcut */}
            {onOpenProfitSimulator && (
              <button
                type="button"
                onClick={onOpenProfitSimulator}
                className="hidden lg:flex px-4 py-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-xs font-bold transition-all items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <Calculator className="w-4 h-4 text-amber-600" />
                <span>Simulateur</span>
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: MES ANNONCES DÉPOSÉES */}
        {dashboardTab === 'annonces' || dashboardTab === 'materiel' ? (
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-black text-slate-950">Mes Annonces Déposées</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200 font-mono">
                    {filtered.length} {filtered.length > 1 ? 'annonces' : 'annonce'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Gérez vos annonces, modifiez vos tarifs et cautions, masquez ou supprimez vos équipements à tout moment.
                </p>
              </div>

              {/* Quick Search */}
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Rechercher dans mes annonces..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Équipement</th>
                    <th className="py-3 px-4">Catégorie</th>
                    <th className="py-3 px-4">Prix / Jour</th>
                    <th className="py-3 px-4 text-amber-700">Caution Stripe</th>
                    <th className="py-3 px-4">Statut Annonce</th>
                    <th className="py-3 px-4 text-right">Actions rapides</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((item) => {
                    const isPublished = item.isActive !== false && item.is_published !== false;
                    const rentInfo = isEquipmentRented(item.id, bookingList);

                    return (
                      <tr
                        key={item.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          !isPublished ? 'bg-slate-50/40 opacity-75' : ''
                        }`}
                      >
                        {/* Name & Photo */}
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-slate-950 text-sm flex items-center gap-2">
                                <span>{item.name}</span>
                              </div>
                              <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                                {item.specs?.[0]?.label}: {item.specs?.[0]?.value}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-4 px-4 text-slate-700 font-semibold">
                          {item.category}
                        </td>

                        {/* Daily Rate */}
                        <td className="py-4 px-4 font-bold text-slate-950 text-sm tabular-nums">
                          {item.dailyRate} € <span className="text-[10px] text-slate-500 font-normal">/j</span>
                        </td>

                        {/* Caution Amount */}
                        <td className="py-4 px-4">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200/90 text-amber-900 font-bold text-sm tabular-nums">
                            <Lock className="w-3.5 h-3.5 text-amber-600" />
                            <span>{item.depositAmount} €</span>
                          </div>
                        </td>

                        {/* Statut Annonce (Disponible, Masquée / Brouillon, En location) */}
                        <td className="py-4 px-4">
                          {rentInfo.isRented ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200 whitespace-nowrap">
                              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                              <span>En location</span>
                              {rentInfo.formattedEndDate && (
                                <span className="text-[10px] text-rose-600 font-semibold">
                                  ({rentInfo.formattedEndDate})
                                </span>
                              )}
                            </span>
                          ) : !isPublished ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300 whitespace-nowrap">
                              <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                              <span>Masquée / Brouillon</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 whitespace-nowrap">
                              <span className="w-2 h-2 rounded-full bg-emerald-500" />
                              <span>Disponible</span>
                            </span>
                          )}
                        </td>

                        {/* Actions (Modifier, Masquer/Réactiver, Supprimer) */}
                        <td className="py-4 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Bouton État des lieux vidéo */}
                            {onOpenVideoInspection && (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenVideoInspection({
                                    itemTitle: item.name,
                                    category: guessInspectionCategory(item.category),
                                    inspectionType: rentInfo.isRented ? 'entree' : 'sortie',
                                  })
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-white transition-colors flex items-center gap-1 font-bold text-xs cursor-pointer shadow-2xs"
                                title="Filmer un état des lieux vidéo horodaté de cet équipement"
                              >
                                <Video className="w-3.5 h-3.5 text-amber-400" />
                                <span>Vidéo</span>
                              </button>
                            )}

                            {/* Bouton Modifier */}
                            <button
                              type="button"
                              onClick={() => onEditEquipment(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-amber-400 hover:text-slate-950 text-slate-700 transition-colors flex items-center gap-1 font-bold text-xs cursor-pointer shadow-2xs"
                              title="Modifier les détails, prix ou caution de l'annonce"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                              <span>Modifier</span>
                            </button>

                            {/* Bouton Masquer / Réactiver */}
                            <button
                              type="button"
                              onClick={() => onToggleActive(item.id)}
                              className={`px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 font-bold text-xs cursor-pointer border ${
                                isPublished
                                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
                              }`}
                              title={
                                isPublished
                                  ? "Masquer l'annonce du catalogue public (conserve l'annonce en brouillon)"
                                  : "Réactiver l'annonce pour la rendre visible sur le catalogue public"
                              }
                            >
                              {isPublished ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                                  <span>Masquer</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>Réactiver</span>
                                </>
                              )}
                            </button>

                            {/* Bouton Supprimer avec confirmation explicite */}
                            <button
                              type="button"
                              onClick={() => {
                                const ok = window.confirm(
                                  `⚠️ Confirmer la suppression ?\n\nÊtes-vous sûr de vouloir supprimer définitivement l'annonce "${item.name}" ?\n\nCette action retirera le matériel du catalogue public de manière irréversible.`
                                );
                                if (ok) {
                                  onDeleteEquipment(item.id);
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 hover:text-red-800 border border-red-200 text-red-600 transition-colors flex items-center gap-1 font-bold text-xs cursor-pointer shadow-2xs"
                              title="Supprimer définitivement cette annonce"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-red-600" />
                              <span>Supprimer</span>
                            </button>

                            {/* Utility icons */}
                            {onOpenPassportModal && (
                              <button
                                type="button"
                                onClick={() => onOpenPassportModal(item)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                title="Voir & Imprimer le Passeport QR Code"
                              >
                                <QrCode className="w-3.5 h-3.5 text-slate-700" />
                              </button>
                            )}

                            {onOpenInspectionModal && (
                              <button
                                type="button"
                                onClick={() => onOpenInspectionModal(item, null, 'check_in')}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                                title="Lancer un état des lieux photo (Check-in)"
                              >
                                <Camera className="w-3.5 h-3.5 text-amber-600" />
                              </button>
                            )}

                            {onViewReviews && (
                              <button
                                type="button"
                                onClick={() => onViewReviews(item)}
                                className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-50 hover:border-amber-300 text-slate-700 hover:text-amber-900 transition-colors cursor-pointer"
                                title="Voir les avis locataires & notes 5 étoiles"
                              >
                                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden space-y-4">
              {filtered.map((item) => {
                const isPublished = item.isActive !== false && item.is_published !== false;
                const rentInfo = isEquipmentRented(item.id, bookingList);

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-white shadow-2xs space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-slate-950 text-sm truncate">{item.name}</div>
                        <div className="text-xs text-slate-500">{item.category}</div>
                        <div className="flex items-center gap-3 mt-1.5 text-xs">
                          <span className="font-extrabold text-slate-950">
                            {item.dailyRate} € <span className="text-[10px] font-normal text-slate-500">/j</span>
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/80 text-[11px]">
                            <Lock className="w-3 h-3 text-amber-600" />
                            {item.depositAmount} €
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Statut Badge */}
                    <div className="pt-1">
                      {rentInfo.isRented ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-rose-50 text-rose-800 border border-rose-200">
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                          <span>En location</span>
                          {rentInfo.formattedEndDate && (
                            <span className="text-[10px] text-rose-600 font-semibold">({rentInfo.formattedEndDate})</span>
                          )}
                        </span>
                      ) : !isPublished ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
                          <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                          <span>Masquée / Brouillon</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span>Disponible</span>
                        </span>
                      )}
                    </div>

                    {/* 3 Main Action Buttons on Mobile */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => onEditEquipment(item)}
                        className="py-2 px-2 rounded-xl bg-slate-100 hover:bg-amber-400 hover:text-slate-950 text-slate-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-amber-600" />
                        <span>Modifier</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleActive(item.id)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer border ${
                          isPublished
                            ? 'bg-slate-100 text-slate-700 border-slate-200'
                            : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                      >
                        {isPublished ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                            <span>Masquer</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Réactiver</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          const ok = window.confirm(
                            `⚠️ Confirmer la suppression ?\n\nÊtes-vous sûr de vouloir supprimer définitivement l'annonce "${item.name}" ?`
                          );
                          if (ok) {
                            onDeleteEquipment(item.id);
                          }
                        }}
                        className="py-2 px-2 rounded-xl bg-red-50 text-red-600 border border-red-200 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-600" />
                        <span>Supprimer</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Empty state */}
            {filtered.length === 0 && (
              <div className="text-center py-12 px-4 rounded-2xl bg-slate-50 border border-dashed border-slate-300 space-y-4">
                <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
                  <Package className="w-6 h-6 text-amber-600" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-900 text-base">Aucune annonce trouvée</h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto">
                    {searchQuery
                      ? 'Aucun matériel ne correspond à votre recherche.'
                      : "Vous n'avez pas encore déposé d'annonce de location de matériel."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onOpenAddModal}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer shadow-xs inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Déposer ma première annonce</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          /* TAB 2: OPTION A - RÉSERVATIONS REÇUES & CAUTIONS STRIPE */
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <h2 className="text-xl font-bold text-slate-950 flex items-center gap-2">
                  <span>
                    {currentUser?.role === 'client'
                      ? 'Mes Réservations & Cautions Stripe'
                      : 'Réservations reçues & Gestion des Cautions Stripe'}
                  </span>
                  <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2.5 py-0.5 rounded-full">
                    Sécurisées
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  {currentUser?.role === 'client'
                    ? 'Retrouvez les coordonnées de vos loueurs (Appel & WhatsApp directs), les dates de location et l’état de vos cautions Stripe.'
                    : 'Gérez les remises en main propre, contactez vos locataires en 1 clic (Appel & WhatsApp) et libérez les cautions au retour sans débit bancaire.'}
                </p>
              </div>

              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Empreintes CB automatiques Stripe</span>
              </div>
            </div>

            {bookingList.length === 0 ? (
              <div className="py-14 text-center max-w-md mx-auto space-y-4">
                <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 mx-auto">
                  <Calendar className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-slate-950">
                    {currentUser?.role === 'client'
                      ? 'Vous n\'avez aucune réservation en cours'
                      : 'Aucune réservation active pour l\'instant'}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {currentUser?.role === 'client'
                      ? 'Parcourez le catalogue d\'équipements pour réserver du matériel avec contrat numérique instantané et caution Stripe sans débit.'
                      : 'Dès qu\'un client effectue une réservation sur votre matériel au catalogue, elle apparaîtra ici avec ses dates, ses coordonnées et l\'empreinte de caution Stripe associée.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onNavigateToCatalog}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Voir les annonces au catalogue
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookingList.map((booking) => {
                  const isCautionReleased = booking.stripeCautionStatus === 'caution_liberee';
                  const isCompleted = booking.status === 'restitue';
                  const isPendingPayment = booking.status === 'pending_payment';
                  const isRestitutionSignaled = booking.status === 'restitution_signalee';
                  const isTenant = currentUser?.role === 'client';
                  // Mise en relation : coordonnées et messagerie débloquées uniquement
                  // après confirmation du paiement par le webhook Stripe.
                  const isPaymentUnlocked =
                    Boolean(booking.paymentConfirmedAt) || !isPendingPayment;

                  return (
                    <div
                      key={booking.id}
                      className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all shadow-2xs space-y-4"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        {/* Equipment info */}
                        <div className="flex items-center gap-3.5">
                          {booking.equipmentImage ? (
                            <img
                              src={booking.equipmentImage}
                              alt={booking.equipmentName}
                              className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                                (e.target as HTMLImageElement).parentElement!.innerHTML =
                                  '<div class="w-14 h-14 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0"><svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10"/></svg></div>';
                              }}
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
                              <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10"/>
                              </svg>
                            </div>
                          )}
                          <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                              {booking.equipmentCategory}
                            </span>
                            <h4 className="text-sm font-extrabold text-slate-950">{booking.equipmentName}</h4>
                            <div className="text-xs text-slate-600 flex items-center gap-2 mt-0.5">
                              <span>Locataire : <strong className="text-slate-900">{booking.clientName}</strong></span>
                              {isPaymentUnlocked && booking.clientPhone && (
                                <>
                                  <span>·</span>
                                  <span>{booking.clientPhone}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Dates & Price Strip */}
                        <div className="flex flex-wrap items-center gap-4 text-xs">
                          <div className="space-y-0.5">
                            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Période</span>
                            <span className="font-bold text-slate-800">
                              Du {booking.startDate} au {booking.endDate} ({booking.days} j)
                            </span>
                          </div>

                          <div className="space-y-0.5">
                            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Location</span>
                            <span className="font-black text-slate-950 text-sm tabular-nums">
                              {booking.totalPrice} €
                            </span>
                          </div>

                          {/* Caution status badge */}
                          <div className="space-y-0.5">
                            <span className="text-[10px] text-slate-400 uppercase block font-semibold">Caution Stripe</span>
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                                isCautionReleased
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : booking.stripeCautionStatus === 'litige_bloque'
                                  ? 'bg-red-50 text-red-800 border border-red-200'
                                  : 'bg-amber-50 text-amber-900 border border-amber-200'
                              }`}
                            >
                              <Lock className={`w-3 h-3 ${isCautionReleased ? 'text-emerald-600' : booking.stripeCautionStatus === 'litige_bloque' ? 'text-red-600' : 'text-amber-600'}`} />
                              <span>{booking.cautionAmount} €</span>
                              <span className="text-[10px] font-normal">
                                {isCautionReleased
                                  ? '· Caution libérée'
                                  : booking.stripeCautionStatus === 'litige_bloque'
                                  ? '· Litige (bloquée)'
                                  : booking.cautionRenewalFailed
                                  ? '· Échec renouvellement'
                                  : isRestitutionSignaled
                                  ? '· Restitution signalée'
                                  : booking.renewalCount && booking.renewalCount > 0
                                  ? `· Renouvelée (x${booking.renewalCount})`
                                  : '· Empreinte Stripe'}
                              </span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Alerte si le renouvellement automatique de la caution a échoué */}
                      {booking.cautionRenewalFailed && (
                        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs flex items-start justify-between gap-3 animate-in fade-in">
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                            <div className="space-y-0.5">
                              <span className="font-extrabold text-red-800 uppercase tracking-wider text-[11px] block">
                                Alerte caution : Renouvellement automatique échoué
                              </span>
                              <p className="text-red-700 leading-relaxed text-[11px]">
                                Le renouvellement périodique de l'empreinte bancaire a échoué ({booking.cautionRenewalError || 'plafond bancaire atteint ou carte expirée'}). Veuillez contacter le locataire pour régulariser l'empreinte de caution.
                              </p>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-900 border border-red-300 uppercase shrink-0">
                            Action requise
                          </span>
                        </div>
                      )}

                      {/* Alerte Loueur : Restitution signalée par le locataire */}
                      {isRestitutionSignaled && !isTenant && (
                        <div className="p-4 rounded-2xl bg-blue-50/90 border border-blue-200 text-blue-950 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3 animate-in fade-in">
                          <div className="flex items-start gap-3">
                            <span className="text-xl shrink-0">📦</span>
                            <div className="space-y-0.5">
                              <span className="font-extrabold text-blue-900 text-xs sm:text-sm block">
                                📦 Le locataire a signalé la restitution
                              </span>
                              <p className="text-blue-700 leading-relaxed text-[11px] sm:text-xs">
                                Le locataire a transmis l&apos;état des lieux de retour. Vérifiez les photos et l&apos;état du matériel puis validez pour libérer l&apos;empreinte de caution Stripe de {booking.cautionAmount} €.
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {onOpenInspectionModal && (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenInspectionModal(
                                    equipmentList.find((e) => e.id === booking.equipmentId) || null,
                                    booking,
                                    'check_out',
                                    false
                                  )
                                }
                                className="px-3.5 py-2 rounded-xl bg-white hover:bg-blue-100 text-blue-900 border border-blue-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                              >
                                <Camera className="w-3.5 h-3.5 text-blue-600" />
                                <span>Vérifier le retour</span>
                              </button>
                            )}
                            {onReleaseCaution && (
                              <button
                                type="button"
                                onClick={() => {
                                  const ok = window.confirm(
                                    `Confirmer la restitution de "${booking.equipmentName}" et libérer immédiatement l'empreinte de caution Stripe de ${booking.cautionAmount} € ?`
                                  );
                                  if (ok) {
                                    onReleaseCaution(booking.id);
                                  }
                                }}
                                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm shadow-emerald-600/20"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Valider & Libérer caution</span>
                              </button>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Mise en relation : coordonnées et messagerie après paiement uniquement */}
                      {isPaymentUnlocked ? (
                        <div className="space-y-3">
                          <CounterpartContactCard
                            counterpartRole={isTenant ? 'loueur' : 'locataire'}
                            name={isTenant ? (booking.ownerName || 'Loueur Matik') : booking.clientName}
                            phone={isTenant ? (booking.ownerPhone || '') : (booking.clientPhone || '')}
                            email={isTenant ? (booking.ownerEmail || '') : (booking.clientEmail || '')}
                            equipmentName={booking.equipmentName}
                          />
                          <BookingMessages
                            bookingId={booking.id}
                            enabled={isPaymentUnlocked}
                            counterpartName={isTenant ? (booking.ownerName || 'votre loueur') : booking.clientName}
                            currentUserRole={currentUser?.role}
                          />
                        </div>
                      ) : (
                        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 flex items-start gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                            <Lock className="w-4 h-4" />
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs font-extrabold text-slate-800">
                              Coordonnées et messagerie verrouillées
                            </p>
                            <p className="text-[11px] leading-relaxed text-slate-600">
                              Le nom, le téléphone, l&apos;e-mail de la contrepartie et le lieu de remise seront
                              débloqués dès la confirmation du paiement de la location. Aucune coordonnée
                              n&apos;est échangée avant cette étape.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Action buttons row */}
                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 text-slate-500">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isCompleted
                                ? 'bg-emerald-500'
                                : isRestitutionSignaled
                                ? 'bg-blue-500 animate-pulse'
                                : booking.status === 'en_cours'
                                ? 'bg-blue-500 animate-pulse'
                                : isPendingPayment
                                ? 'bg-orange-400 animate-pulse'
                                : 'bg-amber-500'
                            }`}
                          />
                          <span className="font-semibold text-slate-800">
                            {isCompleted
                              ? 'Location terminée · Restitution conforme'
                              : isRestitutionSignaled
                              ? (isTenant
                                ? 'Restitution signalée — en attente de validation loueur'
                                : '📦 Restitution signalée par le locataire')
                              : booking.status === 'en_cours'
                              ? 'En cours de location'
                              : isPendingPayment
                              ? '⏳ Paiement Stripe en attente — annonce disponible'
                              : 'En attente de remise des clés'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* État des lieux vidéo horodaté (départ / retour) */}
                          {onOpenVideoInspection && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenVideoInspection({
                                  itemTitle: booking.equipmentName,
                                  category: guessInspectionCategory(booking.equipmentCategory),
                                  inspectionType: booking.status === 'restitution_signalee' || booking.status === 'restitue'
                                    ? 'sortie'
                                    : 'entree',
                                })
                              }
                              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                              title="Filmer l'état des lieux vidéo horodaté de cette réservation"
                            >
                              <Video className="w-3.5 h-3.5 text-amber-600" />
                              <span>État des lieux vidéo</span>
                            </button>
                          )}

                          {/* Pas de boutons d'action pour une réservation en attente de paiement */}
                          {isPendingPayment ? (
                            <span className="px-3.5 py-2 rounded-xl bg-orange-50 text-orange-800 border border-orange-200 font-bold text-xs flex items-center gap-1.5">
                              <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse" />
                              <span>En attente de paiement Stripe</span>
                            </span>
                          ) : (
                            <>
                          {/* En vue LOCATAIRE : Bouton "Signaler la restitution" dès que la location est en cours */}
                          {isTenant && booking.status === 'en_cours' && onOpenInspectionModal && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenInspectionModal(
                                  equipmentList.find((e) => e.id === booking.equipmentId) || null,
                                  booking,
                                  'check_out',
                                  true
                                )
                              }
                              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs transition-colors flex items-center gap-2 cursor-pointer shadow-sm shadow-blue-600/20"
                            >
                              <Package className="w-3.5 h-3.5" />
                              <span>Signaler la restitution</span>
                            </button>
                          )}

                          {/* En vue LOCATAIRE : Statut d'attente quand la restitution est signalée */}
                          {isTenant && isRestitutionSignaled && (
                            <span className="px-3.5 py-2 rounded-xl bg-blue-50 text-blue-900 border border-blue-200 font-bold text-xs flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-blue-600 animate-spin" />
                              <span>Restitution signalée · En attente loueur</span>
                            </span>
                          )}

                          {/* En vue LOUEUR : État des lieux départ & retour */}
                          {!isTenant && onOpenInspectionModal && !isCompleted && !isRestitutionSignaled && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenInspectionModal(
                                  equipmentList.find((e) => e.id === booking.equipmentId) || null,
                                  booking,
                                  booking.status === 'en_cours' ? 'check_out' : 'check_in',
                                  false
                                )
                              }
                              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                            >
                              <Camera className="w-3.5 h-3.5 text-amber-600" />
                              <span>
                                {booking.status === 'en_cours'
                                  ? 'État des lieux retour'
                                  : 'État des lieux départ'}
                              </span>
                            </button>
                          )}

                          {/* En vue LOUEUR : Bouton de validation finale si restitution déjà signalée */}
                          {!isTenant && isRestitutionSignaled && onReleaseCaution && (
                            <button
                              type="button"
                              onClick={() => {
                                const ok = window.confirm(
                                  `Valider la restitution et débloquer la caution Stripe de ${booking.cautionAmount} € pour "${booking.equipmentName}" ?`
                                );
                                if (ok) {
                                  onReleaseCaution(booking.id);
                                }
                              }}
                              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Valider la restitution</span>
                            </button>
                          )}

                          {/* Badge d'état Caution Libérée (ou Litige) une fois terminé */}
                          {isCautionReleased ? (
                            <span className="px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-extrabold text-xs flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Caution libérée</span>
                            </span>
                          ) : booking.stripeCautionStatus === 'litige_bloque' ? (
                            <span className="px-3.5 py-2 rounded-xl bg-red-50 text-red-800 border border-red-200 font-extrabold text-xs flex items-center gap-1.5" title={booking.disputeReason}>
                              <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                              <span>Caution bloquée (Litige)</span>
                            </span>
                          ) : (
                            /* Option de signalement de litige rapide avant validation */
                            onDisputeCaution && !isCompleted && !isTenant && (
                              <button
                                type="button"
                                onClick={() => {
                                  const reason = prompt("Précisez la nature de la retenue ou du litige constaté :");
                                  if (reason && reason.trim()) {
                                    onDisputeCaution(booking.id, reason.trim());
                                  }
                                }}
                                className="px-3 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold transition-colors flex items-center gap-1 cursor-pointer"
                                title="Signaler un dommage et retenir la caution"
                              >
                                <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                                <span>Signaler un litige</span>
                              </button>
                            )
                          )}

                          {/* Reviews Button on completed/active booking */}
                          {onViewReviews && (
                            <button
                              type="button"
                              onClick={() => {
                                const eq = equipmentList.find((e) => e.id === booking.equipmentId) || {
                                  id: booking.equipmentId,
                                  name: booking.equipmentName,
                                  category: booking.equipmentCategory,
                                  dailyRate: 30,
                                  depositAmount: booking.cautionAmount,
                                  image: booking.equipmentImage,
                                  description: '',
                                  specs: [],
                                  partnerArtisan: '',
                                  inStock: true,
                                };
                                onViewReviews(eq);
                              }}
                              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-amber-50 text-slate-800 hover:text-amber-950 font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                              title="Consulter et laisser un avis après location"
                            >
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                              <span>Avis</span>
                            </button>
                          )}
                            </>
                          )}
                        </div>
                      </div>

                      {/* CONTRÔLE POST-RESTITUTION LOUEUR : DISPONIBILITÉ DU MATÉRIEL */}
                      {isCompleted && (
                        <div className="mt-3 pt-3 border-t border-slate-100 bg-slate-50/70 -mx-5 -mb-5 p-4 rounded-b-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs animate-in fade-in duration-200">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            <span className="text-slate-700 font-semibold">
                              Matériel restitué · Statut du matériel pour les prochaines réservations :
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {/* Action 1: Rendre à nouveau disponible */}
                            <button
                              type="button"
                              onClick={() => {
                                onEquipmentPostRestitutionAction?.(booking.equipmentId, 'available');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer"
                              title="Réactive l'annonce sur le catalogue public immédiatement"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Rendre à nouveau disponible</span>
                            </button>

                            {/* Action 2: Désactiver / Masquer */}
                            <button
                              type="button"
                              onClick={() => {
                                onEquipmentPostRestitutionAction?.(booking.equipmentId, 'hide');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                              title="Conserve l'annonce dans votre espace mais la passe en brouillon masqué"
                            >
                              <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                              <span>Désactiver / Masquer</span>
                            </button>

                            {/* Action 3: Supprimer */}
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  confirm(
                                    `Supprimer définitivement l'annonce « ${booking.equipmentName} » de votre compte et du catalogue ?`
                                  )
                                ) {
                                  onEquipmentPostRestitutionAction?.(booking.equipmentId, 'delete');
                                }
                              }}
                              className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
                              title="Supprime définitivement l'annonce"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                              <span>Supprimer</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Info Box: How Stripe Caution Protects Loueurs */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Comment Matik protège chaque loueur (particulier ou pro) ?</span>
            </h3>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              Pour chaque location, le client valide une pré-autorisation Stripe égale à votre caution fixée.
              En cas de dégradation ou de non-restitution, vous pouvez réclamer le débit partiel ou total sous 48h
              avec constat contradictoire.
            </p>
          </div>

          <button
            type="button"
            onClick={onNavigateToCatalog}
            className="px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 transition-colors shrink-0 cursor-pointer"
          >
            Voir la vue client (Catalogue)
          </button>
        </div>
      </div>
    </div>
  );
};
