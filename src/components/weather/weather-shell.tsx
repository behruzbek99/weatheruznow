import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Check, ChevronRight, Clock3, CloudSun, Globe2, Heart, LayoutDashboard, LoaderCircle, LocateFixed, MapPin, Moon, Search, Sun, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWeather } from './weather-provider';
import { searchOptions } from '@/lib/weather';

export function WeatherShell({ children }: { children: ReactNode }) {
  const { ready, city, unit, theme, setUnit, toggleTheme, selectCity, favorites, recent, saveError, retryStorage } = useWeather();
  const pathname = useRouterState({ select: s => s.location.pathname });
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const [locationMessage, setLocationMessage] = useState('');
  const [locating, setLocating] = useState(false);
  const [active, setActive] = useState(-1);
  const searchBox = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useQuery(searchOptions(debounced));
  useEffect(() => { const id = setTimeout(() => { setDebounced(search); setActive(-1); }, 400); return () => clearTimeout(id); }, [search]);
  useEffect(() => { function close(e: MouseEvent) { if (!searchBox.current?.contains(e.target as Node)) setOpen(false); } document.addEventListener('mousedown', close); return () => document.removeEventListener('mousedown', close); }, []);
  function choose(c: typeof city) { selectCity(c); setSearch(''); setDebounced(''); setOpen(false); void navigate({ to: '/' }); }
  function locate() {
    if (!navigator.geolocation) { setLocationMessage('Brauzeringiz joylashuvni aniqlashni qo‘llab-quvvatlamaydi. Shaharni qidiring.'); return; }
    setLocating(true); setLocationMessage('');
    navigator.geolocation.getCurrentPosition(position => {
      const latitude = position.coords.latitude; const longitude = position.coords.longitude;
      choose({ id: -Math.abs(Math.round(latitude * 10000 + longitude * 100)), name: 'Mening joylashuvim', country: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`, admin1: '', latitude, longitude, timezone: 'auto' });
      setLocating(false);
    }, error => { setLocationMessage(error.code === 1 ? 'Joylashuvga ruxsat berilmadi. Brauzer sozlamalaridan ruxsat bering yoki shaharni qidiring.' : 'Joylashuvni aniqlab bo‘lmadi. Shaharni qidirib ko‘ring.'); setLocating(false); }, { timeout: 10000, maximumAge: 300000 });
  }
  const links = [{ to: '/' as const, text: 'Ob-havo', icon: LayoutDashboard }, { to: '/favorites' as const, text: 'Sevimli shaharlar', icon: Heart }, { to: '/recent' as const, text: 'Qidiruv tarixi', icon: Clock3 }];
  return <div className="app-layout">
    <aside className="sidebar">
      <Link to="/" className="brand" aria-label="WeatherNow bosh sahifa"><span className="brand-icon"><CloudSun size={28} /></span><span>Weather<span className="brand-now">Now</span><small>Sizning ob-havo hamrohingiz</small></span></Link>
      <div className="sidebar-label">ASOSIY MENYU</div>
      <nav className="main-nav" aria-label="Asosiy menyu">{links.map(({ to, text, icon: Icon }) => <Link key={to} to={to} className={pathname === to ? 'nav-link active' : 'nav-link'}><Icon size={19} /><span>{text}</span>{to === '/favorites' && favorites.length > 0 && <span className="nav-count">{favorites.length}</span>}</Link>)}</nav>
      <div className="sidebar-label cities-label">SAQLANGAN SHAHARLAR <Heart size={13} /></div>
      <div className="saved-cities">{favorites.length ? favorites.slice(0, 5).map(c => <button key={c.id} onClick={() => choose(c)} className="saved-city"><MapPin size={15} /><span>{c.name}<small>{c.country}</small></span><ChevronRight size={14} /></button>) : <p>Sevimli shaharlaringiz shu yerda ko‘rinadi.</p>}</div>
      <div className="sidebar-bottom"><div className="world-card"><span className="world-icon"><Globe2 size={23} /></span><h3>Dunyo ob-havosi</h3><p>Istalgan shahar. Istalgan vaqt.<br />Barcha ma’lumot bir joyda.</p><button onClick={() => { input.current?.focus(); setOpen(true); }}>Shaharni kashf eting <ArrowUpRight size={15} /></button></div><div className="provider-status"><span className="status-dot" /> Open-Meteo bilan ishlaydi <Check size={13} /></div></div>
    </aside>
    <div className="main-column">
      <header className="topbar">
        <div ref={searchBox} className="search-box"><Search size={19} /><input ref={input} aria-label="Shahar qidirish" role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls="city-results" aria-activedescendant={active >= 0 ? `city-result-${active}` : undefined} value={search} maxLength={100} placeholder="Shahar yoki joyni qidiring..." onFocus={() => setOpen(true)} onChange={e => { setSearch(e.target.value); setOpen(true); }} onKeyDown={e => { if (e.key === 'Escape') setOpen(false); if (e.key === 'ArrowDown') { e.preventDefault(); setActive(n => Math.min(n + 1, (results.data?.length ?? 1) - 1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setActive(n => Math.max(0, n - 1)); } if (e.key === 'Enter') { const match = results.data?.[active < 0 ? 0 : active]; if (match && search.trim() === debounced.trim()) choose(match); } }} />{search ? <button aria-label="Qidiruvni tozalash" onClick={() => { setSearch(''); setDebounced(''); }}><X size={16} /></button> : <kbd>⌘ K</kbd>}
        {open && <div className="search-results" id="city-results" role="listbox" aria-label="Shahar natijalari">{search.trim().length < 2 ? <><div className="results-label">{recent.length ? 'Oxirgi qidiruvlar' : 'Shahar nomidan kamida 2 harf kiriting'}</div>{recent.slice(0, 4).map(c => <button role="option" aria-selected={false} key={c.id} onClick={() => choose(c)}><Clock3 size={16} /><span>{c.name}<small>{c.country}</small></span></button>)}</> : search !== debounced || results.isFetching ? <p><LoaderCircle className="spin" size={17} /> Qidirilmoqda...</p> : results.isError ? <p>Qidiruv xizmati bilan ulanishda xatolik. Qayta qidiring.</p> : results.data?.length ? results.data.map((c, i) => <button id={`city-result-${i}`} role="option" aria-selected={active === i} className={active === i ? 'selected-result' : ''} key={c.id} onClick={() => choose(c)}><MapPin size={17} /><span>{c.name}<small>{[c.admin1, c.country].filter(Boolean).join(', ')}</small></span><ChevronRight size={15} /></button>) : <p>Shahar topilmadi. Boshqa nom bilan qidiring.</p>}</div>}
        </div>
        <div className="header-actions"><Button variant="ghost" className="location-button" onClick={locate} disabled={locating} aria-label="Mening joylashuvim">{locating ? <LoaderCircle className="spin" size={17} /> : <LocateFixed size={17} />}<span>Mening joylashuvim</span></Button><div className="unit-switch" aria-label="Harorat birligi"><button disabled={!ready} aria-pressed={unit === 'c'} className={unit === 'c' ? 'selected' : ''} onClick={() => setUnit('c')}>°C</button><button disabled={!ready} aria-pressed={unit === 'f'} className={unit === 'f' ? 'selected' : ''} onClick={() => setUnit('f')}>°F</button></div><button className="theme-button" disabled={!ready} aria-label={theme === 'light' ? 'Tungi mavzu' : 'Kunduzgi mavzu'} onClick={toggleTheme}>{theme === 'light' ? <Moon size={19} /> : <Sun size={19} />}</button></div>
      </header>
      <nav className="mobile-nav" aria-label="Mobil menyu">{links.map(({ to, text, icon: Icon }) => <Link key={to} to={to} className={pathname === to ? 'active' : ''}><Icon size={17} /><span>{text}</span></Link>)}</nav>
      <main className="page-content">{(saveError || locationMessage) && <div role="alert" className="notice">{locationMessage || saveError}{saveError && !locationMessage && <button onClick={retryStorage}>Qayta urinish</button>}{locationMessage && <button aria-label="Xabarni yopish" onClick={() => setLocationMessage('')}><X size={15} /></button>}</div>}{children}<footer className="page-footer"><span>Ob-havo ma’lumotlari: <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a></span><span>Har 10 daqiqada avtomatik yangilanadi <span className="status-dot" /></span></footer></main>
    </div>
  </div>;
}
