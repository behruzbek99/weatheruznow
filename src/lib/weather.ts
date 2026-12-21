import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';

export const citySchema = z.object({ id: z.number(), name: z.string(), latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), country: z.string().default(''), admin1: z.string().default(''), timezone: z.string().default('auto') });
export type City = z.infer<typeof citySchema>;
export type Unit = 'c' | 'f';
export const TASHKENT: City = { id: 1512569, name: 'Toshkent', latitude: 41.3111, longitude: 69.2797, country: 'O‘zbekiston', admin1: 'Toshkent', timezone: 'Asia/Tashkent' };
export const WEATHER_CACHE = 10 * 60 * 1000;
export const SEARCH_CACHE = 30 * 60 * 1000;
const values = z.array(z.number().nullable());
const weatherSchema = z.object({ timezone: z.string(), utc_offset_seconds: z.number(), current: z.object({ time: z.string(), temperature_2m: z.number().nullable(), apparent_temperature: z.number().nullable(), relative_humidity_2m: z.number().nullable(), weather_code: z.number().nullable(), is_day: z.number(), wind_speed_10m: z.number().nullable(), wind_direction_10m: z.number().nullable(), surface_pressure: z.number().nullable() }), hourly: z.object({ time: z.array(z.string()), temperature_2m: values, weather_code: values, precipitation_probability: values, visibility: values, uv_index: values, is_day: values }), daily: z.object({ time: z.array(z.string()), weather_code: values, temperature_2m_max: values, temperature_2m_min: values, sunrise: z.array(z.string()), sunset: z.array(z.string()), uv_index_max: values, precipitation_probability_max: values }) });
export type Weather = z.infer<typeof weatherSchema>;
async function getJson(url: string, signal?: AbortSignal) {
  const response = await fetch(url, { signal: signal ?? AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(response.status === 429 ? 'So‘rovlar ko‘payib ketdi. Birozdan so‘ng qayta urinib ko‘ring.' : 'Ob-havo xizmati vaqtincha javob bermayapti.');
  return response.json();
}
export function weatherOptions(city: City) {
  return queryOptions({ queryKey: ['weather', city.latitude, city.longitude], queryFn: async ({ signal }) => {
    citySchema.parse(city);
    const params = new URLSearchParams({ latitude: String(city.latitude), longitude: String(city.longitude), current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure', hourly: 'temperature_2m,weather_code,precipitation_probability,visibility,uv_index,is_day', daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max', timezone: 'auto', forecast_days: '7' });
    return weatherSchema.parse(await getJson(`https://api.open-meteo.com/v1/forecast?${params}`, signal));
  }, staleTime: WEATHER_CACHE, gcTime: 60 * 60 * 1000, refetchInterval: WEATHER_CACHE, retry: 1 });
}
const UZ_ALIASES: Record<string, string> = { toshkent: 'Tashkent', samarqand: 'Samarkand', buxoro: 'Bukhara', xiva: 'Khiva', 'farg‘ona': 'Fergana', "farg'ona": 'Fergana', fargona: 'Fergana', qarshi: 'Karshi', termiz: 'Termez', urganch: 'Urgench', nukus: 'Nukus', navoiy: 'Navoiy', jizzax: 'Jizzakh', guliston: 'Gulistan', namangan: 'Namangan', andijon: 'Andijan', 'qo‘qon': 'Kokand', "qo'qon": 'Kokand', qoqon: 'Kokand', shahrisabz: 'Shahrisabz', 'marg‘ilon': 'Margilan', "marg'ilon": 'Margilan' };
export function searchTerm(search: string) { const term = search.trim().slice(0, 100); return UZ_ALIASES[term.toLowerCase().replace(/[ʻʼ`’]/g, '‘')] ?? UZ_ALIASES[term.toLowerCase()] ?? term; }
export function searchOptions(search: string) {
  const term = searchTerm(search);
  return queryOptions({ queryKey: ['cities', term.toLowerCase()], queryFn: async ({ signal }) => {
    const params = new URLSearchParams({ name: term, count: '7', language: 'en', format: 'json' });
    const data = z.object({ results: z.array(citySchema).optional() }).parse(await getJson(`https://geocoding-api.open-meteo.com/v1/search?${params}`, signal));
    return data.results ?? [];
  }, enabled: term.length >= 2, staleTime: SEARCH_CACHE, gcTime: SEARCH_CACHE, retry: 1 });
}
export function temperature(value: number | null | undefined, unit: Unit) { return value == null ? '—' : `${Math.round(unit === 'f' ? value * 9 / 5 + 32 : value)}°`; }
export function numberValue(value: number | null | undefined, digits = 0) { return value == null ? '—' : value.toFixed(digits); }
export function condition(code: number | null | undefined): string {
  if (code == null) return 'Ma’lumot yo‘q';
  if (code === 0) return 'Quyoshli';
  if (code === 1) return 'Asosan ochiq';
  if (code === 2) return 'Qisman bulutli';
  if (code === 3) return 'Bulutli';
  if (code === 45 || code === 48) return 'Tumanli';
  if (code >= 51 && code <= 57) return 'Mayda yomg‘ir';
  if (code >= 61 && code <= 67) return 'Yomg‘irli';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'Qorli';
  if (code >= 80 && code <= 82) return 'Jala';
  if (code >= 95) return 'Momaqaldiroq';
  return 'O‘zgaruvchan';
}
export function windDirection(value: number | null | undefined) { if (value == null) return '—'; return ['Sh', 'Sh-shq', 'Shq', 'J-shq', 'J', 'J-g‘', 'G‘', 'Sh-g‘'][Math.round(value / 45) % 8] ?? '—'; }
export function hourIndex(weather: Weather) { return Math.max(0, weather.hourly.time.findIndex(t => t.slice(0, 13) === weather.current.time.slice(0, 13))); }
export function recentWithCity(recent: City[], city: City) { return [city, ...recent.filter(c => c.id !== city.id)].slice(0, 8); }
export function toggleCity(favorites: City[], city: City) { return favorites.some(c => c.id === city.id) ? favorites.filter(c => c.id !== city.id) : [...favorites, city].slice(0, 30); }
export function clockIn(timezone: string) { return new Intl.DateTimeFormat('uz-UZ', { timeZone: timezone, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); }
