import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import FlameIcon from "@components/icons/flameIcons";
import { useStreakToolbarInfoAsync } from "@hooks/UserQueryHools";
import { useGlobalBuild } from "@contexts/GlobalContext";
import { FlameStatus } from "@api/dtos";

const WEEK_DAY_KEYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

type Props = {
  className?: string;
  streak: number;
  onOpenDetails?: () => void;
};

type Stage = { status: FlameStatus; key: string; value: number };

function getStatusByEnergy(energy: number, stages: Stage[]): FlameStatus {
  let result = FlameStatus.None;
  for (const s of stages) if (energy >= s.value) result = s.status;
  return result;
}

function getStatusKey(status?: FlameStatus): string {
  switch (status) {
    case FlameStatus.Spark:
      return "Spark";
    case FlameStatus.Flame:
      return "Flame";
    case FlameStatus.MaxFlame:
      return "MaxFlame";
    case FlameStatus.Frozen:
      return "Frozen";
    default:
      return "None";
  }
}

export default function Streak({ className = "", streak, onOpenDetails }: Props) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { addError, userEntryInfo } = useGlobalBuild();
  const currentEnergy = userEntryInfo?.currentEnergy ?? 0;

  const { data, isLoading, isError } = useStreakToolbarInfoAsync(addError, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const stages: Stage[] | null = data
    ? [
      { status: FlameStatus.None, key: "None", value: 0 },
      { status: FlameStatus.Spark, key: "Spark", value: data.sparkMinEnergy },
      { status: FlameStatus.Flame, key: "Flame", value: data.flameMinEnergy },
      { status: FlameStatus.MaxFlame, key: "MaxFlame", value: data.maxFlameMinEnergy },
    ]
    : null;

  const currentStatus = userEntryInfo?.flameStatus ?? FlameStatus.None;

  return (
    <div ref={containerRef} className="relative h-[65%] flex items-center">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`h-full bg-primary rounded-[0.7vw] border-[0.1vh] pl-[0.85vw] pr-[1vw]
         shadow-default flex flex-row items-center font-medium gap-[0.3vw] cursor-pointer
         transition-transform active:scale-95 ${className}`}
      >
        <FlameIcon status={currentStatus} className="w-[1.2vw] h-[60%]" />
        <p className="text-text font-normal text-[1.1vw] select-none">{streak}</p>
      </button>

      {isOpen && (
        <div
          className="absolute right-0 top-[calc(100%+0.6vw)] w-[20vw] min-w-[300px]
           bg-primary rounded-[0.9vw] border-[0.1vh] shadow-default p-[1.1vw] z-50"
        >
          {isLoading ? (
            <ToolbarSkeleton />
          ) : isError || !data || !stages ? (
            <p className="text-text/70 text-center text-[0.85vw] py-4">
              {t("Streak.LoadError")}
            </p>
          ) : (
            <div className="flex flex-col gap-[1.1vw]">
              {/* Шапка: велика іконка + кількість днів */}
              <div className="flex items-center gap-[0.8vw]">
                <FlameIcon
                  status={currentStatus}
                  className="w-[3vw] h-[3vw] min-w-[44px] min-h-[44px]"
                />
                <div className="flex flex-col leading-tight">
                  <span className="text-text font-bold text-[1.9vw]">
                    {streak}
                  </span>
                  <span className="text-text/60 text-[0.8vw]">
                    {t("Streak.DaysLabel", { count: streak })}
                  </span>
                </div>
              </div>

              {/* Прогрес енергії до наступного вогника */}
              <EnergyProgress stages={stages} energy={currentEnergy} />

              {/* Тиждень: самі вогники є статусом, без кружечків-календаря */}
              <div className="flex justify-between">
                {WEEK_DAY_KEYS.map((dayKey, idx) => {
                  const hasDayPassed = idx < data.weekStatuses.length;
                  const status = hasDayPassed ? data.weekStatuses[idx] : undefined;
                  const isToday = idx === data.weekStatuses.length - 1;
                  const dayLabel = t(`Streak.WeekDays.${dayKey}`);

                  return (
                    <div
                      key={dayKey}
                      title={
                        hasDayPassed
                          ? `${dayLabel}: ${t(`Streak.Flames.${getStatusKey(status)}`)}`
                          : dayLabel
                      }
                      className={`flex flex-col items-center gap-[0.3vw] px-[0.35vw] py-[0.4vw] rounded-[0.6vw] ${isToday ? "bg-text/5" : ""
                        }`}
                    >
                      <FlameIcon
                        status={status ?? FlameStatus.None}
                        className={`w-[1.6vw] h-[1.6vw] min-w-[22px] min-h-[22px] ${!hasDayPassed ? "opacity-25" : ""
                          }`}
                      />
                      <span
                        className={`text-[0.7vw] ${isToday ? "text-text font-semibold" : "text-text/50"
                          }`}
                      >
                        {dayLabel}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Заморозки — тільки тут, один раз */}
              <div className="flex items-center justify-between text-[0.75vw] text-text/60 border-t border-text/10 pt-[0.7vw]">
                <span className="text-sky-400 font-medium" title={t("Streak.Freezes")}>
                  ❄ {data.currentFreezes}/{data.maxFreezes}
                </span>
                <span>
                  {data.currentFreezes >= data.maxFreezes
                    ? t("Streak.MaxFreezes")
                    : t("Streak.DaysToFreeze", { count: data.daysToFreeze })}
                </span>
              </div>

              {/* Кнопка "Детальніше" */}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenDetails?.();
                }}
                className="w-full py-[0.45vw] rounded-[0.6vw] border border-text/15 text-text/80
                 hover:bg-text/5 hover:text-text transition-colors text-[0.8vw] font-medium cursor-pointer"
              >
                {t("Streak.Details")}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EnergyProgress({ stages, energy }: { stages: Stage[]; energy: number }) {
  const { t } = useTranslation();
  const last = stages.length - 1;

  // Кусково-лінійний прогрес: кожен із 4 вузлів займає рівну частку лінії
  let progress = 1;
  let nextStage: Stage | undefined;
  for (let i = 0; i < last; i++) {
    if (energy < stages[i + 1].value) {
      const span = stages[i + 1].value - stages[i].value || 1;
      progress = (i + Math.max(0, energy - stages[i].value) / span) / last;
      nextStage = stages[i + 1];
      break;
    }
  }

  return (
    <div className="flex flex-col gap-[0.8vw]">
      <div className="px-[0.9vw]">
        <div className="relative h-[2.2vw] min-h-[32px]">
          {/* Лінія */}
          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[0.35vw] min-h-[4px] rounded-full bg-text/10" />
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-[0.35vw] min-h-[4px] rounded-full
             bg-gradient-to-r from-amber-400 via-orange-500 to-purple-500 transition-all duration-500"
            style={{ width: `${progress * 100}%` }}
          />

          {/* Кружечки на лінії */}
          {stages.map((s, i) => {
            const reached = energy >= s.value;
            return (
              <div
                key={s.key}
                title={`${t(`Streak.Flames.${s.key}`)} (${s.value})`}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${(i / last) * 100}%` }}
              >
                <div
                  className={`w-[2vw] h-[2vw] min-w-[28px] min-h-[28px] rounded-full flex items-center justify-center
                   border-2 bg-primary transition-colors ${reached ? "border-text/40" : "border-text/15"
                    }`}
                >
                  <FlameIcon
                    status={s.status}
                    className={`w-[65%] h-[65%] ${reached ? "" : "opacity-30"}`}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Підписи енергії під кружечками */}
        <div className="relative h-[1vw] min-h-[14px]">
          {stages.map((s, i) => (
            <span
              key={s.key}
              className="absolute -translate-x-1/2 text-[0.7vw] text-text/60 whitespace-nowrap"
              style={{ left: `${(i / last) * 100}%` }}
            >
              {s.value}
            </span>
          ))}
        </div>
      </div>

      <p className="text-center text-[0.8vw] text-text/70">
        {nextStage
          ? t("Streak.NextFlame", {
            count: Number((nextStage.value - energy).toFixed(1)),
            name: t(`Streak.Flames.${nextStage.key}`),
          })
          : t("Streak.MaxReached")}
      </p>
    </div>
  );
}

function ToolbarSkeleton() {
  return (
    <div className="flex flex-col gap-[1.1vw] animate-pulse">
      <div className="flex items-center gap-[0.8vw]">
        <div className="w-[3vw] h-[3vw] min-w-[44px] min-h-[44px] rounded-full bg-text/10" />
        <div className="flex flex-col gap-2 w-[40%]">
          <div className="h-[1.6vw] min-h-[24px] rounded bg-text/10" />
          <div className="h-[0.8vw] min-h-[12px] w-[70%] rounded bg-text/10" />
        </div>
      </div>
      <div className="h-[4vw] min-h-[60px] w-full rounded-[0.6vw] bg-text/10" />
      <div className="flex justify-between">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <div className="w-[1.6vw] h-[1.6vw] min-w-[22px] min-h-[22px] rounded bg-text/10" />
            <div className="h-[0.7vw] min-h-[10px] w-[1.2vw] rounded bg-text/10" />
          </div>
        ))}
      </div>
      <div className="h-[2vw] min-h-[30px] w-full rounded-[0.6vw] bg-text/10" />
    </div>
  );
}