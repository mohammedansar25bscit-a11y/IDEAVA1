import type { ProjectDetail } from '@/types';

function createPreviewDataUrl(
  title: string,
  subtitle: string,
  from: string,
  mid: string,
  to: string,
  badge: string
): string {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#090d1f"/>
          <stop offset="55%" stop-color="${mid}" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#070a14"/>
        </linearGradient>
        <radialGradient id="orb1" cx="22%" cy="28%" r="48%">
          <stop offset="0%" stop-color="${from}" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="${from}" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="orb2" cx="82%" cy="74%" r="44%">
          <stop offset="0%" stop-color="${to}" stop-opacity="0.62"/>
          <stop offset="100%" stop-color="${to}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="960" height="540" fill="url(#bg)"/>
      <rect width="960" height="540" fill="url(#orb1)"/>
      <rect width="960" height="540" fill="url(#orb2)"/>
      <g opacity="0.2" stroke="#c7d2fe" stroke-width="1">
        <line x1="0" y1="420" x2="960" y2="420"/>
        <line x1="0" y1="468" x2="960" y2="468"/>
        <line x1="160" y1="380" x2="0" y2="540"/>
        <line x1="360" y1="380" x2="240" y2="540"/>
        <line x1="600" y1="380" x2="720" y2="540"/>
        <line x1="800" y1="380" x2="960" y2="540"/>
      </g>
      <rect x="64" y="64" width="832" height="412" rx="28" fill="rgba(13,18,36,0.58)" stroke="rgba(255,255,255,0.22)" stroke-width="1.5"/>
      <rect x="108" y="112" width="168" height="36" rx="18" fill="${from}" fill-opacity="0.24" stroke="${to}" stroke-opacity="0.5"/>
      <text x="192" y="135" text-anchor="middle" fill="#e0f2fe" font-family="system-ui,sans-serif" font-size="14" font-weight="700" letter-spacing="1.4">${badge}</text>
      <text x="108" y="218" fill="#ffffff" font-family="system-ui,sans-serif" font-size="44" font-weight="700">${title}</text>
      <text x="108" y="264" fill="#cbd5f5" font-family="system-ui,sans-serif" font-size="22" font-weight="400">${subtitle}</text>
      <rect x="108" y="328" width="210" height="86" rx="16" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)"/>
      <rect x="342" y="328" width="210" height="86" rx="16" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)"/>
      <rect x="576" y="328" width="276" height="86" rx="16" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)"/>
      <rect x="132" y="354" width="96" height="12" rx="6" fill="${from}" fill-opacity="0.8"/>
      <rect x="132" y="378" width="144" height="10" rx="5" fill="#94a3b8" fill-opacity="0.45"/>
      <rect x="366" y="354" width="120" height="12" rx="6" fill="${to}" fill-opacity="0.8"/>
      <rect x="366" y="378" width="150" height="10" rx="5" fill="#94a3b8" fill-opacity="0.45"/>
      <rect x="600" y="354" width="180" height="12" rx="6" fill="${mid}" fill-opacity="0.8"/>
      <rect x="600" y="378" width="212" height="10" rx="5" fill="#94a3b8" fill-opacity="0.45"/>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const DETAILED_PROJECTS: ProjectDetail[] = [
  {
    id: 'aurora-design-system',
    title: 'Aurora Design System',
    subtitle: '3D-inspired glassmorphic tokens, motion primitives & typography',
    category: 'design',
    status: 'Completed',
    accent: 'rose',
    lead: 'Ansar',
    team: ['Ansar', 'Maya Chen'],
    timeline: 'Dec 2026 – Jan 2027',
    version: 'v1.2',
    description: [
      'Aurora Design System establishes the visual language for every screen inside IDEAVA. It pairs deep obsidian surfaces with multi-stop aurora gradients, specular inner borders, and responsive CSS 3D depth.',
      'All typography scales smoothly across desktop and mobile using Space Grotesk for display headlines, Plus Jakarta Sans for readable prose, and JetBrains Mono for tabular metrics and badges.',
    ],
    objectives: [
      'Deliver hardware-accelerated glassmorphism without external UI runtime bloat.',
      'Guarantee crisp contrast ratios across dark cards, inputs, and status badges.',
      'Respect prefers-reduced-motion while preserving layered visual hierarchy.',
    ],
    techStack: ['React 18', 'TypeScript', 'CSS Custom Properties', 'Vite'],
    metrics: [
      { label: 'Design Tokens', value: '42' },
      { label: 'Core Surfaces', value: '6' },
      { label: 'Frame Target', value: '60 fps' },
    ],
    gallery: [
      {
        id: 'aurora-1',
        caption: 'Aurora ambient mesh backdrop and specular card surfaces',
        src: createPreviewDataUrl('Aurora Design System', 'Glassmorphic 3D surface tokens & gradients', '#6366f1', '#a855f7', '#22d3ee', 'DESIGN SYSTEM'),
      },
      {
        id: 'aurora-2',
        caption: 'Display, body, and tabular monospace typography pairing',
        src: createPreviewDataUrl('Typography Scale', 'Space Grotesk · Plus Jakarta · JetBrains Mono', '#f472b6', '#8b5cf6', '#38bdf8', 'TYPOGRAPHY'),
      },
    ],
    milestones: [
      { id: 'm-1', title: 'Define core palette and 3D shadow tokens', due: 'Week 1', done: true },
      { id: 'm-2', title: 'Ship interactive tilt Card component', due: 'Week 2', done: true },
      { id: 'm-3', title: 'Add reduced-motion accessibility guards', due: 'Week 3', done: true },
    ],
    repositoryLabel: 'IDEAVA1 / src / styles',
  },
  {
    id: 'auth-recovery-suite',
    title: 'Auth & Recovery Suite',
    subtitle: 'Client-side PBKDF2 authentication, registration & reset codes',
    category: 'engineering',
    status: 'Completed',
    accent: 'cyan',
    lead: 'Ansar',
    team: ['Ansar', 'Liam Park'],
    timeline: 'Jan 2027',
    version: 'v1.0',
    description: [
      'A complete client-side authentication flow featuring Login, Signup, Forgot Password, and Reset Password views protected by Web Crypto PBKDF2-SHA256 password derivation.',
      'Sessions expire automatically after 8 hours (or 7 days with Remember Me), while brute-force attempts trigger a timed 60-second cooldown with live countdown feedback.',
    ],
    objectives: [
      'Never store plaintext passwords or raw recovery codes in browser storage.',
      'Provide instant field-level validation and a live password strength meter.',
      'Allow seamless demo testing before wiring a production backend API.',
    ],
    techStack: ['Web Crypto API', 'PBKDF2-SHA256', 'React Hooks', 'TypeScript'],
    metrics: [
      { label: 'Hash Rounds', value: '100k' },
      { label: 'Lockout Window', value: '60s' },
      { label: 'Code TTL', value: '10 min' },
    ],
    gallery: [
      {
        id: 'auth-1',
        caption: 'Salted Web Crypto authentication and session lifecycle',
        src: createPreviewDataUrl('Auth & Recovery', 'PBKDF2 hashing & expiring session tokens', '#06b6d4', '#6366f1', '#34d399', 'SECURITY FLOW'),
      },
      {
        id: 'auth-2',
        caption: 'Single-use 6-digit recovery code verification pipeline',
        src: createPreviewDataUrl('Reset Pipeline', 'SHA-256 single-use recovery code check', '#34d399', '#0ea5e9', '#818cf8', 'RECOVERY'),
      },
    ],
    milestones: [
      { id: 'm-4', title: 'Implement Login page and lockout protection', due: 'Phase 04', done: true },
      { id: 'm-5', title: 'Build Signup form with strength meter', due: 'Phase 05', done: true },
      { id: 'm-6', title: 'Add Forgot & Reset Password flow', due: 'Phase 06', done: true },
    ],
    repositoryLabel: 'IDEAVA1 / src / services / auth.ts',
  },
  {
    id: 'interactive-dashboard',
    title: 'Interactive Dashboard',
    subtitle: 'Timeframe metrics, velocity charts & live team activity feed',
    category: 'product',
    status: 'Active',
    accent: 'indigo',
    lead: 'Maya Chen',
    team: ['Maya Chen', 'Ansar'],
    timeline: 'Jan 2027 – Ongoing',
    version: 'v0.9',
    description: [
      'The IDEAVA Dashboard serves as the command center for signed-in creators. It tracks active projects, captured ideas, completed milestones, and pending reviews across selectable 7D, 30D, and 90D windows.',
      'Creators can inspect daily output on the dual-bar velocity chart, monitor track completion percentages, and log new milestones straight into the filterable activity stream.',
    ],
    objectives: [
      'Keep key workspace health indicators visible above the fold.',
      'Connect newly published community ideas directly into the activity timeline.',
      'Maintain smooth hover states and instant timeframe switching.',
    ],
    techStack: ['React 18', 'CSS Grid', 'LocalStorage', 'TypeScript'],
    metrics: [
      { label: 'Timeframes', value: '3' },
      { label: 'KPI Cards', value: '4' },
      { label: 'Chart Deps', value: '0' },
    ],
    gallery: [
      {
        id: 'dash-1',
        caption: 'KPI cards, timeframe selector, and Ideas vs. Milestones chart',
        src: createPreviewDataUrl('Interactive Dashboard', 'Live KPI cards & timeframe velocity bars', '#6366f1', '#4f46e5', '#22d3ee', 'ANALYTICS'),
      },
      {
        id: 'dash-2',
        caption: 'Category-filtered activity timeline with quick update logger',
        src: createPreviewDataUrl('Activity Stream', 'Instant milestone logs synced locally', '#818cf8', '#a855f7', '#34d399', 'REAL-TIME'),
      },
    ],
    milestones: [
      { id: 'm-7', title: 'Build timeframe KPI cards and bar chart', due: 'Phase 07', done: true },
      { id: 'm-8', title: 'Wire quick activity logger to localStorage', due: 'Phase 07', done: true },
      { id: 'm-9', title: 'Connect live backend analytics endpoint', due: 'Upcoming', done: false },
    ],
    repositoryLabel: 'IDEAVA1 / src / pages / DashboardPage.tsx',
  },
  {
    id: 'spatial-idea-canvas',
    title: 'Spatial Idea Canvas',
    subtitle: 'Collaborative discovery board for community project pitches',
    category: 'ai',
    status: 'Planning',
    accent: 'emerald',
    lead: 'Liam Park',
    team: ['Liam Park', 'Maya Chen', 'Ansar'],
    timeline: 'Q1 2027',
    version: 'v0.3',
    description: [
      'Spatial Idea Canvas expands IDEAVA beyond linear lists by clustering related community ideas into thematic constellations. Contributors filter by skill tags, spot emerging trends, and turn top-voted pitches into scoped projects.',
      'Early milestones focus on clean category filtering, tag deduplication, and lightweight voting mechanics already powering the Ideas and Categories pages.',
    ],
    objectives: [
      'Turn community-submitted ideas into structured, milestone-ready projects.',
      'Provide fast keyboard-friendly filtering across categories and tags.',
      'Surface trending ideas automatically via upvote velocity.',
    ],
    techStack: ['React 18', 'TypeScript', 'CSS Transforms', 'Idea Services'],
    metrics: [
      { label: 'Tracks', value: '5' },
      { label: 'Max Tags', value: '5 / idea' },
      { label: 'Stage', value: 'Concept' },
    ],
    gallery: [
      {
        id: 'canvas-1',
        caption: 'Concept blueprint for clustering related community pitches',
        src: createPreviewDataUrl('Spatial Idea Canvas', 'Tag-driven idea clusters & pitch flows', '#10b981', '#06b6d4', '#818cf8', 'CONCEPT'),
      },
      {
        id: 'canvas-2',
        caption: 'Voting and spotlight workflows connecting Ideas to Projects',
        src: createPreviewDataUrl('Community Spotlight', 'Promote top-voted pitches to builds', '#fbbf24', '#ec4899', '#6366f1', 'ROADMAP'),
      },
    ],
    milestones: [
      { id: 'm-10', title: 'Ship Idea Submission & Upvoting feed', due: 'Phase 11', done: true },
      { id: 'm-11', title: 'Launch Project Categories & Spotlight', due: 'Phase 12', done: true },
      { id: 'm-12', title: 'Prototype interactive clustering canvas', due: 'Planned', done: false },
    ],
    repositoryLabel: 'IDEAVA1 / src / pages / IdeasPage.tsx',
  },
];
