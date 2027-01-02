import { useMemo, useState, type FormEvent } from 'react';
import { Card } from '@/components/ui';
import {
  PROJECT_PROGRESS_ITEMS,
  addActivity,
  formatRelativeTime,
  getDashboardStats,
  getVelocitySeries,
  loadActivities,
} from '@/services';
import type { ActivityCategory, ActivityItem, AuthUser, DashboardTimeframe } from '@/types';

interface DashboardPageProps {
  user: AuthUser | null;
}

const TIMEFRAMES: Array<{ id: DashboardTimeframe; label: string }> = [
  { id: '7d', label: '7D' },
  { id: '30d', label: '30D' },
  { id: '90d', label: '90D' },
];

const CATEGORIES: Array<{ id: 'all' | ActivityCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'project', label: 'Projects' },
  { id: 'idea', label: 'Ideas' },
  { id: 'design', label: 'Design' },
  { id: 'security', label: 'Security' },
];

const CATEGORY_BADGE_CLASS: Record<ActivityCategory, string> = {
  project: 'act-badge--indigo',
  idea: 'act-badge--cyan',
  design: 'act-badge--rose',
  security: 'act-badge--emerald',
};

const PROGRESS_FILL_CLASS: Record<string, string> = {
  indigo: 'progress-fill--indigo',
  cyan: 'progress-fill--cyan',
  rose: 'progress-fill--rose',
  emerald: 'progress-fill--emerald',
  amber: 'progress-fill--amber',
};

