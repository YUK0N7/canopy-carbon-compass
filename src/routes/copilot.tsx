import { createFileRoute } from '@tanstack/react-router';
import { CopilotStudio } from '@/components/studio/copilot';
export const Route = createFileRoute('/copilot')({
  head: () => ({ meta: [
    { title: 'CoolBeam AI — Copilot & Synthesis' },
    { name: 'description', content: 'Explore urban heat exposure and structural embodied carbon with illustrative scenario data.' },
    { property: 'og:title', content: 'CoolBeam AI — Copilot & Synthesis' },
    { property: 'og:description', content: 'Connected heat and carbon decision-support studio.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' }
  ] }),
  component: CopilotStudio,
});
