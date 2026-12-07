import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { translateCategoryLabel } from '../lib/categoryLabels';
import {
  TrendingUp,
  Sparkles,
  Calculator,
  ShieldCheck,
  ArrowRight,
  Sliders,
  Camera,
  Wrench,
  PartyPopper,
  Car,
  Compass,
  Trees,
  CheckCircle2,
} from 'lucide-react';

interface ProfitSimulatorProps {
  onStartDepot: (suggestedCategory?: string, suggestedName?: string, suggestedPrice?: number) => void;
}

interface EquipmentPreset {
  id: string;
  name: string;
  category: string;
  icon: React.ReactNode;
  defaultDailyRate: number;
  typicalDeposit: number;
  highlight: string;
}

const PRESET_ITEMS: EquipmentPreset[] = [
  {
    id: 'perfo',
    name: 'Perforateur Burineur Pro SDS Max',
    category: 'Bricolage & Outillage BTP',
    icon: <Wrench className="w-4 h-4 text-amber-600" />,
    defaultDailyRate: 25,
    typicalDeposit: 250,
    highlight: 'Très forte demande les week-ends pour travaux & rénovations',
  },
  {
    id: 'drone',
    name: 'Drone 4K Stabilisé DJI Mini Pro',
    category: 'High-Tech & Audiovisuel',
    icon: <Camera className="w-4 h-4 text-indigo-600" />,
    defaultDailyRate: 35,
    typicalDeposit: 350,
    highlight: 'Très prisé pour les mariages, vacances et tournages',
  },
  {
    id: 'sono',
    name: 'Pack Sono 1500W Bluetooth + Micros',
    category: 'Événementiel, Son & Lumière',
    icon: <PartyPopper className="w-4 h-4 text-purple-600" />,
    defaultDailyRate: 35,
    typicalDeposit: 350,
    highlight: 'Loué quasi tous les vendredis et samedis soir',
  },
  {
    id: 'motoculteur',
    name: 'Motoculteur Thermique 7CV Rotovator',
    category: 'Jardin & Espaces Verts',
    icon: <Trees className="w-4 h-4 text-emerald-600" />,
    defaultDailyRate: 30,
    typicalDeposit: 300,
    highlight: 'Forte demande printanière et automnale pour potagers',
  },
  {
    id: 'remorque',
    name: 'Remorque Bâchée Double Essieu 750kg',
    category: 'Véhicules, Remorques & Transport',
    icon: <Car className="w-4 h-4 text-blue-600" />,
    defaultDailyRate: 25,
    typicalDeposit: 250,
    highlight: 'Idéale pour déménagements, transports et vacances',
  },
  {
    id: 'vtt',
    name: 'VTT Électrique Tout Suspendu 29"',
    category: 'Sport, Montagne & Nautisme',
    icon: <Compass className="w-4 h-4 text-orange-600" />,
    defaultDailyRate: 25,
    typicalDeposit: 300,
    highlight: 'Plébiscité les week-ends nature et vacances scolaires',
  },
];

