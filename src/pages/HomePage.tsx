import { Card } from '@/components/ui';
import { APP_CONFIG } from '@/config/app';
import type { ModuleSummary } from '@/types';

const ARCHITECTURE_MODULES: ModuleSummary[] = [
  {
    id: 'components',
    title: 'Components',
    description: 'Reusable layout shells and UI primitives with barrel exports.',
  },
  {
    id: 'pages',
    title: 'Pages',
    description: 'Route-level screens isolated from shared infrastructure.',
  },
  {
    id: 'services',
    title: 'Services & Hooks',
    description: 'Typed storage, API clients, and reusable React hooks.',
  },
  {
    id: 'config',
    title: 'Config & Types',
    description: 'Centralized app settings, routes, constants, and shared types.',
  },
];

export function HomePage() {
  return (
    <section>
      <div className="hero">
        <h1 className="hero-title">{APP_CONFIG.name}</h1>
        <p className="hero-subtitle">{APP_CONFIG.description}</p>
      </div>

      <div className="grid">
        {ARCHITECTURE_MODULES.map((module) => (
          <Card
            key={module.id}
            title={module.title}
            description={module.description}
          />
        ))}
      </div>
    </section>
  );
}
