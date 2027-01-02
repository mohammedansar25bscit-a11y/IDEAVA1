import { WORKSPACE_NAV_ITEMS, type WorkspaceView } from '@/constants/routes';
import { NavIcon } from './NavIcon';

interface BottomNavProps {
  activeView: WorkspaceView;
  onNavigate: (view: WorkspaceView) => void;
  onOpenMenu: () => void;
}

export function BottomNav({ activeView, onNavigate, onOpenMenu }: BottomNavProps) {
  const mobileItems = WORKSPACE_NAV_ITEMS.filter((item) => item.bottomNav !== false);

  return (
    <nav className="bottom-nav glass-panel" aria-label="Mobile navigation">
      {mobileItems.map((item) => {
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-nav-item${isActive ? ' bottom-nav-item--active' : ''}`}
            onClick={() => onNavigate(item.id)}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="bottom-nav-indicator" aria-hidden="true" />
            <NavIcon name={item.id} />
            <span className="bottom-nav-label">{item.shortLabel}</span>
          </button>
        );
      })}

      <button
        type="button"
        className="bottom-nav-item"
        onClick={onOpenMenu}
        aria-label="Open menu drawer"
      >
        <NavIcon name="menu" />
        <span className="bottom-nav-label">Menu</span>
      </button>
    </nav>
  );
}
