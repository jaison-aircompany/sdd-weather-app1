import { useRef } from 'react';
import type { KeyboardEvent } from 'react';

import type { Unit } from '../types/weather';

interface UnitToggleProps {
  unit: Unit;
  onChange: (nextUnit: Unit) => void;
}

const options: Array<{ value: Unit; label: string; short: string }> = [
  { value: 'celsius', label: 'Celsius', short: '°C' },
  { value: 'fahrenheit', label: 'Fahrenheit', short: '°F' },
];

export default function UnitToggle({ unit, onChange }: UnitToggleProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusOption = (nextIndex: number) => {
    const button = buttonRefs.current[nextIndex];
    button?.focus();
  };

  const handleSelect = (nextUnit: Unit) => {
    if (nextUnit !== unit) {
      onChange(nextUnit);
    }
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentIndex: number,
  ) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const nextIndex = (currentIndex + direction + options.length) % options.length;
      const nextUnit = options[nextIndex].value;

      focusOption(nextIndex);
      handleSelect(nextUnit);
    }

    if (event.key === 'Home') {
      event.preventDefault();
      focusOption(0);
    }

    if (event.key === 'End') {
      event.preventDefault();
      focusOption(options.length - 1);
    }
  };

  return (
    <div
      role="group"
      aria-label="Seleção de unidade de temperatura"
      className="inline-flex rounded-full border border-white/10 bg-white/5 p-1 shadow-glass backdrop-blur-md"
    >
      {options.map((option, index) => {
        const isActive = unit === option.value;

        return (
          <button
            key={option.value}
            ref={(element) => {
              buttonRefs.current[index] = element;
            }}
            type="button"
            aria-label={option.label}
            aria-pressed={isActive}
            onClick={() => handleSelect(option.value)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={[
              'min-w-14 rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900',
              isActive
                ? 'bg-accent-500 text-white shadow-md shadow-accent-500/30'
                : 'text-white/70 hover:text-white',
            ].join(' ')}
          >
            {option.short}
          </button>
        );
      })}
    </div>
  );
}
