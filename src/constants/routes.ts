export const ROUTES = {
  home: '/',
  dashboard: '/dashboard',
  profile: '/profile',
  login: '/login',
  signup: '/signup',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

export type WorkspaceView = 'dashboard' | 'overview' | 'profile';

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
  {
    id: 'profile',
    label: 'Profile',
    shortLabel: 'Profile',
    description: 'Account & avatar',
  },
];
