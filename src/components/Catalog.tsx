import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Equipment, BookingRecord } from '../types';
import {
  Check,
  ShieldCheck,
  ArrowRight,
  Plus,
  Sparkles,
  PackageOpen,
  Star,
  QrCode,
  MessageSquare,
  Eye,
  MapPin,
  Lock,
  RefreshCw,
  RotateCcw,
  User,
} from 'lucide-react';
import { EQUIPMENT_CATEGORIES } from '../data/equipment';
import { normalizeText } from '../data/regions';
import { CatalogFilters, EMPTY_CATALOG_FILTERS, hasActiveCatalogFilters } from '../data/catalogFilters';
import { SearchFilterBar } from './SearchFilterBar';
import { getEquipmentAvailability } from '../utils/availability';
import { fetchPublicAvailability, type PublicAvailability } from '../lib/publicAvailability';
import { fetchAllReviews, summarizeByEquipment, subscribeToReviews, type RatingSummary } from '../lib/reviewService';
import { CatalogSkeletonGrid } from './CatalogSkeletonGrid';
import { resolvePublicDisplayName } from '../lib/publicIdentity';
import { useLocale } from '../context/LocaleContext';
import { translateCategoryLabel } from '../lib/categoryLabels';

interface CatalogProps {
  equipmentList: Equipment[];
  selectedEquipmentId: string;
  bookingList?: BookingRecord[];
  isLoading?: boolean;
  filters: CatalogFilters;
  onFiltersChange: (next: CatalogFilters) => void;
  onSelectEquipment: (equipment: Equipment) => void;
  onAddNewEquipment: () => void;
  onOpenPassportModal?: (equipment: Equipment) => void;
  onViewDetails?: (equipment: Equipment, defaultTab?: 'details' | 'avis') => void;
}

