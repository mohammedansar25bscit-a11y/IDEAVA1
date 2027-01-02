export const ROUTES = {
  home: '/',
  dashboard: '/dashboard',
  login: '/login',
  signup: '/signup',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

export type WorkspaceView = 'dashboard' | 'overview';

export interface NavItem {
  id: WorkspaceView;
  label: string;
  shortLabel: string;
  description: string;
}

export const WORKSPACE_NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Home',
    description: 'Metrics & activity',
  },
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Explore',
    description: '3D studio showcase',
  },
];
