import type { Unit } from '../types/weather';

export function toFahrenheit(valueInCelsius: number): number {
  return (valueInCelsius * 9) / 5 + 32;
}

export function formatTemperature(valueInCelsius: number, unit: Unit): string {
  const convertedValue = unit === 'fahrenheit' ? toFahrenheit(valueInCelsius) : valueInCelsius;
  const roundedValue = Math.round(convertedValue);
  const suffix = unit === 'fahrenheit' ? 'F' : 'C';

  return `${roundedValue}°${suffix}`;
}