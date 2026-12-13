import { createFileRoute } from '@tanstack/react-router';
import { HeatStudio } from '@/components/studio/heat';
export const Route = createFileRoute('/heat')({
  head: () => ({ meta: [
    { title: 'CoolBeam AI — Heat Intelligence' },
    { name: 'description', content: 'Explore urban heat exposure and structural embodied carbon with illustrative scenario data.' },
    { property: 'og:title', content: 'CoolBeam AI — Heat Intelligence' },
    { property: 'og:description', content: 'Connected heat and carbon decision-support studio.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' }
  ] }),
  component: HeatStudio,
});
