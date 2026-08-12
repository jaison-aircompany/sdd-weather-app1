import { formatTemperature } from '../lib/temperature';
import { getWeatherCodeMeta } from '../lib/weatherCodes';
import type { City, CurrentWeather as CurrentWeatherData, Unit } from '../types/weather';

interface CurrentWeatherProps {
  city: City;
  current: CurrentWeatherData;
  unit: Unit;
}

interface MetricItem {
  label: string;
  value: string;
}

export default function CurrentWeather({ city, current, unit }: CurrentWeatherProps) {
  const weatherMeta = getWeatherCodeMeta(current.weatherCode);
  const conditionLabel = current.weatherLabel || weatherMeta.label;

  const metrics: MetricItem[] = [
    { label: 'Umidade', value: `${Math.round(current.humidity)}%` },
    { label: 'Vento', value: `${Math.round(current.windSpeed)} km/h` },
    { label: 'Precipitacao', value: `${current.precipitation.toFixed(1)} mm` },
    { label: 'Pressao', value: `${Math.round(current.pressure)} hPa` },
  ];

  return (
    <section
      aria-label={`Clima atual em ${city.label}`}
      className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-glass backdrop-blur-md sm:p-7"
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/60">Agora em</p>
          <h2 className="text-2xl font-semibold text-white sm:text-3xl">{city.label}</h2>

          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-4xl leading-none sm:text-5xl" aria-hidden="true">
              {weatherMeta.icon}
            </span>
            <p className="text-base font-medium text-white/85 sm:text-lg">{conditionLabel}</p>
          </div>

          <p className="text-6xl font-semibold leading-none text-sun sm:text-7xl md:text-8xl">
            {formatTemperature(current.temperature, unit)}
          </p>
        </div>

        <dl className="grid w-full grid-cols-2 gap-3 sm:max-w-md">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-2xl border border-white/10 bg-night-800/60 px-4 py-3"
            >
              <dt className="text-xs uppercase tracking-wide text-white/60">{metric.label}</dt>
              <dd className="mt-1 text-lg font-semibold text-white">{metric.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}