export const Catalog: React.FC<CatalogProps> = ({
  equipmentList,
  selectedEquipmentId,
  bookingList = [],
  isLoading = false,
  filters,
  onFiltersChange,
  onSelectEquipment,
  onAddNewEquipment,
  onOpenPassportModal,
  onViewDetails,
}) => {
  const [ratingSummaries, setRatingSummaries] = useState<Record<string, RatingSummary>>({});
  const { t } = useTranslation('catalog');
  const { lang } = useLocale();

  // Les libellés d'état viennent de utils/availability (français, partagé avec
  // d'autres écrans) : on les traduit ici à l'affichage, sans toucher la logique.
  const translateBadge = (label: string): string => {
    const keys: Record<string, string> = {
      Disponible: 'availability.available',
      Loué: 'availability.rented',
      Indisponible: 'availability.unavailable',
      'Annonce suspendue': 'availability.suspended',
    };
    return keys[label] ? t(keys[label]) : label;
  };

  // Avis publics + temps réel : la note affichée est toujours la moyenne réelle.
  // Aucun avis ⇒ « Nouveau » (jamais de 4,9/5 ou 5/5 fabriqué).
  useEffect(() => {
    let cancelled = false;

    const loadReviews = async () => {
      const reviews = await fetchAllReviews();
      if (!cancelled) setRatingSummaries(summarizeByEquipment(reviews));
    };

    void loadReviews();
    const unsubscribe = subscribeToReviews(() => {
      void loadReviews();
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  // Disponibilité réelle de toutes les annonces (y compris les locations des
  // autres utilisateurs), pour que le badge « Loué » ne mente jamais.
  const [publicAvailability, setPublicAvailability] = useState<PublicAvailability>({});

  useEffect(() => {
    let cancelled = false;
    void fetchPublicAvailability().then((availability) => {
      if (!cancelled) setPublicAvailability(availability);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const bookingListWithPublicState = useMemo(() => {
    const knownEquipmentIds = new Set(bookingList.map((booking) => booking.equipmentId));
    const publicEntries = Object.entries(publicAvailability)
      .filter(([equipmentId]) => !knownEquipmentIds.has(equipmentId))
      .map(
        ([equipmentId, endDate]) =>
          ({
            equipmentId,
            status: 'en_cours',
            endDate,
          }) as unknown as BookingRecord
      );
    return [...bookingList, ...publicEntries];
  }, [bookingList, publicAvailability]);

  // Le catalogue public ne présente que les annonces actives et publiées (is_published = true)
  const activeEquipments = useMemo(() => {
    return equipmentList.filter(
      (item) => item.isActive !== false && item.is_published !== false
    );
  }, [equipmentList]);

  // Catégories dynamiques et universelles : prédéfinies + toutes les catégories sur-mesure créées
  const categories = useMemo(() => {
    const listCats = Array.from(new Set(activeEquipments.map((e) => e.category).filter(Boolean)));
    const merged = ['Tous', ...EQUIPMENT_CATEGORIES.filter((c) => c !== 'Tous')];
    listCats.forEach((cat) => {
      if (!merged.includes(cat)) {
        merged.push(cat);
      }
    });
    return merged;
  }, [activeEquipments]);

  const filteredEquipment = useMemo(() => {
    const keyword = normalizeText(filters.keyword);
    const location = normalizeText(filters.location);
    const radius = filters.radius || 'all';

    return activeEquipments.filter((item) => {
      if (filters.category !== 'Tous' && item.category !== filters.category) {
        return false;
      }

      if (filters.region !== 'Toutes' && normalizeText(item.region) !== normalizeText(filters.region)) {
        return false;
      }

      if (keyword) {
        const haystack = normalizeText(`${item.name} ${item.description}`);
        if (!haystack.includes(keyword)) return false;
      }

      if (location) {
        const itemCity = normalizeText(item.city || '');
        const itemPostalCode = (item.postalCode || '').trim();
        const itemRegion = normalizeText(item.region || '');
        const locationHaystack = normalizeText(`${itemCity} ${itemPostalCode} ${itemRegion}`);

        const digits = location.replace(/\D/g, '');

        if (radius === 'exact') {
          if (digits.length >= 4) {
            if (itemPostalCode !== digits && !itemCity.includes(location)) return false;
          } else {
            if (!itemCity.includes(location) && !itemPostalCode.startsWith(digits)) return false;
          }
        } else if (radius === 'dept') {
          const dept = digits.length >= 2 ? digits.slice(0, 2) : '';
          const itemDept = itemPostalCode.length >= 2 ? itemPostalCode.slice(0, 2) : '';

          if (dept && itemDept) {
            if (itemDept !== dept && !locationHaystack.includes(location)) return false;
          } else {
            if (!locationHaystack.includes(location)) return false;
          }
        } else {
          const dept = digits.length >= 2 ? digits.slice(0, 2) : '';
          const itemDept = itemPostalCode.length >= 2 ? itemPostalCode.slice(0, 2) : '';
          const matchesDept = Boolean(dept && itemDept && itemDept === dept);

          if (!locationHaystack.includes(location) && !matchesDept) return false;
        }
      }

      return true;
    });
  }, [activeEquipments, filters]);

  const hasActiveFilters = hasActiveCatalogFilters(filters);

  const resetFilters = () => {
    onFiltersChange(EMPTY_CATALOG_FILTERS);
  };

  return (
    <section id="catalogue" className="py-16 lg:py-24 border-b border-slate-200/80 bg-[#F8FAFC]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-amber-700 tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('header.badge')}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight">
              {t('header.title')}
            </h2>
            <p className="text-sm text-slate-600 max-w-xl">
              {t('header.subtitle')}
            </p>
          </div>

          {/* Loueur Add Equipment CTA */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onAddNewEquipment}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-98 transition-all shadow-sm shadow-amber-400/25 whitespace-nowrap cursor-pointer shrink-0"
              title={t('header.addTitle')}
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{t('header.addListing')}</span>
            </button>
          </div>
        </div>

        {/* Recherche multicritères : mot-clé, catégorie, région, ville / code postal */}
        <SearchFilterBar
          filters={filters}
          onChange={onFiltersChange}
          categories={categories}
          resultCount={filteredEquipment.length}
          totalCount={activeEquipments.length}
          className="mt-8"
        />

        {/* Ergonomic Category Filter Pills (placées juste en haut du catalogue) */}
        <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((category) => {
            const isSelected = filters.category === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onFiltersChange({ ...filters, category })}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-full whitespace-nowrap transition-all duration-200 cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-md shadow-slate-900/15 scale-102 font-bold ring-2 ring-slate-900'
                    : 'bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-100 border border-slate-200 shadow-xs'
                }`}
              >
                <span>{translateCategoryLabel(category, lang)}</span>
                {category === 'Tous' && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isSelected ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {activeEquipments.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Indicateur de synchronisation temps réel */}
        {isLoading && activeEquipments.length > 0 && (
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              <RefreshCw className="w-3 h-3 animate-spin text-amber-600" />
              <span>{t('sync.loading')}</span>
            </span>
          </div>
        )}

        {/* Skeleton Grid pendant le chargement initial quand aucune annonce n'est encore disponible */}
        {isLoading && activeEquipments.length === 0 ? (
          <CatalogSkeletonGrid count={8} />
        ) : filteredEquipment.length === 0 ? (
          <div className="mt-12 py-16 px-6 max-w-xl mx-auto text-center bg-white border border-slate-200/90 rounded-2xl shadow-sm space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-center text-amber-600 shadow-xs">
              <PackageOpen className="w-8 h-8 stroke-[1.75]" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold text-slate-950">
                {activeEquipments.length === 0
                  ? t('empty.noEquipmentTitle')
                  : t('empty.noMatchTitle')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-md mx-auto">
                {activeEquipments.length === 0
                  ? t('empty.noEquipmentText')
                  : t('empty.noMatchText')}
              </p>
            </div>
            <div className="pt-2">
              {activeEquipments.length === 0 ? (
                <button
                  type="button"
                  onClick={onAddNewEquipment}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-98 transition-all shadow-md shadow-amber-400/25 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>{t('empty.addListing')}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-slate-900 hover:bg-slate-800 active:scale-98 transition-all shadow-md cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                  <span>{t('empty.resetFilters')}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Responsive 1/2/3/4 Column Grid */
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredEquipment.map((item) => {
              const isSelected = selectedEquipmentId === item.id;
              const isParticulier = item.ownerType === 'particulier';
              const availability = getEquipmentAvailability(item, bookingListWithPublicState);
              const ratingSummary = ratingSummaries[item.id];
              const reviewCount = ratingSummary?.count || 0;
              const publicOwnerName = resolvePublicDisplayName(item.partnerArtisan, item.ownerName);

              return (
                <div
                  key={item.id}
                  className={`group flex flex-col justify-between rounded-2xl border bg-white overflow-hidden transition-all duration-300 ${
                    isSelected
                      ? 'border-amber-400 ring-2 ring-amber-400/60 shadow-xl shadow-amber-400/10 -translate-y-1'
                      : availability.isRented
                      ? 'border-rose-200/90 hover:border-rose-300 hover:shadow-lg'
                      : 'border-slate-200/90 hover:border-slate-300 hover:shadow-xl hover:-translate-y-1'
                  }`}
                >
                  <div>
                    {/* Card Image Container with 4:3 aspect ratio & hover zoom */}
                    <div
                      onClick={() => onViewDetails?.(item, 'details')}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 cursor-pointer"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        className={`w-full h-full object-cover object-center group-hover:scale-106 transition-transform duration-500 ease-out ${
                          availability.isRented ? 'grayscale-[25%] contrast-[0.95]' : ''
                        }`}
                      />

                      {/* Gradient overlay on hover for image depth */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent pointer-events-none" />

                      {/* Top-left: Loueur Owner Badge (Particulier Vérifié or Pro) */}
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-sm backdrop-blur-md ${
                            isParticulier
                              ? 'bg-emerald-500/90 text-white'
                              : 'bg-slate-900/90 text-amber-300 border border-slate-700'
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>{isParticulier ? t('card.privateVerified') : t('card.proVerified')}</span>
                        </span>
                      </div>

                      {/* Top-right: Prominent Availability badge (Loué / Disponible / Indisponible) */}
                      <div className="absolute top-3 right-3 z-10">
                        {availability.isRented ? (
                          <span
                            className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-rose-600/95 backdrop-blur-md text-white border border-rose-500 shadow-md flex items-center gap-1.5 tracking-wide animate-in fade-in"
                            title={`Équipement loué jusqu'au ${availability.formattedEndDate}`}
                          >
                            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                            <span>
                              {availability.formattedEndDate
                                ? t('card.rentedUntil', { date: availability.formattedEndDate })
                                : t('card.rented')}
                            </span>
                          </span>
                        ) : !availability.isAvailable ? (
                          <span className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-800/90 backdrop-blur-md text-slate-200 border border-slate-700 shadow-xs flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            <span>{translateBadge(availability.badge.label)}</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/95 backdrop-blur-md text-emerald-700 border border-emerald-200/80 shadow-xs flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>{t('availability.available')}</span>
                          </span>
                        )}
                      </div>

                      {/* Bottom-right: Quick View Pill */}
                      {onViewDetails && (
                        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-slate-950/80 text-white backdrop-blur-md border border-slate-700/80 shadow-xs flex items-center gap-1 z-10">
                          <Eye className="w-3 h-3 text-amber-400" />
                          <span>{t('card.sheetAndReviews')}</span>
                        </div>
                      )}
                    </div>

                    {/* Card Content Body */}
                    <div className="p-5 space-y-3">
                      {/* Category & Location */}
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-amber-700 uppercase tracking-wider text-[11px]">
                          {translateCategoryLabel(item.category, lang)}
                        </span>
                        <div className="flex flex-col items-end gap-0.5 text-[11px] text-slate-500 font-medium max-w-[160px]">
                          {item.city && (
                            <span
                              className="inline-flex items-center gap-1 text-slate-600 max-w-full"
                              title={`Zone approximative : ${[item.city, item.postalCode].filter(Boolean).join(' ')}. Lieu précis convenu après paiement.`}
                            >
                              <MapPin className="w-3 h-3 text-amber-500 shrink-0" />
                              <span className="truncate">
                                {item.city}
                                {item.postalCode ? ` (${item.postalCode})` : ''}
                              </span>
                            </span>
                          )}
                          {item.region && (
                            <span className="truncate text-[10px] text-slate-400 max-w-full" title={item.region}>
                              {item.region}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Equipment Name in Bold */}
                      <h3
                        onClick={() => onViewDetails?.(item, 'details')}
                        className="text-base font-bold text-slate-950 group-hover:text-amber-700 transition-colors leading-snug cursor-pointer"
                      >
                        {item.name}
                      </h3>

                      {/* Nom affiché public du loueur (aucun e-mail, aucun état civil complet non consenti) */}
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="text-slate-500 text-[11px]">{t('card.lenderLabel')}</span>
                        <span className="font-semibold text-slate-800 truncate text-[11px]" title={publicOwnerName}>
                          {publicOwnerName}
                        </span>
                      </div>

                      {/* Description */}
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Specs Pills Grid */}
                      {item.specs && item.specs.length > 0 && (
                        <div className="pt-2 grid grid-cols-2 gap-2 border-t border-slate-100 text-[11px]">
                          {item.specs.map((spec, index) => (
                            <div key={index} className="space-y-0.5 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
                              <span className="text-slate-500 block truncate text-[10px]">{spec.label}</span>
                              <span className="text-slate-900 font-semibold block truncate">
                                {spec.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* INNOVATION 4: Matik Trust Score Strip with direct click to reviews */}
                      <button
                        type="button"
                        onClick={() => onViewDetails?.(item, 'avis')}
                        className="pt-2.5 w-full flex items-center justify-between text-[11px] bg-slate-50 hover:bg-amber-50/60 px-2.5 py-1.5 rounded-xl border border-slate-100 hover:border-amber-200 transition-colors text-slate-600 text-left cursor-pointer"
                        title={
                          reviewCount > 0
                            ? `Voir les ${reviewCount} avis vérifiés après location`
                            : 'Aucun avis pour le moment — équipement noté « Nouveau »'
                        }
                      >
                        <div className="flex items-center gap-1 font-bold text-slate-900">
                          <Star
                            className={`w-3.5 h-3.5 ${
                              reviewCount > 0 ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                            }`}
                          />
                          {reviewCount > 0 ? (
                            <>
                              <span>{ratingSummary?.average?.toFixed(1)}</span>
                              <span className="text-slate-400 font-normal">/5</span>
                            </>
                          ) : (
                            <span className="text-slate-500">{t('card.new')}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
                          <ShieldCheck className={`w-3 h-3 ${reviewCount > 0 ? 'text-emerald-600' : 'text-slate-300'}`} />
                          <span>
                            {reviewCount > 0
                              ? t('card.reviewCount', { count: reviewCount })
                              : t('card.noReview')}
                          </span>
                        </div>
                        <span className="text-[10px] text-amber-700 font-semibold underline">
                          {t('card.readReviews')}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Card Bottom: Price, Stripe Deposit Callout & Direct Reserver CTA */}
                  <div className="p-5 pt-0 space-y-3">
                    {/* Daily Rate & Deposit Callout */}
                    <div className="pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-medium text-slate-500 block uppercase tracking-wider">
                          {t('card.rateLabel')}
                        </span>
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black text-slate-950 tabular-nums">
                            {item.dailyRate} €
                          </span>
                          <span className="text-xs text-slate-500 font-medium">{t('card.perDay')}</span>
                        </div>
                      </div>

                      {/* Prominent Caution Display */}
                      <div className="text-right">
                        <div className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-900 bg-amber-50 border border-amber-200/90 px-2.5 py-1 rounded-lg">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>{t('card.deposit', { amount: item.depositAmount })}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 block mt-0.5 font-medium">
                          {t('card.depositNote')}
                        </span>
                      </div>
                    </div>

                    {/* Actions: Direct "Réserver" Button + Review & Passport Triggers */}
                    <div className="flex items-center gap-2">
                      {availability.isRented ? (
                        <button
                          type="button"
                          disabled
                          className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 bg-slate-100 text-slate-400 border border-slate-200/90 cursor-not-allowed shadow-none select-none"
                          title={`Équipement actuellement en cours de location jusqu'au ${availability.formattedEndDate}`}
                        >
                          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">
                            {availability.formattedEndDate
                              ? t('card.rentedReturn', { date: availability.formattedEndDate })
                              : t('card.rented')}
                          </span>
                        </button>
                      ) : !availability.isAvailable ? (
                        <button
                          type="button"
                          disabled
                          className="flex-1 py-2.5 px-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 bg-slate-100 text-slate-400 border border-slate-200/90 cursor-not-allowed shadow-none select-none"
                        >
                          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{availability.badge.label}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectEquipment(item)}
                          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-slate-900 text-white shadow-md ring-2 ring-slate-900'
                              : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-sm shadow-amber-400/20 active:scale-98'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-4 h-4 stroke-[3]" />
                              <span>{t('card.selected')}</span>
                            </>
                          ) : (
                            <>
                              <span>{t('card.book')}</span>
                              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
                            </>
                          )}
                        </button>
                      )}

                      {/* Button to open reviews directly */}
                      {onViewDetails && (
                        <button
                          type="button"
                          onClick={() => onViewDetails(item, 'avis')}
                          className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50 hover:border-amber-300 text-slate-700 hover:text-amber-900 transition-colors cursor-pointer shrink-0"
                          title={t('card.reviewsTitle')}
                        >
                          <MessageSquare className="w-4 h-4 text-amber-600" />
                        </button>
                      )}

                      {onOpenPassportModal && (
                        <button
                          type="button"
                          onClick={() => onOpenPassportModal(item)}
                          className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-colors cursor-pointer shrink-0"
                          title={t('card.passportTitle')}
                        >
                          <QrCode className="w-4 h-4 text-slate-700" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
