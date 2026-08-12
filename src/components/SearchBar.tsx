import { useId, useState } from 'react';
import type { FormEvent } from 'react';

interface SearchBarProps {
  onSearch: (city: string) => void;
  disabled?: boolean;
}

export default function SearchBar({ onSearch, disabled = false }: SearchBarProps) {
  const [city, setCity] = useState('');
  const inputId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedCity = city.trim();
    if (trimmedCity.length === 0) {
      return;
    }

    onSearch(trimmedCity);
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-glass backdrop-blur-md"
      aria-label="Buscar cidade"
    >
      <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-white/90">
        Cidade
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={inputId}
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder="Digite o nome da cidade"
          disabled={disabled}
          className="w-full rounded-xl border border-white/15 bg-night-800/70 px-4 py-2.5 text-white placeholder:text-white/50 outline-none transition focus:border-accent-400 focus:ring-2 focus:ring-accent-500/40 disabled:cursor-not-allowed disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={disabled}
          className="rounded-xl bg-accent-500 px-5 py-2.5 font-semibold text-white transition hover:bg-accent-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Buscar
        </button>
      </div>
    </form>
  );
}