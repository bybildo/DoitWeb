import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, Clock, Sparkles, X, Zap } from 'lucide-react';
import { useGlobalBuild } from '@contexts/GlobalContext';
import { useGetUserSettingsAsync, useUpdateUserSettings } from '@hooks/UserQueryHools';
import type { UpdateUserSettingsRequest } from '@api/dtos';
import SimpleButton from '@components/ui/SimpleButton';

type PresetId = '1' | '2' | '3' | '4' | '5';

interface PresetThreshold {
  id: PresetId;
  startEnergy: number;
  endEnergy: number;
  startPercent: number;
  endPercent: number;
}

// Рівномірний розподіл 5 пресетів по 20% ширини слайдера кожен
const PRESET_THRESHOLDS: PresetThreshold[] = [
  { id: '1', startEnergy: 5, endEnergy: 15, startPercent: 0, endPercent: 20 },
  { id: '2', startEnergy: 15, endEnergy: 30, startPercent: 20, endPercent: 40 },
  { id: '3', startEnergy: 30, endEnergy: 60, startPercent: 40, endPercent: 60 },
  { id: '4', startEnergy: 60, endEnergy: 90, startPercent: 60, endPercent: 80 },
  { id: '5', startEnergy: 90, endEnergy: 100, startPercent: 80, endPercent: 100 },
];

const MIN_ENERGY = 5;
const MAX_ENERGY = 100;

function getPresetIdByEnergy(energy: number): PresetId {
  for (let i = PRESET_THRESHOLDS.length - 1; i >= 0; i--) {
    if (energy >= PRESET_THRESHOLDS[i].startEnergy) {
      return PRESET_THRESHOLDS[i].id;
    }
  }
  return '1';
}

// Перетворення реальної енергії (5..100) у позицію на слайдері (0..100%)
function energyToSliderPos(energy: number): number {
  const clamped = Math.min(MAX_ENERGY, Math.max(MIN_ENERGY, energy));
  const segment =
    PRESET_THRESHOLDS.find((s) => clamped >= s.startEnergy && clamped <= s.endEnergy) ||
    PRESET_THRESHOLDS[0];

  const ratio = (clamped - segment.startEnergy) / (segment.endEnergy - segment.startEnergy);
  return segment.startPercent + ratio * (segment.endPercent - segment.startPercent);
}

// Перетворення позиції слайдера (0..100%) у ціле число енергії (5..100)
function sliderPosToEnergy(percent: number): number {
  const clamped = Math.min(100, Math.max(0, percent));
  const segment =
    PRESET_THRESHOLDS.find((s) => clamped >= s.startPercent && clamped <= s.endPercent) ||
    PRESET_THRESHOLDS[0];

  const ratio = (clamped - segment.startPercent) / (segment.endPercent - segment.startPercent);
  return Math.round(segment.startEnergy + ratio * (segment.endEnergy - segment.startEnergy));
}

function getEstimatedTimeRange(energy: number): { min: number; max: number } {
  const min = Math.max(1, Math.round(energy * 0.25));
  const max = Math.max(min + 1, Math.round(energy * 0.4));
  return { min, max };
}

