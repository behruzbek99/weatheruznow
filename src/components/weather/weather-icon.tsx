import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Moon, Sun } from 'lucide-react';
export function WeatherIcon({ code, day = true, size = 34, className = '' }: { code: number | null | undefined; day?: boolean; size?: number; className?: string }) {
  const Icon = code == null ? Cloud : code === 0 || code === 1 ? (day ? Sun : Moon) : code === 2 ? (day ? CloudSun : CloudMoon) : code === 3 ? Cloud : code === 45 || code === 48 ? CloudFog : code >= 95 ? CloudLightning : (code >= 71 && code <= 77) || code === 85 || code === 86 ? CloudSnow : code >= 61 ? CloudRain : CloudDrizzle;
  return <Icon aria-hidden="true" size={size} strokeWidth={1.6} className={`weather-icon ${code === 0 || code === 1 || code === 2 ? 'sun-icon' : ''} ${className}`} />;
}
