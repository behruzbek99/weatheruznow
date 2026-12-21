import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { citySchema, recentWithCity, TASHKENT, toggleCity, type City, type Unit } from '@/lib/weather';
import type { Json } from '@/integrations/supabase/types';

type Preferences = { unit: Unit; theme: 'light' | 'dark'; favorites: City[]; recent: City[] };
const initial: Preferences = { unit: 'c', theme: 'light', favorites: [], recent: [] };
const preferencesSchema = z.object({ unit: z.enum(['c', 'f']), theme: z.enum(['light', 'dark']), favorites: z.array(citySchema), recent: z.array(citySchema) });
type WeatherContextValue = Preferences & { city: City; ready: boolean; saveError: string; selectCity: (city: City) => void; toggleFavorite: (city: City) => void; setUnit: (unit: Unit) => void; toggleTheme: () => void; clearRecent: () => void; retryStorage: () => void };
const WeatherContext = createContext<WeatherContextValue | null>(null);
export function WeatherProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState(initial);
  const [city, setCity] = useState(TASHKENT);
  const [ready, setReady] = useState(false);
  const [saveError, setSaveError] = useState('');
  const userId = useRef<string | null>(null);
  const latest = useRef(prefs);
  const saveQueue = useRef(Promise.resolve());
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const session = await supabase.auth.getSession();
        if (session.error) throw session.error;
        let user = session.data.session?.user;
        if (!user) {
          const signIn = await supabase.auth.signInAnonymously();
          if (signIn.error) throw signIn.error;
          user = signIn.data.user ?? undefined;
        }
        if (!user) throw new Error('Session unavailable');
        const { data, error } = await supabase.from('weather_preferences').select('*').eq('user_id', user.id).maybeSingle();
        if (error) throw error;
        if (cancelled) return;
        userId.current = user.id;
        if (data) { const stored = preferencesSchema.parse(data); latest.current = stored; setPrefs(stored); }
        setSaveError('');
      } catch { if (!cancelled) setSaveError('Sozlamalarni saqlashga ulanib bo‘lmadi. Qayta urinib ko‘ring.'); }
      finally { if (!cancelled) setReady(true); }
    }
    void load();
    return () => { cancelled = true; };
  }, [attempt]);
  useEffect(() => { document.documentElement.classList.toggle('dark', prefs.theme === 'dark'); }, [prefs.theme]);
  function change(update: (current: Preferences) => Preferences) {
    if (!ready || !userId.current) { setSaveError('Sozlamalarni saqlashga ulanib bo‘lmadi. Qayta urinib ko‘ring.'); return; }
    const next = update(latest.current);
    latest.current = next;
    setPrefs(next);
    const id = userId.current;
    saveQueue.current = saveQueue.current.then(async () => {
      const { error } = await supabase.from('weather_preferences').upsert({ user_id: id, unit: next.unit, theme: next.theme, favorites: next.favorites as unknown as NonNullable<Json>, recent: next.recent as unknown as NonNullable<Json> });
      setSaveError(error ? 'O‘zgarish saqlanmadi. Qayta urinib ko‘ring.' : '');
    }).catch(() => { setSaveError('O‘zgarish saqlanmadi. Qayta urinib ko‘ring.'); });
  }
  return <WeatherContext.Provider value={{ ...prefs, city, ready, saveError, selectCity: c => { setCity(c); change(p => ({ ...p, recent: recentWithCity(p.recent, c) })); }, toggleFavorite: c => change(p => ({ ...p, favorites: toggleCity(p.favorites, c) })), setUnit: unit => change(p => ({ ...p, unit })), toggleTheme: () => change(p => ({ ...p, theme: p.theme === 'light' ? 'dark' : 'light' })), clearRecent: () => change(p => ({ ...p, recent: [] })), retryStorage: () => { if (userId.current) change(() => latest.current); else setAttempt(v => v + 1); } }}>{children}</WeatherContext.Provider>;
}
export function useWeather() { const value = useContext(WeatherContext); if (!value) throw new Error('WeatherProvider required'); return value; }
