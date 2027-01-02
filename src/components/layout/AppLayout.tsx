import type { ReactNode } from 'react';
import { APP_CONFIG } from '@/config/app';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <div className="scene-backdrop" aria-hidden="true">
        <div className="scene-orb scene-orb--primary" />
        <div className="scene-orb scene-orb--cyan" />
        <div className="scene-orb scene-orb--violet" />
        <div className="scene-grid" />
      </div>

      <header className="app-header">
        <div className="app-header-inner glass-panel">
          <div className="app-brand-group">
            <span className="app-brand-mark" aria-hidden="true">I</span>
            <span className="app-brand">{APP_CONFIG.name}</span>
          </div>

          <nav className="app-nav" aria-label="Primary navigation">
            <span className="app-nav-pill app-nav-pill--active">Workspace</span>
            <span className="app-nav-pill">Modules</span>
            <span className="app-nav-pill">Architecture</span>
          </nav>

          <span className="app-badge">v{APP_CONFIG.version}</span>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        <div className="app-footer-inner glass-panel">
          <span className="footer-status">
            <span className="status-dot" aria-hidden="true" />
            {APP_CONFIG.name} Studio Ready
          </span>
          <span className="mono-label">Phase 03 — Gradients, Glass &amp; Typography</span>
        </div>
      </footer>
    </div>
  );
}
