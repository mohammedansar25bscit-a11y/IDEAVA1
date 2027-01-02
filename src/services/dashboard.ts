import { readStorage, writeStorage } from './storage';
import type {
  ActivityCategory,
  ActivityItem,
  DashboardTimeframe,
  ProjectProgress,
  ProjectStat,
  VelocityPoint,
} from '@/types';

const ACTIVITIES_STORAGE_KEY = 'dashboard-activities-v1';

const STATS_BY_TIMEFRAME: Record<DashboardTimeframe, ProjectStat[]> = {
  '7d': [
    {
      id: 'projects',
      label: 'Active Projects',
      value: '12',
      delta: '+2 this week',
      positive: true,
      iconLabel: 'PR',
      accent: 'indigo',
    },
    {
      id: 'ideas',
      label: 'Ideas Captured',
      value: '48',
      delta: '+18%',
      positive: true,
      iconLabel: 'ID',
      accent: 'cyan',
    },
    {
      id: 'tasks',
      label: 'Milestones Done',
      value: '31',
      delta: '+9 completed',
      positive: true,
      iconLabel: 'OK',
      accent: 'emerald',
    },
    {
      id: 'review',
      label: 'Pending Reviews',
      value: '5',
      delta: '-2 vs last wk',
      positive: true,
      iconLabel: 'RV',
      accent: 'amber',
    },
  ],
  '30d': [
    {
      id: 'projects',
      label: 'Active Projects',
      value: '18',
      delta: '+5 this month',
      positive: true,
      iconLabel: 'PR',
      accent: 'indigo',
    },
    {
      id: 'ideas',
      label: 'Ideas Captured',
      value: '194',
      delta: '+24%',
      positive: true,
      iconLabel: 'ID',
      accent: 'cyan',
    },
    {
      id: 'tasks',
      label: 'Milestones Done',
      value: '126',
      delta: '+31% velocity',
      positive: true,
      iconLabel: 'OK',
      accent: 'emerald',
    },
    {
      id: 'review',
      label: 'Pending Reviews',
      value: '9',
      delta: '+3 queued',
      positive: false,
      iconLabel: 'RV',
      accent: 'rose',
    },
  ],
  '90d': [
    {
      id: 'projects',
      label: 'Active Projects',
      value: '34',
      delta: '+14 quarter',
      positive: true,
      iconLabel: 'PR',
      accent: 'indigo',
    },
    {
      id: 'ideas',
      label: 'Ideas Captured',
      value: '562',
      delta: '+41%',
      positive: true,
      iconLabel: 'ID',
      accent: 'cyan',
    },
    {
      id: 'tasks',
      label: 'Milestones Done',
      value: '389',
      delta: '+94% on-time',
      positive: true,
      iconLabel: 'OK',
      accent: 'emerald',
    },
    {
      id: 'review',
      label: 'Pending Reviews',
      value: '11',
      delta: '-6 backlog',
      positive: true,
      iconLabel: 'RV',
      accent: 'violet',
    },
  ],
};

const VELOCITY_BY_TIMEFRAME: Record<DashboardTimeframe, VelocityPoint[]> = {
  '7d': [
    { label: 'Mon', ideas: 6, completed: 4 },
    { label: 'Tue', ideas: 9, completed: 6 },
    { label: 'Wed', ideas: 7, completed: 5 },
    { label: 'Thu', ideas: 11, completed: 8 },
    { label: 'Fri', ideas: 8, completed: 6 },
    { label: 'Sat', ideas: 4, completed: 2 },
    { label: 'Sun', ideas: 3, completed: 2 },
  ],
  '30d': [
    { label: 'W1', ideas: 42, completed: 29 },
    { label: 'W2', ideas: 49, completed: 33 },
    { label: 'W3', ideas: 54, completed: 38 },
    { label: 'W4', ideas: 49, completed: 26 },
  ],
  '90d': [
    { label: 'Oct', ideas: 162, completed: 118 },
    { label: 'Nov', ideas: 188, completed: 132 },
    { label: 'Dec', ideas: 212, completed: 139 },
  ],
};

export const PROJECT_PROGRESS_ITEMS: ProjectProgress[] = [
  {
    id: 'p-1',
    name: 'Aurora Design System',
    owner: 'Ansar',
    progress: 100,
    status: 'Completed',
    accent: 'emerald',
  },
  {
    id: 'p-2',
    name: 'Auth & Recovery Suite',
    owner: 'Ansar',
    progress: 92,
    status: 'On Track',
    accent: 'cyan',
  },
  {
    id: 'p-3',
    name: 'Interactive Dashboard',
    owner: 'Maya Chen',
    progress: 78,
    status: 'On Track',
    accent: 'indigo',
  },
  {
    id: 'p-4',
    name: 'Collaboration Workspaces',
    owner: 'Liam Park',
    progress: 46,
    status: 'At Risk',
    accent: 'amber',
  },
];

function createSeedActivities(): ActivityItem[] {
  const now = Date.now();
  const min = 60 * 1000;
  const hour = 60 * min;

  return [
    {
      id: 'act-1',
      title: 'Dashboard analytics module initialized',
      detail: 'Added timeframe stats, velocity chart, and live activity feed.',
      category: 'project',
      actor: 'Ansar',
      timestamp: now - 14 * min,
    },
    {
      id: 'act-2',
      title: 'Password recovery flow verified',
      detail: 'Tested SHA-256 6-digit recovery code expiration and reset.',
      category: 'security',
      actor: 'Ansar',
      timestamp: now - 2 * hour,
    },
    {
      id: 'act-3',
      title: 'Glassmorphic token palette finalized',
      detail: 'Published aurora gradients with Space Grotesk & JetBrains Mono.',
      category: 'design',
      actor: 'Maya Chen',
      timestamp: now - 5 * hour,
    },
    {
      id: 'act-4',
      title: 'New idea submitted: Smart Roadmap View',
      detail: 'Interactive timeline linking milestones to team velocity.',
      category: 'idea',
      actor: 'Liam Park',
      timestamp: now - 26 * hour,
    },
  ];
}

export function getDashboardStats(timeframe: DashboardTimeframe): ProjectStat[] {
  return STATS_BY_TIMEFRAME[timeframe];
}

export function getVelocitySeries(timeframe: DashboardTimeframe): VelocityPoint[] {
  return VELOCITY_BY_TIMEFRAME[timeframe];
}

export function loadActivities(): ActivityItem[] {
  const saved = readStorage<ActivityItem[]>(ACTIVITIES_STORAGE_KEY, []);
  if (saved.length > 0) return saved;
  return createSeedActivities();
}

export function addActivity(
  current: ActivityItem[],
  title: string,
  category: ActivityCategory,
  actor: string
): ActivityItem[] {
  const newItem: ActivityItem = {
    id: `act-${Date.now()}`,
    title: title.trim(),
    detail: `Logged from the dashboard by ${actor}.`,
    category,
    actor,
    timestamp: Date.now(),
  };
  const updated = [newItem, ...current].slice(0, 20);
  writeStorage(ACTIVITIES_STORAGE_KEY, updated);
  return updated;
}

export function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(1, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}d ago`;
}
