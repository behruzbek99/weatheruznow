import { createFileRoute, ClientOnly } from '@tanstack/react-router';
import { Dashboard } from '@/components/weather/dashboard';
import sky from '@/assets/weather-sky.asset.json';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'WeatherNow — Bugungi ob-havo va aniq prognoz' },
    { name: 'description', content: 'Shahringiz uchun hozirgi ob-havo, 24 soatlik va 7 kunlik prognoz. Open-Meteo haqiqiy ma’lumotlari bilan.' },
    { property: 'og:title', content: 'WeatherNow — Bugungi ob-havo' },
    { property: 'og:description', content: 'Dunyo shaharlari ob-havosi, soatlik va haftalik prognoz, barcha ma’lumot bir joyda.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
    { property: 'og:image', content: sky.url }, { name: 'twitter:image', content: sky.url },
  ] }),
  component: () => <ClientOnly fallback={<div className="weather-loading"><h1>WeatherNow</h1><p>Ob-havo yuklanmoqda...</p></div>}><Dashboard /></ClientOnly>,
});
