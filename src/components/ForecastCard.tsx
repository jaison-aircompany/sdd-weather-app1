import { formatDayLabel } from '../lib/format';
import { formatTemperature } from '../lib/temperature';
import { getWeatherCodeMeta } from '../lib/weatherCodes';
import type { ForecastDay, Unit } from '../types/weather';

interface ForecastCardProps {
  day: ForecastDay;
  unit: Unit;
}

export default function ForecastCard({ day, unit }: ForecastCardProps) {
  const { icon } = getWeatherCodeMeta(day.weatherCode);
  const label = day.weatherLabel || getWeatherCodeMeta(day.weatherCode).label;
  const dayLabel = formatDayLabel(day.date);

  return (
    <article
      aria-label={`Previsão para ${dayLabel}: ${label}`}
      className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-4 shadow-glass backdrop-blur-md"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-white/60">{dayLabel}</p>

      <span className="text-3xl leading-none" aria-hidden="true">
        {icon}
      </span>

      <p className="sr-only">{label}</p>

      <div className="flex w-full justify-between gap-1 text-sm font-semibold">
        <span className="text-sun">{formatTemperature(day.temperatureMax, unit)}</span>
        <span className="text-white/50">{formatTemperature(day.temperatureMin, unit)}</span>
      </div>

      <p className="flex items-center gap-1 text-xs text-white/60">
        <span aria-hidden="true">💧</span>
        <span>
          {day.precipitationProbability != null
            ? `${Math.round(day.precipitationProbability)}%`
            : `${day.precipitation.toFixed(1)} mm`}
        </span>
      </p>
    </article>
  );
}
