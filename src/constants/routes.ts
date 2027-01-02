export const ROUTES = {
  home: '/',
  dashboard: '/dashboard',
  projects: '/projects',
  ideas: '/ideas',
  categories: '/categories',
  profile: '/profile',
  login: '/login',
  signup: '/signup',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
} as const;

export type RoutePath = (typeof ROUTES)[keyof typeof ROUTES];

export type WorkspaceView = 'dashboard' | 'projects' | 'ideas' | 'categories' | 'overview' | 'profile';

export interface NavItem {
  id: WorkspaceView;
  label: string;
  shortLabel: string;
  description: string;
  bottomNav?: boolean;
}

export const WORKSPACE_NAV_ITEMS: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Home',
    description: 'Metrics & activity',
    bottomNav: true,
  },
  {
    id: 'projects',
    label: 'Projects',
    shortLabel: 'Projects',
    description: 'Details & gallery',
    bottomNav: true,
  },
  {
    id: 'ideas',
    label: 'Ideas',
    shortLabel: 'Ideas',
    description: 'Submit & vote',
    bottomNav: true,
  },
  {
    id: 'categories',
    label: 'Categories',
    shortLabel: 'Tracks',
    description: 'Browse tracks',
    bottomNav: false,
  },
  {
    id: 'overview',
    label: 'Overview',
    shortLabel: 'Explore',
    description: '3D studio showcase',
    bottomNav: false,
  },
  {
    id: 'profile',
    label: 'Profile',
    shortLabel: 'Profile',
    description: 'Account & avatar',
    bottomNav: true,
  },
];
