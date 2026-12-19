import { createFileRoute, ClientOnly } from '@tanstack/react-router';
import { SavedCities } from '@/components/weather/dashboard';
export const Route = createFileRoute('/recent')({
  head: () => ({ meta: [{ title: 'Qidiruv tarixi — WeatherNow' }, { name: 'description', content: 'Yaqinda qidirgan shaharlaringizning ob-havosiga tez qayting.' }, { property: 'og:title', content: 'Qidiruv tarixi — WeatherNow' }, { property: 'og:description', content: 'Yaqinda ko‘rilgan dunyo shaharlari va ularning ob-havosi.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: () => <ClientOnly fallback={<p>Qidiruv tarixi yuklanmoqda...</p>}><SavedCities mode="recent" /></ClientOnly>,
});
