export interface ModuleSummary {
  id: string;
  title: string;
  description: string;
}

export interface ApiResponse<T> {
  data: T;
  error: string | null;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'member' | 'admin';
  avatarDataUrl?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  roleTitle: string;
  bio: string;
  location: string;
  website: string;
  avatarDataUrl?: string;
  updatedAt: number;
}

export interface AuthSession {
  user: AuthUser;
  token: string;
  expiresAt: number;
  remember: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  remember?: boolean;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  remember?: boolean;
}

export interface PasswordStrength {
  score: number;
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasUpper: boolean;
    hasLower: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
}

export interface ResetPasswordInput {
  email: string;
  code: string;
  password: string;
  confirmPassword: string;
}

export interface PasswordResetRequestResult {
  ok: boolean;
  message: string;
  demoCode?: string;
  expiresAt?: number;
  error?: string;
}

export interface AuthResult {
  ok: boolean;
  session?: AuthSession;
  error?: string;
  fieldErrors?: Partial<Record<'name' | 'email' | 'password' | 'confirmPassword' | 'code', string>>;
  lockedUntil?: number;
}

export type DashboardTimeframe = '7d' | '30d' | '90d';
export type ActivityCategory = 'project' | 'idea' | 'design' | 'security';

export interface ProjectStat {
  id: string;
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  iconLabel: string;
  accent: 'indigo' | 'cyan' | 'violet' | 'emerald' | 'rose' | 'amber';
}

export interface VelocityPoint {
  label: string;
  ideas: number;
  completed: number;
}

export interface ProjectProgress {
  id: string;
  name: string;
  owner: string;
  progress: number;
  status: 'On Track' | 'At Risk' | 'Completed';
  accent: 'indigo' | 'cyan' | 'rose' | 'emerald' | 'amber';
}

export interface ActivityItem {
  id: string;
  title: string;
  detail: string;
  category: ActivityCategory;
  actor: string;
  timestamp: number;
}

export type IdeaCategory = 'product' | 'ai' | 'design' | 'engineering' | 'social';
export type IdeaStage = 'Concept' | 'Prototype' | 'In Review';

export interface CommunityIdea {
  id: string;
  title: string;
  summary: string;
  category: IdeaCategory;
  stage: IdeaStage;
  tags: string[];
  authorName: string;
  authorEmail: string;
  upvotes: number;
  upvotedBy: string[];
  createdAt: number;
}

export interface CreateIdeaInput {
  title: string;
  summary: string;
  category: IdeaCategory;
  stage: IdeaStage;
  tags: string[];
}

export type IdeaSortOption = 'relevance' | 'newest' | 'votes';

export interface IdeaFilterState {
  query: string;
  category: 'all' | IdeaCategory;
  stage: 'all' | IdeaStage;
  tag: string | null;
  authorOnly: boolean;
  minVotes: number;
  sortBy: IdeaSortOption;
}

export interface ScoredIdea {
  idea: CommunityIdea;
  score: number;
  matchedFields: Array<'title' | 'tag' | 'category' | 'author' | 'summary'>;
}

export interface CategoryDefinition {
  id: IdeaCategory;
  name: string;
  tagline: string;
  description: string;
  iconLabel: string;
  accent: 'indigo' | 'cyan' | 'rose' | 'amber' | 'emerald';
  highlights: string[];
  featured: boolean;
}

export type ProjectStatus = 'Active' | 'Completed' | 'Planning';

export interface ProjectMilestone {
  id: string;
  title: string;
  due: string;
  done: boolean;
}

export interface ProjectGalleryImage {
  id: string;
  caption: string;
  src: string;
}

export interface ProjectDetail {
  id: string;
  title: string;
  subtitle: string;
  category: IdeaCategory;
  status: ProjectStatus;
  accent: 'indigo' | 'cyan' | 'rose' | 'amber' | 'emerald';
  lead: string;
  team: string[];
  timeline: string;
  version: string;
  description: string[];
  objectives: string[];
  techStack: string[];
  metrics: Array<{ label: string; value: string }>;
  gallery: ProjectGalleryImage[];
  milestones: ProjectMilestone[];
  repositoryLabel: string;
}
