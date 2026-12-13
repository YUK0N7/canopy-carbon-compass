import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/components/studio/overview';
export const Route = createFileRoute('/overview')({
  head: () => ({ meta: [
    { title: 'CoolBeam AI — Overview' },
    { name: 'description', content: 'Explore urban heat exposure and structural embodied carbon with illustrative scenario data.' },
    { property: 'og:title', content: 'CoolBeam AI — Overview' },
    { property: 'og:description', content: 'Connected heat and carbon decision-support studio.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' }
  ] }),
  component: Overview,
});
