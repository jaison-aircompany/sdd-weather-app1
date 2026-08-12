export type Unit = 'celsius' | 'fahrenheit';

export interface City {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
  label: string;
}

export interface CurrentWeather {
  time: string;
  temperature: number;
  weatherCode: number;
  weatherLabel: string;
  humidity: number;
  windSpeed: number;
  pressure: number;
  precipitation: number;
  apparentTemperature?: number;
}

export interface ForecastDay {
  date: string;
  temperatureMin: number;
  temperatureMax: number;
  weatherCode: number;
  weatherLabel: string;
  precipitation: number;
  precipitationProbability?: number;
  windSpeed: number;
}

export interface WeatherData {
  city: City;
  current: CurrentWeather;
  forecast: ForecastDay[];
}
