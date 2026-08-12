import { useCallback, useEffect, useRef, useState } from 'react';

import CurrentWeather from './components/CurrentWeather';
import ForecastList from './components/ForecastList';
import SearchBar from './components/SearchBar';
import UnitToggle from './components/UnitToggle';
import EmptyState from './components/states/EmptyState';
import ErrorState from './components/states/ErrorState';
import LoadingState from './components/states/LoadingState';
import { weatherDataMock } from './mocks/weatherData.mock';
import type { Unit, WeatherData } from './types/weather';

type ViewState = 'idle' | 'loading' | 'empty' | 'error' | 'success';

const NETWORK_DELAY_MS = 700;

function normalizeTerm(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function matchesMockCity(cityQuery: string): boolean {
  const normalizedQuery = normalizeTerm(cityQuery);
  const targets = [
    weatherDataMock.city.name,
    weatherDataMock.city.label,
    weatherDataMock.city.country,
    weatherDataMock.city.admin1,
  ]
    .filter((value): value is string => Boolean(value))
    .map(normalizeTerm);

  return targets.some((target) => target.includes(normalizedQuery));
}

export default function App() {
  const [unit, setUnit] = useState<Unit>('celsius');
  const [viewState, setViewState] = useState<ViewState>('idle');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [lastQuery, setLastQuery] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const retryQueryRef = useRef<string>('Sao Paulo');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingSearch = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const runSearch = (cityQuery: string) => {
    clearPendingSearch();
    setLastQuery(cityQuery);
    retryQueryRef.current = cityQuery;
    setErrorMessage('');
    setViewState('loading');

    timerRef.current = setTimeout(() => {
      const normalizedQuery = normalizeTerm(cityQuery);

      if (normalizedQuery === 'erro' || normalizedQuery === 'error') {
        setWeather(null);
        setErrorMessage('Falha simulada para testar estado de erro. Tente outra busca.');
        setViewState('error');
        return;
      }

      if (!matchesMockCity(cityQuery)) {
        setWeather(null);
        setViewState('empty');
        return;
      }

      setWeather(weatherDataMock);
      setViewState('success');
    }, NETWORK_DELAY_MS);
  };

  useEffect(() => {
    return () => {
      clearPendingSearch();
    };
  }, [clearPendingSearch]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-night-900 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-16 h-72 w-72 rounded-full bg-accent-500/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-sun/15 blur-3xl"
      />

      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12">
        <header className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-glass backdrop-blur-md sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent-400">
                SDD Weather App
              </p>
              <h1 className="mt-2 text-2xl font-semibold text-white sm:text-3xl">
                Previsao do tempo com foco em clareza
              </h1>
              <p className="mt-2 max-w-xl text-sm text-white/70 sm:text-base">
                Pesquise uma cidade para visualizar clima atual e previsao dos proximos dias.
              </p>
            </div>

            <UnitToggle unit={unit} onChange={setUnit} />
          </div>

          <div className="mt-5">
            <SearchBar onSearch={runSearch} disabled={viewState === 'loading'} />
          </div>
        </header>

        <section aria-live="polite" className="space-y-5">
          {viewState === 'idle' && (
            <EmptyState
              title="Busque uma cidade para iniciar"
              hint="Exemplo rapido: Sao Paulo. Digite 'erro' para visualizar o estado de falha."
            />
          )}

          {viewState === 'loading' && <LoadingState />}

          {viewState === 'empty' && (
            <EmptyState
              title="Nenhum resultado encontrado"
              hint={`Nao encontramos dados para ${lastQuery}. Verifique o nome e tente novamente.`}
            />
          )}

          {viewState === 'error' && (
            <ErrorState message={errorMessage} onRetry={() => runSearch(retryQueryRef.current)} />
          )}

          {viewState === 'success' && weather && (
            <>
              <CurrentWeather city={weather.city} current={weather.current} unit={unit} />
              <ForecastList forecast={weather.forecast} unit={unit} />
            </>
          )}
        </section>
      </main>
    </div>
  );
}