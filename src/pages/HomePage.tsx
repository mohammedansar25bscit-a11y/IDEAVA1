import { Card } from '@/components/ui';
import { APP_CONFIG } from '@/config/app';
import type { ModuleSummary } from '@/types';

interface ShowcaseModule extends ModuleSummary {
  iconLabel: string;
  tag: string;
  accent: 'indigo' | 'cyan' | 'violet' | 'emerald';
}

const ARCHITECTURE_MODULES: ShowcaseModule[] = [
  {
    id: 'components',
    title: 'Components',
    description: 'Layered glass shells and interactive 3D UI primitives with clean barrel exports.',
    iconLabel: 'UI',
    tag: 'Layer 01',
    accent: 'indigo',
  },
  {
    id: 'pages',
    title: 'Pages',
    description: 'Composable route-level workspaces designed for rapid feature delivery.',
    iconLabel: 'PG',
    tag: 'Layer 02',
    accent: 'cyan',
  },
  {
    id: 'services',
    title: 'Services & Hooks',
    description: 'Typed persistence, integration boundaries, and reusable React state hooks.',
    iconLabel: 'SV',
    tag: 'Layer 03',
    accent: 'violet',
  },
  {
    id: 'config',
    title: 'Config & Types',
    description: 'Centralized runtime settings, route contracts, and strict TypeScript models.',
    iconLabel: 'TS',
    tag: 'Layer 04',
    accent: 'emerald',
  },
];

const WORKSPACE_METRICS = [
  { value: '60 fps', label: 'Hardware-accelerated CSS 3D' },
  { value: '0 deps', label: 'Heavy 3D runtime bloat avoided' },
  { value: 'Strict TS', label: 'Type-safe scalable foundation' },
  { value: 'Phase 02', label: 'Visual theme complete' },
];

export function HomePage() {
  function scrollToModules() {
    document.getElementById('modules')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <section>
      <div className="hero">
        <div>
          <span className="hero-eyebrow">Spatial Workspace · Phase 02</span>
          <h1 className="hero-title">Ideas sculpted in three dimensions.</h1>
          <p className="hero-subtitle">
            {APP_CONFIG.description} Experience a tactile, depth-driven interface crafted with
            frosted glass surfaces, ambient lighting, and responsive perspective motion.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn-3d btn-3d--primary" onClick={scrollToModules}>
              Explore Architecture
            </button>
            <button type="button" className="btn-3d btn-3d--ghost" onClick={scrollToModules}>
              View Modules
            </button>
          </div>
        </div>

        <div className="hero-stage" aria-hidden="true">
          <div className="prism-halo" />
          <div className="prism-ring" />
          <div className="prism-ring prism-ring--inner" />
          <div className="prism-cube">
            <div className="prism-face prism-face--front">IDEAVA</div>
            <div className="prism-face prism-face--back">DEPTH</div>
            <div className="prism-face prism-face--right">CORE</div>
            <div className="prism-face prism-face--left">FLOW</div>
            <div className="prism-face prism-face--top">3D UI</div>
            <div className="prism-face prism-face--bottom">v0.1</div>
          </div>
          <div className="stage-floor" />
        </div>
      </div>

      <div id="modules">
        <div className="section-header">
          <div>
            <h2 className="section-title">Modular Architecture</h2>
            <p className="section-subtitle">
              Hover any card to inspect its 3D depth tilt and specular lighting.
            </p>
          </div>
        </div>

        <div className="grid">
          {ARCHITECTURE_MODULES.map((module) => (
            <Card
              key={module.id}
              title={module.title}
              description={module.description}
              iconLabel={module.iconLabel}
              tag={module.tag}
              accent={module.accent}
            />
          ))}
        </div>
      </div>

      <div className="stats-strip" aria-label="Workspace highlights">
        {WORKSPACE_METRICS.map((metric) => (
          <div key={metric.label} className="stat-tile">
            <div className="stat-value">{metric.value}</div>
            <div className="stat-label">{metric.label}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
