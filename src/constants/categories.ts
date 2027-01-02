import type { CategoryDefinition, IdeaCategory } from '@/types';

export const PROJECT_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'product',
    name: 'Product',
    tagline: 'Roadmaps, launches & user value',
    description:
      'Turn user pain points into focused product concepts, MVPs, and measurable feature experiments.',
    iconLabel: 'PR',
    accent: 'indigo',
    highlights: ['MVP Scoping', 'User Research', 'Growth Loops'],
    featured: true,
  },
  {
    id: 'ai',
    name: 'AI & Data',
    tagline: 'Smart assistants & automation',
    description:
      'Explore applied machine learning workflows, intelligent summaries, recommendation engines, and analytics.',
    iconLabel: 'AI',
    accent: 'cyan',
    highlights: ['LLM Workflows', 'Automation', 'Analytics'],
    featured: true,
  },
  {
    id: 'design',
    name: 'Design',
    tagline: '3D UI, systems & visual craft',
    description:
      'Shape memorable interfaces with spatial depth, accessible typography, motion tokens, and interactive prototypes.',
    iconLabel: 'UX',
    accent: 'rose',
    highlights: ['Design Systems', '3D Motion', 'Prototyping'],
    featured: true,
  },
  {
    id: 'engineering',
    name: 'Engineering',
    tagline: 'Architecture, APIs & tooling',
    description:
      'Build resilient frontend frameworks, developer utilities, performance upgrades, and scalable cloud pipelines.',
    iconLabel: 'EN',
    accent: 'amber',
    highlights: ['TypeScript', 'Performance', 'DevTools'],
    featured: false,
  },
  {
    id: 'social',
    name: 'Community',
    tagline: 'Teams, events & open collaboration',
    description:
      'Connect builders, mentors, and learners through campus hackathons, peer reviews, and shared learning hubs.',
    iconLabel: 'CM',
    accent: 'emerald',
    highlights: ['Hackathons', 'Mentorship', 'Open Source'],
    featured: false,
  },
];

export const CATEGORY_MAP: Record<IdeaCategory, CategoryDefinition> = PROJECT_CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<IdeaCategory, CategoryDefinition>
);
