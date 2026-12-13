import { createFileRoute } from '@tanstack/react-router';
import { CarbonStudio } from '@/components/studio/carbon';
export const Route = createFileRoute('/carbon')({
  head: () => ({ meta: [
    { title: 'CoolBeam AI — Carbon Optimizer' },
    { name: 'description', content: 'Explore urban heat exposure and structural embodied carbon with illustrative scenario data.' },
    { property: 'og:title', content: 'CoolBeam AI — Carbon Optimizer' },
    { property: 'og:description', content: 'Connected heat and carbon decision-support studio.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' }
  ] }),
  component: CarbonStudio,
});
