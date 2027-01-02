import { APP_CONFIG } from '@/config/app';
import { WORKSPACE_NAV_ITEMS, type WorkspaceView } from '@/constants/routes';
import type { AuthUser } from '@/types';
import { NavIcon } from './NavIcon';

interface SidebarProps {
  activeView: WorkspaceView;
  collapsed: boolean;
  mobileOpen: boolean;
  user?: AuthUser | null;
  onNavigate: (view: WorkspaceView) => void;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onLogout?: () => void;
}

export function Sidebar({
  activeView,
  collapsed,
  mobileOpen,
  user,
  onNavigate,
  onToggleCollapse,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  const userInitial = user?.name.charAt(0).toUpperCase() ?? 'I';

  function handleSelect(view: WorkspaceView) {
    onNavigate(view);
    onCloseMobile();
  }

  return (
    <>
      <div
        className={`sidebar-backdrop${mobileOpen ? ' sidebar-backdrop--open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside
        className={`sidebar glass-panel${collapsed ? ' sidebar--collapsed' : ''}${
          mobileOpen ? ' sidebar--mobile-open' : ''
        }`}
        aria-label="Sidebar navigation"
      >
        <div className="sidebar-top">
          <div className="app-brand-group">
            <span className="app-brand-mark" aria-hidden="true">I</span>
            <span className="app-brand sidebar-label">{APP_CONFIG.name}</span>
          </div>

          <button
            type="button"
            className="sidebar-icon-btn sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <NavIcon
              name="chevron"
              className={collapsed ? 'chevron-rotated' : undefined}
            />
          </button>

          <button
            type="button"
            className="sidebar-icon-btn sidebar-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <NavIcon name="close" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Workspace views">
          {WORKSPACE_NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-link${isActive ? ' sidebar-link--active' : ''}`}
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
              >
                <span className="sidebar-link-icon">
                  <NavIcon name={item.id} />
                </span>
                <span className="sidebar-link-text sidebar-label">
                  <span className="sidebar-link-title">{item.label}</span>
                  <span className="sidebar-link-desc">{item.description}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {user ? (
            <button
              type="button"
              className="sidebar-user sidebar-user-btn"
              onClick={() => handleSelect('profile')}
              title={collapsed ? user.name : 'Edit profile'}
            >
              {user.avatarDataUrl ? (
                <img src={user.avatarDataUrl} alt="" className="user-avatar user-avatar-img" />
              ) : (
                <span className="user-avatar" aria-hidden="true">{userInitial}</span>
              )}
              <div className="sidebar-user-meta sidebar-label">
                <span className="sidebar-user-name">{user.name}</span>
                <span className="sidebar-user-email mono-label">{user.email}</span>
              </div>
            </button>
          ) : null}

          {onLogout ? (
            <button
              type="button"
              className="sidebar-link sidebar-logout"
              onClick={onLogout}
              title={collapsed ? 'Sign out' : undefined}
            >
              <span className="sidebar-link-icon">
                <NavIcon name="logout" />
              </span>
              <span className="sidebar-label">Sign out</span>
            </button>
          ) : null}
        </div>
      </aside>
    </>
  );
}
