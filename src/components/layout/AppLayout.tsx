import type { ReactNode } from 'react';
import { APP_CONFIG } from '@/config/app';

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <span className="app-brand">{APP_CONFIG.name}</span>
          <span className="app-badge">v{APP_CONFIG.version}</span>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span>{APP_CONFIG.name}</span>
          <span>Phase 01 — Foundation</span>
        </div>
      </footer>
    </div>
  );
}