export const FsrsSetting: React.FC = () => {
  const { t } = useTranslation();
  const { addError } = useGlobalBuild();

  const { data: settings, isLoading } = useGetUserSettingsAsync();
  const { mutateAsync: updateSettings, isPending: isSaving } = useUpdateUserSettings(addError);

  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [dailyEnergy, setDailyEnergy] = useState<number>(15);
  const [isEnergyDisabled, setIsEnergyDisabled] = useState<boolean>(false);
  const [showNextSessionTime, setShowNextSessionTime] = useState<boolean>(true);

  useEffect(() => {
    if (!settings) return;

    setDailyEnergy(settings.dailyEnergy);
    setIsEnergyDisabled(settings.isEnergyIgnoredAlways);
    setShowNextSessionTime(settings.isShowNextSessionTime ?? true);
  }, [settings]);

  if (isLoading || !settings) {
    return (
      <div className="bg-primary rounded-lesson-large shadow-default p-lessonCS-large h-[380px] animate-pulse" />
    );
  }

  const hasChanges =
    dailyEnergy !== settings.dailyEnergy ||
    isEnergyDisabled !== settings.isEnergyIgnoredAlways ||
    showNextSessionTime !== (settings.isShowNextSessionTime ?? true);

  const activePresetId = getPresetIdByEnergy(dailyEnergy);
  const newCount = dailyEnergy;
  const dueCount = dailyEnergy * 2;
  const { min: minMinutes, max: maxMinutes } = getEstimatedTimeRange(dailyEnergy);
  const fillPercent = energyToSliderPos(dailyEnergy);

  const handleSave = async () => {
    if (!hasChanges || isSaving) return;
    const payload: UpdateUserSettingsRequest = {};

    if (dailyEnergy !== settings.dailyEnergy) {
      payload.dailyEnergy = dailyEnergy;
    }
    if (isEnergyDisabled !== settings.isEnergyIgnoredAlways) {
      payload.isEnergyIgnoredAlways = isEnergyDisabled;
    }
    if (showNextSessionTime !== (settings.isShowNextSessionTime ?? true)) {
      payload.isShowNextSessionTime = showNextSessionTime;
    }

    await updateSettings(payload);
  };

  const handleEnergyChange = async (newEnergy: number, newShowNextSessionTime: boolean) => {
    const payload: UpdateUserSettingsRequest = { dailyEnergy: newEnergy, isShowNextSessionTime: newShowNextSessionTime };
    await updateSettings(payload);
  }

  return (
    <div className="bg-primary rounded-lesson-large shadow-default p-lessonCS-large flex flex-col gap-5 text-text">
      {/* Заголовок + індикатор вивченого за сьогодні */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">
            {t('Settings.FsrsSettings.Title')}
          </h3>
          <p className="mt-1 text-sm text-hint">
            {t('Settings.FsrsSettings.Subtitle')}
          </p>
        </div>

        {settings.currentEnergy > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            {isEnergyDisabled
              ? t('Settings.FsrsSettings.TodayStudiedUnlimited', {
                current: settings.currentEnergy,
              })
              : t('Settings.FsrsSettings.TodayStudied', {
                current: settings.currentEnergy,
                daily: dailyEnergy,
              })}
          </span>
        )}
      </div>

      {/* Перемикачі FSRS */}
      <div className="divide-y divide-hint/20 border-y border-hint/20">
        <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
          <div>
            <div className="text-sm font-medium">
              {t('Settings.FsrsSettings.ShowNextSessionTime')}
            </div>
            <div className="text-xs text-hint">
              {t('Settings.FsrsSettings.ShowNextSessionTimeHint')}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showNextSessionTime}
            onClick={() => setShowNextSessionTime((prev) => !prev)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${showNextSessionTime ? 'bg-accent' : 'bg-hint/35'
              }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-primary shadow transition-transform ${showNextSessionTime ? 'translate-x-6' : 'translate-x-1'
                }`}
            />
          </button>
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
          <div>
            <div className="text-sm font-medium">
              {t('Settings.FsrsSettings.IgnoreAlways')}
            </div>
            <div className="text-xs text-hint">
              {t('Settings.FsrsSettings.IgnoreAlwaysHint')}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={isEnergyDisabled}
            onClick={() => setIsEnergyDisabled((prev) => !prev)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${isEnergyDisabled ? 'bg-accent' : 'bg-hint/35'
              }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-primary shadow transition-transform ${isEnergyDisabled ? 'translate-x-6' : 'translate-x-1'
                }`}
            />
          </button>
        </label>
      </div>

      {/* Секція налаштування енергії */}
      <div
        className={`flex flex-col gap-5 transition-opacity ${isEnergyDisabled ? 'pointer-events-none opacity-40' : ''
          }`}
      >
        {/* Пояснення суті енергії як внутрішнього ресурсу */}
        <div className="flex items-start gap-3 rounded-xl bg-accent/5 border border-accent/15 px-3.5 py-2.5 text-xs leading-relaxed">
          <Zap className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <span>{t('Settings.FsrsSettings.EnergyExplanation')}</span>
        </div>

        {/* Нелінійний слайдер з рівномірними точками пресетів */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex flex-row items-center gap-2.5">
              <label
                htmlFor="fsrs-daily-energy-slider"
                className="text-sm font-medium"
              >
                {t('Settings.FsrsSettings.DailyEnergyLabel')}
              </label>

              <SimpleButton
                type="outline"
                onClick={() => setIsHelpOpen(true)}
                className="!px-2.5 py-0.5 gap-1.5 rounded-full text-[12px] font-semibold"
              >
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>{t('Settings.FsrsSettings.HelpToChooseButton')}</span>
              </SimpleButton>

              <HelpToChooseFsrsPreset
                isOpen={isHelpOpen}
                mode="settings"
                onConfirm={async ({ energy, showNextSessionTime }) => {
                  await handleEnergyChange(energy, showNextSessionTime);
                }}
                onClose={() => setIsHelpOpen(false)}
              />
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-accent/10 px-2.5 py-1 text-sm font-bold text-accent">
              <Zap className="h-3.5 w-3.5" />
              <span>{dailyEnergy}</span>
            </div>
          </div>

          <div className="relative flex h-6 items-center">
            {/* Фоновий трек у кольорі hint */}
            <div className="h-2 w-full rounded-full bg-hint/25">
              <div
                className="h-full rounded-full bg-accent transition-all duration-75"
                style={{ width: `${fillPercent}%` }}
              />
            </div>

            {/* Рівномірно розставлені точки початку пресетів (0%, 20%, 40%, 60%, 80%) */}
            {PRESET_THRESHOLDS.map((preset) => {
              const isPassed = dailyEnergy >= preset.startEnergy;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setDailyEnergy(preset.startEnergy)}
                  title={`${t(`Settings.FsrsSettings.Presets.Title.${preset.id}`)} (${preset.startEnergy})`}
                  style={{ left: `${preset.startPercent}%` }}
                  className={`absolute z-10 h-3 w-3 -translate-x-1/2 rounded-full border-2 transition-transform hover:scale-125 ${isPassed
                    ? 'border-accent bg-primary'
                    : 'border-hint bg-hint/40'
                    }`}
                />
              );
            })}

            {/* Невидимий input[type="range"] для плавного руху */}
            <input
              id="fsrs-daily-energy-slider"
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={fillPercent}
              onChange={(e) => setDailyEnergy(sliderPosToEnergy(Number(e.target.value)))}
              className="absolute inset-0 z-20 h-full w-full cursor-pointer opacity-0"
            />

            {/* Візуальний повзунок (Thumb) */}
            <div
              style={{ left: `${fillPercent}%` }}
              className="pointer-events-none absolute z-30 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-accent bg-primary shadow-md transition-transform"
            />
          </div>

          {/* Рівномірні підписи значень під слайдером: 5, 15, 30, 60, 90, 100 */}
          <div className="relative h-5 text-[11px] text-hint">
            {PRESET_THRESHOLDS.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setDailyEnergy(preset.startEnergy)}
                  style={{ left: `${preset.startPercent}%` }}
                  className={`absolute -translate-x-1/2 whitespace-nowrap transition hover:text-text ${isActive ? 'font-semibold text-accent' : ''
                    }`}
                >
                  {preset.startEnergy}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setDailyEnergy(MAX_ENERGY)}
              style={{ left: '100%' }}
              className={`absolute -translate-x-1/2 whitespace-nowrap transition hover:text-text ${dailyEnergy === MAX_ENERGY ? 'font-semibold text-accent' : ''
                }`}
            >
              {MAX_ENERGY}
            </button>
          </div>
        </div>

        {/* Бейджі: New (1x), Due (2x), Time (0.25x - 0.4x) */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-[5px] rounded-full bg-accent/10 px-[8px] py-[2px] text-[12px] font-semibold text-accent">
            <span className="h-[5px] w-[5px] rounded-full bg-accent" />
            {t('Settings.FsrsSettings.NewCardsBadge', { count: newCount })}
          </span>

          <span className="flex items-center gap-[5px] rounded-full bg-error/10 px-[8px] py-[2px] text-[12px] font-semibold text-error">
            <span className="h-[5px] w-[5px] rounded-full bg-error" />
            {t('Settings.FsrsSettings.DueCardsBadge', { count: dueCount })}
          </span>

          <span className="flex items-center gap-[5px] rounded-full bg-hint/15 px-[8px] py-[2px] text-[12px] font-semibold text-hint">
            <Clock className="h-[12px] w-[12px]" />
            {t('Settings.FsrsSettings.EstimatedTimeBadge', {
              min: minMinutes,
              max: maxMinutes,
            })}
          </span>
        </div>

        {/* Тайтл та опис активного пресету */}
        <div className="rounded-xl bg-hint/10 p-4 border border-hint/15">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span>{t(`Settings.FsrsSettings.Presets.Title.${activePresetId}`)}</span>
            <span className="text-xs font-normal text-hint">
              • {PRESET_THRESHOLDS.find((p) => p.id === activePresetId)?.startEnergy}–
              {(() => {
                const idx = PRESET_THRESHOLDS.findIndex((p) => p.id === activePresetId);
                return idx < PRESET_THRESHOLDS.length - 1
                  ? PRESET_THRESHOLDS[idx + 1].startEnergy - 1
                  : MAX_ENERGY;
              })()}{' '}
              energy
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-hint">
            {t(`Settings.FsrsSettings.Presets.Description.${activePresetId}`)}
          </p>
        </div>
      </div>

      {/* Кнопка збереження */}
      <div className="flex justify-end pt-1">
        <button
          type="button"
          disabled={!hasChanges || isSaving}
          onClick={handleSave}
          className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-hint/30 disabled:text-hint"
        >
          {t('Common.SaveChanges')}
        </button>
      </div>
    </div >
  );
};