export function DashboardPage({ user }: DashboardPageProps) {
  const [timeframe, setTimeframe] = useState<DashboardTimeframe>('7d');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ActivityCategory>('all');
  const [activities, setActivities] = useState<ActivityItem[]>(() => loadActivities());
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ActivityCategory>('idea');

  const stats = useMemo(() => getDashboardStats(timeframe), [timeframe]);
  const velocity = useMemo(() => getVelocitySeries(timeframe), [timeframe]);
  const maxVelocity = useMemo(
    () => Math.max(1, ...velocity.flatMap((point) => [point.ideas, point.completed])),
    [velocity]
  );

  const filteredActivities = useMemo(
    () =>
      categoryFilter === 'all'
        ? activities
        : activities.filter((item) => item.category === categoryFilter),
    [activities, categoryFilter]
  );

  const activePoint = hoveredIndex !== null ? velocity[hoveredIndex] : velocity[velocity.length - 1];

  function handleLogActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const actor = user?.name ?? 'Member';
    setActivities((prev) => addActivity(prev, trimmed, newCategory, actor));
    setNewTitle('');
  }

  return (
    <section className="dashboard">
      <div className="dash-header">
        <div>
          <span className="hero-eyebrow">Command Center · Phase 07</span>
          <h1 className="dash-title">
            Welcome back, <span className="text-gradient">{user?.name ?? 'Creator'}.</span>
          </h1>
          <p className="dash-subtitle">
            Track real-time project statistics, team velocity, and recent workspace activity.
          </p>
        </div>

        <div className="timeframe-switch glass-panel" role="group" aria-label="Dashboard timeframe">
          {TIMEFRAMES.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`timeframe-btn mono-label${timeframe === option.id ? ' timeframe-btn--active' : ''}`}
              onClick={() => {
                setTimeframe(option.id);
                setHoveredIndex(null);
              }}
              aria-pressed={timeframe === option.id}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="dash-kpi-grid">
        {stats.map((stat) => (
          <Card
            key={stat.id}
            title={stat.value}
            description={stat.label}
            iconLabel={stat.iconLabel}
            tag={stat.delta}
            accent={stat.accent}
            className={`dash-kpi-card${stat.positive ? '' : ' dash-kpi-card--warn'}`}
          />
        ))}
      </div>

      <div className="dash-main-grid">
        <article className="dash-panel glass-panel">
          <div className="dash-panel-head">
            <div>
              <h2 className="dash-panel-title">Ideas vs. Completed Milestones</h2>
              <p className="dash-panel-sub">
                Hover bars to inspect period output ({timeframe.toUpperCase()})
              </p>
            </div>
            {activePoint ? (
              <div className="chart-readout mono-label">
                <span>{activePoint.label}</span>
                <span className="readout-ideas">{activePoint.ideas} ideas</span>
                <span className="readout-done">{activePoint.completed} done</span>
              </div>
            ) : null}
          </div>

          <div className="bar-chart" role="img" aria-label="Ideas and completed milestones bar chart">
            {velocity.map((point, index) => {
              const ideasHeight = Math.round((point.ideas / maxVelocity) * 100);
              const doneHeight = Math.round((point.completed / maxVelocity) * 100);
              const isActive = hoveredIndex === index;

              return (
                <button
                  key={point.label}
                  type="button"
                  className={`bar-group${isActive ? ' bar-group--active' : ''}`}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setHoveredIndex(index)}
                  aria-label={`${point.label}: ${point.ideas} ideas, ${point.completed} completed`}
                >
                  <span className="bar-track">
                    <span
                      className="bar-col bar-col--ideas"
                      style={{ height: `${ideasHeight}%` }}
                    />
                    <span
                      className="bar-col bar-col--done"
                      style={{ height: `${doneHeight}%` }}
                    />
                  </span>
                  <span className="bar-label mono-label">{point.label}</span>
                </button>
              );
            })}
          </div>

          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-swatch legend-swatch--ideas" aria-hidden="true" />
              Ideas Captured
            </span>
            <span className="legend-item">
              <span className="legend-swatch legend-swatch--done" aria-hidden="true" />
              Milestones Completed
            </span>
          </div>
        </article>

        <article className="dash-panel glass-panel">
          <div className="dash-panel-head">
            <div>
              <h2 className="dash-panel-title">Project Progress</h2>
              <p className="dash-panel-sub">Active tracks across IDEAVA</p>
            </div>
            <span className="app-badge">{PROJECT_PROGRESS_ITEMS.length} active</span>
          </div>

          <ul className="progress-list">
            {PROJECT_PROGRESS_ITEMS.map((project) => (
              <li key={project.id} className="progress-item">
                <div className="progress-meta">
                  <div>
                    <span className="progress-name">{project.name}</span>
                    <span className="progress-owner">Lead: {project.owner}</span>
                  </div>
                  <div className="progress-right">
                    <span
                      className={`progress-status progress-status--${project.status
                        .toLowerCase()
                        .replace(' ', '-')}`}
                    >
                      {project.status}
                    </span>
                    <span className="progress-pct mono-label">{project.progress}%</span>
                  </div>
                </div>
                <div className="progress-track">
                  <div
                    className={`progress-fill ${PROGRESS_FILL_CLASS[project.accent] ?? 'progress-fill--indigo'}`}
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </article>
      </div>

      <article className="dash-panel glass-panel">
        <div className="dash-panel-head dash-panel-head--wrap">
          <div>
            <h2 className="dash-panel-title">Recent Activity</h2>
            <p className="dash-panel-sub">
              Showing {filteredActivities.length} of {activities.length} updates
            </p>
          </div>

          <div className="filter-pills" role="group" aria-label="Filter activities by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`filter-pill${categoryFilter === cat.id ? ' filter-pill--active' : ''}`}
                onClick={() => setCategoryFilter(cat.id)}
                aria-pressed={categoryFilter === cat.id}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <form className="quick-activity-form" onSubmit={handleLogActivity}>
          <input
            type="text"
            className="field-input"
            placeholder="Log a new update or milestone..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            aria-label="New activity title"
          />
          <select
            className="field-input quick-activity-select"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as ActivityCategory)}
            aria-label="Activity category"
          >
            <option value="idea">Idea</option>
            <option value="project">Project</option>
            <option value="design">Design</option>
            <option value="security">Security</option>
          </select>
          <button
            type="submit"
            className="btn-3d btn-3d--primary quick-activity-btn"
            disabled={!newTitle.trim()}
          >
            Add Update
          </button>
        </form>

        <ul className="activity-list">
          {filteredActivities.length === 0 ? (
            <li className="activity-empty">No activity found for this filter.</li>
          ) : (
            filteredActivities.map((item) => (
              <li key={item.id} className="activity-item">
                <span className={`act-badge mono-label ${CATEGORY_BADGE_CLASS[item.category]}`}>
                  {item.category}
                </span>
                <div className="activity-body">
                  <div className="activity-top">
                    <span className="activity-title">{item.title}</span>
                    <span className="activity-time mono-label">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                  <p className="activity-detail">
                    {item.detail} · <strong>{item.actor}</strong>
                  </p>
                </div>
              </li>
            ))
          )}
        </ul>
      </article>
    </section>
  );
}