export const ProfitSimulator: React.FC<ProfitSimulatorProps> = ({ onStartDepot }) => {
  const { t } = useTranslation('dashboard');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(PRESET_ITEMS[0].id);
  const [daysPerMonth, setDaysPerMonth] = useState<number>(3);
  const [customPrice, setCustomPrice] = useState<number>(PRESET_ITEMS[0].defaultDailyRate);

  const selectedPreset = useMemo(
    () => PRESET_ITEMS.find((p) => p.id === selectedPresetId) || PRESET_ITEMS[0],
    [selectedPresetId]
  );

  const handleSelectPreset = (preset: EquipmentPreset) => {
    setSelectedPresetId(preset.id);
    setCustomPrice(preset.defaultDailyRate);
  };

  const monthlyEarnings = useMemo(() => {
    return Math.round(customPrice * daysPerMonth);
  }, [customPrice, daysPerMonth]);

  const yearlyEarnings = useMemo(() => {
    return monthlyEarnings * 12;
  }, [monthlyEarnings]);

  return (
    <section className="py-14 sm:py-20 bg-gradient-to-b from-white via-slate-50/50 to-white border-y border-slate-200/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200 shadow-2xs">
            <Calculator className="w-3.5 h-3.5 text-amber-600" />
            <span>{t('sim.badge')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
            {t('sim.title')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            {t('sim.subtitle')}
          </p>
        </div>

        {/* Interactive Simulator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Presets & Controls (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t('sim.step1')}
                </span>
                <span className="text-xs text-amber-800 font-semibold bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                  {t('sim.idealToStart')}
                </span>
              </div>

              {/* Preset Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRESET_ITEMS.map((preset) => {
                  const isSelected = preset.id === selectedPresetId;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`p-3.5 rounded-2xl text-left border transition-all duration-200 flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? 'border-amber-500 bg-amber-50/40 ring-2 ring-amber-400/20 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50 bg-white'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          isSelected ? 'bg-amber-400 text-slate-950' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {preset.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {t(`preset.${preset.id}.name`)}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">{translateCategoryLabel(preset.category)}</div>
                        <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md mt-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span>{t('sim.freePrice')}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Slider 1: Days rented per month */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-bold text-slate-800 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-600" />
                    {t('sim.daysLabel')}
                  </span>
                  <span className="font-extrabold text-base text-slate-950 bg-slate-100 px-3 py-1 rounded-xl border border-slate-200">
                    {t('sim.daysPerMonth', { count: daysPerMonth })}
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  step="1"
                  value={daysPerMonth}
                  onChange={(e) => setDaysPerMonth(Number(e.target.value))}
                  className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>{t('sim.daysScale.occasional')}</span>
                  <span>{t('sim.daysScale.weekend')}</span>
                  <span>{t('sim.daysScale.twoWeekends')}</span>
                  <span>{t('sim.daysScale.regular')}</span>
                </div>
              </div>

              {/* Slider 2: Price per day */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-bold text-slate-800">
                    {t('sim.priceLabel')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min="5"
                      max="300"
                      value={customPrice}
                      onChange={(e) => setCustomPrice(Math.max(5, Number(e.target.value)))}
                      className="w-20 px-2 py-1 text-right font-extrabold text-base text-slate-950 bg-slate-100 rounded-xl border border-slate-200 focus:outline-none focus:border-amber-500"
                    />
                    <span className="text-xs font-bold text-slate-500">{t('sim.perDay')}</span>
                  </div>
                </div>
                <input
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(Number(e.target.value))}
                  className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                  <span>{t('sim.priceScale.accessible')}</span>
                  <span>{t('sim.priceScale.mid')}</span>
                  <span>{t('sim.priceScale.pro')}</span>
                </div>
              </div>
            </div>

            {/* Note on security */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                {t('sim.depositNote')}
              </span>
            </div>
          </div>

          {/* Right: Projected Revenue Card (5 cols) */}
          <div className="lg:col-span-5 rounded-3xl bg-slate-950 text-white p-7 sm:p-9 flex flex-col justify-between shadow-xl relative overflow-hidden border border-slate-800">
            {/* Ambient gold glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {t('sim.estimatedEarnings')}
                </span>
                <span className="text-[11px] font-semibold text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
                  {t('sim.noHiddenFee')}
                </span>
              </div>

              {/* Big Revenue Display */}
              <div className="space-y-1">
                <div className="text-xs text-slate-400 font-medium">{t('sim.monthlyRevenue')}</div>
                <div className="text-5xl sm:text-6xl font-black text-amber-400 tracking-tight tabular-nums flex items-baseline gap-2">
                  <span>+{monthlyEarnings}</span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-white">{t('sim.perMonth')}</span>
                </div>
                <p className="text-xs text-slate-400">
                  {t('sim.yearlyBefore')}{' '}
                  <strong className="text-white font-bold">
                    {yearlyEarnings.toLocaleString('fr-FR')} €
                  </strong>{' '}
                  {t('sim.yearlyAfter')}
                </p>
              </div>

              {/* Key benefits list */}
              <div className="space-y-3 pt-4 border-t border-slate-800/80">
                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{t('sim.benefit.depositTitle')}</strong>{' '}
                    {t('sim.benefit.depositText', { amount: selectedPreset.typicalDeposit })}
                  </span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{t('sim.benefit.contractTitle')}</strong> {t('sim.benefit.contractText')}
                  </span>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>{t('sim.benefit.passportTitle')}</strong> {t('sim.benefit.passportText')}
                  </span>
                </div>
              </div>
            </div>

            {/* Direct CTA */}
            <div className="relative pt-8">
              <button
                type="button"
                onClick={() =>
                  onStartDepot(
                    selectedPreset.category,
                    selectedPreset.name,
                    customPrice
                  )
                }
                className="w-full py-4 px-6 rounded-2xl text-xs sm:text-sm font-extrabold uppercase tracking-wider text-slate-950 bg-amber-400 hover:bg-amber-300 active:scale-98 shadow-lg shadow-amber-400/25 transition-all flex items-center justify-center gap-3 cursor-pointer group"
              >
                <span>{t('sim.cta')}</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5] group-hover:translate-x-1 transition-transform" />
              </button>
              <p className="text-center text-[11px] text-slate-400 mt-2.5">
                {t('sim.ctaNote')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