export interface HelpToChooseFsrsPresetProps {
  isOpen: boolean;
  mode: 'onboarding' | 'settings';
  onConfirm: (result: { energy: number; showNextSessionTime: boolean }) => void;
  onClose: () => void;
}

export const HelpToChooseFsrsPreset: React.FC<HelpToChooseFsrsPresetProps> = ({
  isOpen,
  mode,
  onConfirm,
  onClose,
}) => {
  const { t } = useTranslation();

  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [timeBase, setTimeBase] = useState<number | null>(null);
  const [sessionsPerDay, setSessionsPerDay] = useState<'single' | 'multiple' | null>(null);
  const [goalMultiplier, setGoalMultiplier] = useState<number | null>(null);

  // Повне скидання вибору при відкритті вікна
  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setTimeBase(null);
      setSessionsPerDay(null);
      setGoalMultiplier(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || mode !== 'settings') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, mode, onClose]);

  if (!isOpen) return null;

  const calculateRecommendedEnergy = (): number => {
    const base = timeBase ?? 20;
    const multiplier = goalMultiplier ?? 1.0;
    const sessions = sessionsPerDay ?? 'single';

    let raw = base * multiplier;

    if (sessions === 'multiple') {
      raw += 5;
    }

    return Math.min(100, Math.max(5, Math.round(raw)));
  };

  const recommendedEnergy = calculateRecommendedEnergy();
  const recommendedShowNextSessionTime = (sessionsPerDay ?? 'single') === 'multiple' || (goalMultiplier ?? 1.0) > 1.0;
  const presetId = getPresetIdByEnergy(recommendedEnergy);
  const presetTitle = t(`Settings.FsrsSettings.Presets.Title.${presetId}`);
  const { min: minMinutes, max: maxMinutes } = getEstimatedTimeRange(recommendedEnergy);

  return (
    <div
      className="fixed inset-0 z-55 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fadeIn"
      onClick={() => {
        if (mode === 'settings') onClose();
      }}
    >
      <div
        className="relative w-full max-w-lg rounded-lesson-large bg-primary p-6 text-text shadow-default border border-hint/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Шапка вікна */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold leading-snug">
                {t('Settings.FsrsSettings.HelpToChoose.Title')}
              </h3>
              <p className="mt-0.5 text-xs text-hint">
                {t('Settings.FsrsSettings.HelpToChoose.Subtitle')}
              </p>
            </div>
          </div>

          {mode === 'settings' && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-lg p-1.5 text-hint transition hover:bg-hint/15 hover:text-text cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Прогрес-бар кроків */}
        <div className="mt-5 flex gap-1.5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1 flex-1 rounded-full transition-colors duration-200 ${idx <= step ? 'bg-accent' : 'bg-hint/25'
                }`}
            />
          ))}
        </div>

        {/* Тіло кроків */}
        <div className="mt-5 min-h-[210px]">
          {/* Крок 1: Час на день */}
          {step === 0 && (
            <div className="space-y-3">
              <div className="text-sm font-medium leading-snug">
                {t('Settings.FsrsSettings.HelpToChoose.Q1.Question')}
              </div>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { label: t('Settings.FsrsSettings.HelpToChoose.Q1.A1'), value: 10 },
                  { label: t('Settings.FsrsSettings.HelpToChoose.Q1.A2'), value: 20 },
                  { label: t('Settings.FsrsSettings.HelpToChoose.Q1.A3'), value: 40 },
                  { label: t('Settings.FsrsSettings.HelpToChoose.Q1.A4'), value: 65 },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setTimeBase(opt.value);
                      setStep(1);
                    }}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium leading-relaxed transition cursor-pointer ${timeBase === opt.value
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-hint/20 bg-primary hover:border-hint/45 hover:bg-hint/5'
                      }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Крок 2: Кількість заходів на день */}
          {step === 1 && (
            <div className="space-y-3">
              <div className="text-sm font-medium leading-snug">
                {t('Settings.FsrsSettings.HelpToChoose.Q2.Question')}
              </div>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { label: t('Settings.FsrsSettings.HelpToChoose.Q2.A1'), value: 'single' as const },
                  { label: t('Settings.FsrsSettings.HelpToChoose.Q2.A2'), value: 'multiple' as const },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setSessionsPerDay(opt.value);
                      setStep(2);
                    }}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium leading-relaxed transition cursor-pointer ${sessionsPerDay === opt.value
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-hint/20 bg-primary hover:border-hint/45 hover:bg-hint/5'
                      }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Крок 3: Головна мета */}
          {step === 2 && (
            <div className="space-y-3">
              <div className="text-sm font-medium leading-snug">
                {t('Settings.FsrsSettings.HelpToChoose.Q3.Question')}
              </div>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { label: t('Settings.FsrsSettings.HelpToChoose.Q3.A1'), value: 0.7 },
                  { label: t('Settings.FsrsSettings.HelpToChoose.Q3.A2'), value: 1.0 },
                  { label: t('Settings.FsrsSettings.HelpToChoose.Q3.A3'), value: 1.3 },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setGoalMultiplier(opt.value);
                      setStep(3);
                    }}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-xs font-medium leading-relaxed transition cursor-pointer ${goalMultiplier === opt.value
                      ? 'border-accent bg-accent/10 text-accent'
                      : 'border-hint/20 bg-primary hover:border-hint/45 hover:bg-hint/5'
                      }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Крок 4: Результат підбору */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-accent/25 bg-accent/5 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 px-2.5 py-0.5 text-[11px] font-semibold text-accent">
                    <Sparkles className="h-3 w-3" />
                    {t('Settings.FsrsSettings.HelpToChoose.ResultBadge')}
                  </span>

                  <span className="inline-flex items-center gap-1 text-sm font-bold text-accent">
                    <Zap className="h-4 w-4" />
                    {recommendedEnergy}
                  </span>
                </div>

                <div className="mt-2.5 text-base font-semibold">
                  {t('Settings.FsrsSettings.HelpToChoose.ResultTitle', {
                    preset: presetTitle,
                    energy: recommendedEnergy,
                  })}
                </div>

                <p className="mt-1 text-xs leading-relaxed text-hint">
                  {t('Settings.FsrsSettings.HelpToChoose.ResultDescription')}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 pt-2 border-t border-accent/15">
                  <span className="flex items-center gap-[5px] rounded-full bg-accent/10 px-[8px] py-[2px] text-[12px] font-semibold text-accent">
                    <span className="h-[5px] w-[5px] rounded-full bg-accent" />
                    {t('Settings.FsrsSettings.NewCardsBadge', { count: recommendedEnergy })}
                  </span>

                  <span className="flex items-center gap-[5px] rounded-full bg-error/10 px-[8px] py-[2px] text-[12px] font-semibold text-error">
                    <span className="h-[5px] w-[5px] rounded-full bg-error" />
                    {t('Settings.FsrsSettings.DueCardsBadge', { count: recommendedEnergy * 2 })}
                  </span>

                  <span className="flex items-center gap-[5px] rounded-full bg-hint/15 px-[8px] py-[2px] text-[12px] font-semibold text-hint">
                    <Clock className="h-[12px] w-[12px]" />
                    {t('Settings.FsrsSettings.EstimatedTimeBadge', {
                      min: minMinutes,
                      max: maxMinutes,
                    })}
                  </span>

                  <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-hint">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${recommendedShowNextSessionTime ? 'bg-accent' : 'bg-hint'
                        }`}
                    />
                    <span>
                      {recommendedShowNextSessionTime
                        ? t('Settings.FsrsSettings.HelpToChoose.NextSessionTimerOn')
                        : t('Settings.FsrsSettings.HelpToChoose.NextSessionTimerOff')}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Нижня панель навігації та підтвердження */}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-hint/15 pt-4">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as 0 | 1 | 2)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-hint transition hover:text-text cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {t('Settings.FsrsSettings.HelpToChoose.Back')}
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2.5">
            {mode === 'onboarding' && (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2 text-xs font-medium text-hint transition hover:bg-hint/15 hover:text-text cursor-pointer"
              >
                {t('Settings.FsrsSettings.HelpToChoose.Skip')}
              </button>
            )}

            {step === 3 && mode === 'settings' && (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-hint/25 px-4 py-2 text-xs font-medium text-hint transition hover:bg-hint/10 hover:text-text cursor-pointer"
                >
                  {t('Settings.FsrsSettings.HelpToChoose.Decline')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConfirm({
                      energy: recommendedEnergy,
                      showNextSessionTime: recommendedShowNextSessionTime,
                    });
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 cursor-pointer"
                >
                  <Check className="h-3.5 w-3.5" />
                  {t('Settings.FsrsSettings.HelpToChoose.Confirm', {
                    energy: recommendedEnergy,
                  })}
                </button>
              </>
            )}

            {step === 3 && mode === 'onboarding' && (
              <button
                type="button"
                onClick={() => {
                  onConfirm({
                    energy: recommendedEnergy,
                    showNextSessionTime: recommendedShowNextSessionTime,
                  });
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                {t('Settings.FsrsSettings.HelpToChoose.ContinueOnboarding', {
                  energy: recommendedEnergy,
                })}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};