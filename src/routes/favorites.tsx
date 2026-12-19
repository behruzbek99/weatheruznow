import { createFileRoute, ClientOnly } from '@tanstack/react-router';
import { SavedCities } from '@/components/weather/dashboard';
export const Route = createFileRoute('/favorites')({
  head: () => ({ meta: [{ title: 'Sevimli shaharlar — WeatherNow' }, { name: 'description', content: 'Saqlangan shaharlaringiz uchun haqiqiy ob-havo ma’lumotlarini kuzating.' }, { property: 'og:title', content: 'Sevimli shaharlar — WeatherNow' }, { property: 'og:description', content: 'Sevimli joylaringizning ob-havosi bir qarashda.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: () => <ClientOnly fallback={<p>Shaharlar yuklanmoqda...</p>}><SavedCities mode="favorites" /></ClientOnly>,
});
