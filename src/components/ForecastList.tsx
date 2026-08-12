import ForecastCard from './ForecastCard';
import type { ForecastDay, Unit } from '../types/weather';

interface ForecastListProps {
  forecast: ForecastDay[];
  unit: Unit;
}

export default function ForecastList({ forecast, unit }: ForecastListProps) {
  if (forecast.length === 0) return null;

  return (
    <section aria-label="Previsão dos próximos dias">
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-white/60">
        Próximos dias
      </h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {forecast.map((day) => (
          <ForecastCard key={day.date} day={day} unit={unit} />
        ))}
      </div>
    </section>
  );
}
