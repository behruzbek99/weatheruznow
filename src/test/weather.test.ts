import { QueryClient } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import { condition, recentWithCity, SEARCH_CACHE, TASHKENT, temperature, toggleCity, WEATHER_CACHE, weatherOptions, searchOptions, searchTerm } from '@/lib/weather';
describe('Weather rules', () => {
  it('converts every temperature from Celsius to Fahrenheit', () => { expect(temperature(0, 'f')).toBe('32°'); expect(temperature(25, 'f')).toBe('77°'); expect(temperature(-10, 'c')).toBe('-10°'); expect(temperature(null, 'f')).toBe('—'); });
  it('keeps recent searches unique, newest first, limited to eight', () => { const cities = Array.from({ length: 9 }, (_, i) => ({ ...TASHKENT, id: i })); const result = recentWithCity(cities, { ...TASHKENT, id: 3 }); expect(result.map(c => c.id)).toEqual([3, 0, 1, 2, 4, 5, 6, 7]); });
  it('adds and removes favorite cities without duplicates', () => { const added = toggleCity([], TASHKENT); expect(added).toEqual([TASHKENT]); expect(toggleCity(added, TASHKENT)).toEqual([]); });
  it('caches weather for ten minutes and search for thirty minutes', () => { expect(WEATHER_CACHE).toBe(600000); expect(SEARCH_CACHE).toBe(1800000); expect(weatherOptions(TASHKENT).refetchInterval).toBe(600000); expect(searchOptions('Paris').staleTime).toBe(1800000); });
  it('reuses coordinate-keyed weather data without duplicate requests', async () => { const client = new QueryClient(); let requests = 0; const options = { queryKey: weatherOptions(TASHKENT).queryKey, staleTime: WEATHER_CACHE, queryFn: async () => { requests++; return { temperature: 8 }; } }; await Promise.all([client.fetchQuery(options), client.fetchQuery(options)]); await client.fetchQuery(options); expect(requests).toBe(1); client.clear(); });
  it('distinguishes rain, snow and thunder from provider codes', () => { expect(condition(0)).toBe('Quyoshli'); expect(condition(63)).toBe('Yomg‘irli'); expect(condition(85)).toBe('Qorli'); expect(condition(95)).toBe('Momaqaldiroq'); });
  it('finds Uzbek city spellings', () => { expect(searchTerm('Samarqand')).toBe('Samarkand'); expect(searchTerm('Buxoro')).toBe('Bukhara'); expect(searchTerm('Paris')).toBe('Paris'); });
});
