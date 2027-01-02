import { useMemo, useState } from 'react';
import { CATEGORY_MAP } from '@/constants/categories';
import { DETAILED_PROJECTS } from '@/constants/projects';
import { readStorage, writeStorage } from '@/services';
import type { ProjectDetail, ProjectStatus } from '@/types';

const MILESTONE_STORAGE_KEY = 'project-milestones-v1';

const STATUS_BADGE_CLASS: Record<ProjectStatus, string> = {
  Completed: 'progress-status--completed',
  Active: 'progress-status--on-track',
  Planning: 'progress-status--at-risk',
};

const PROGRESS_CLASS: Record<ProjectDetail['accent'], string> = {
  indigo: 'progress-fill--indigo',
  cyan: 'progress-fill--cyan',
  rose: 'progress-fill--rose',
  amber: 'progress-fill--amber',
  emerald: 'progress-fill--emerald',
};

function computeProgress(project: ProjectDetail, overrides: Record<string, boolean>): number {
  if (project.milestones.length === 0) return 0;
  const doneCount = project.milestones.filter(
    (milestone) => overrides[milestone.id] ?? milestone.done
  ).length;
  return Math.round((doneCount / project.milestones.length) * 100);
}

export function ProjectsPage() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [milestoneOverrides, setMilestoneOverrides] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>(MILESTONE_STORAGE_KEY, {})
  );

  const selectedIndex = useMemo(
    () => (selectedId ? DETAILED_PROJECTS.findIndex((p) => p.id === selectedId) : -1),
    [selectedId]
  );
  const selectedProject = selectedIndex >= 0 ? DETAILED_PROJECTS[selectedIndex] : null;

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return DETAILED_PROJECTS.filter((project) => {
      if (statusFilter !== 'all' && project.status !== statusFilter) return false;
      if (!query) return true;
      return (
        project.title.toLowerCase().includes(query) ||
        project.subtitle.toLowerCase().includes(query) ||
        project.lead.toLowerCase().includes(query) ||
        project.techStack.some((tech) => tech.toLowerCase().includes(query))
      );
    });
  }, [statusFilter, searchQuery]);

  function openProject(projectId: string) {
    setSelectedId(projectId);
    setActiveImageIndex(0);
  }

  function toggleMilestone(milestoneId: string, currentDone: boolean) {
    setMilestoneOverrides((prev) => {
      const next = { ...prev, [milestoneId]: !currentDone };
      writeStorage(MILESTONE_STORAGE_KEY, next);
      return next;
    });
  }

  if (selectedProject) {
    const activeImage = selectedProject.gallery[activeImageIndex] ?? selectedProject.gallery[0];
    const progressPct = computeProgress(selectedProject, milestoneOverrides);
    const categoryMeta = CATEGORY_MAP[selectedProject.category];
    const prevProject =
      DETAILED_PROJECTS[(selectedIndex - 1 + DETAILED_PROJECTS.length) % DETAILED_PROJECTS.length];
    const nextProject = DETAILED_PROJECTS[(selectedIndex + 1) % DETAILED_PROJECTS.length];

    return (
      <section className="project-detail-page">
        <div className="project-detail-topbar">
          <button
            type="button"
            className="btn-3d btn-3d--ghost btn-back"
            onClick={() => setSelectedId(null)}
          >
            ← Back to Projects
          </button>

          <div className="idea-badges">
            <span className="card-tag">{categoryMeta.name}</span>
            <span className={`progress-status ${STATUS_BADGE_CLASS[selectedProject.status]}`}>
              {selectedProject.status}
            </span>
            <span className="app-badge">{selectedProject.version}</span>
          </div>
        </div>

        <header className="project-detail-hero">
          <h1 className="dash-title">
            <span className="text-gradient">{selectedProject.title}</span>
          </h1>
          <p className="dash-subtitle">{selectedProject.subtitle}</p>
        </header>

        <div className="project-gallery-card glass-panel">
          <div className="project-hero-media">
            <img src={activeImage.src} alt={activeImage.caption} className="project-hero-img" />
          </div>
          <div className="project-gallery-bar">
            <p className="project-gallery-caption">{activeImage.caption}</p>
            <div className="project-thumbs" role="group" aria-label="Project gallery">
              {selectedProject.gallery.map((image, index) => (
                <button
                  key={image.id}
                  type="button"
                  className={`project-thumb-btn${index === activeImageIndex ? ' project-thumb-btn--active' : ''}`}
                  onClick={() => setActiveImageIndex(index)}
                  aria-label={`View image ${index + 1}: ${image.caption}`}
                >
                  <img src={image.src} alt="" className="project-thumb-img" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="project-detail-grid">
          <div className="project-detail-main">
            <article className="dash-panel glass-panel">
              <h2 className="dash-panel-title">Project Overview</h2>
              <div className="project-prose">
                {selectedProject.description.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <h3 className="project-subheading">Key Objectives</h3>
              <ul className="project-objectives">
                {selectedProject.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </article>

            <article className="dash-panel glass-panel">
              <div className="dash-panel-head">
                <div>
                  <h2 className="dash-panel-title">Milestones</h2>
                  <p className="dash-panel-sub">Click any milestone to update completion status.</p>
                </div>
                <span className="progress-pct mono-label">{progressPct}%</span>
              </div>

              <div className="progress-track project-progress-spacer">
                <div
                  className={`progress-fill ${PROGRESS_CLASS[selectedProject.accent]}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <ul className="milestone-list">
                {selectedProject.milestones.map((milestone) => {
                  const isDone = milestoneOverrides[milestone.id] ?? milestone.done;
                  return (
                    <li key={milestone.id}>
                      <label className={`milestone-item${isDone ? ' milestone-item--done' : ''}`}>
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => toggleMilestone(milestone.id, isDone)}
                        />
                        <span className="milestone-title">{milestone.title}</span>
                        <span className="milestone-due mono-label">{milestone.due}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </article>
          </div>

          <aside className="project-meta-card glass-panel">
            <h2 className="dash-panel-title">Project Details</h2>

            <div className="project-metrics-row">
              {selectedProject.metrics.map((metric) => (
                <div key={metric.label} className="project-metric-box">
                  <span className="project-metric-val mono-label">{metric.value}</span>
                  <span className="project-metric-lbl">{metric.label}</span>
                </div>
              ))}
            </div>

            <dl className="project-info-list">
              <div>
                <dt>Project Lead</dt>
                <dd>{selectedProject.lead}</dd>
              </div>
              <div>
                <dt>Timeline</dt>
                <dd className="mono-label">{selectedProject.timeline}</dd>
              </div>
              <div>
                <dt>Team</dt>
                <dd>{selectedProject.team.join(', ')}</dd>
              </div>
              <div>
                <dt>Source Location</dt>
                <dd className="mono-label">{selectedProject.repositoryLabel}</dd>
              </div>
            </dl>

            <div>
              <span className="field-label">Tech Stack</span>
              <div className="idea-tag-row project-stack-row">
                {selectedProject.techStack.map((tech) => (
                  <span key={tech} className="idea-tag mono-label">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <nav className="project-pager" aria-label="Adjacent projects">
          <button
            type="button"
            className="btn-3d btn-3d--ghost"
            onClick={() => openProject(prevProject.id)}
          >
            ← {prevProject.title}
          </button>
          <button
            type="button"
            className="btn-3d btn-3d--primary"
            onClick={() => openProject(nextProject.id)}
          >
            {nextProject.title} →
          </button>
        </nav>
      </section>
    );
  }

  return (
    <section className="projects-page">
      <div className="dash-header">
        <div>
          <span className="hero-eyebrow">Showcase · Phase 13</span>
          <h1 className="dash-title">
            Project <span className="text-gradient">Directory</span>
          </h1>
          <p className="dash-subtitle">
            Open any project to explore full descriptions, preview galleries, milestones, and technical specs.
          </p>
        </div>

        <span className="app-badge">
          {filteredProjects.length} / {DETAILED_PROJECTS.length} projects
        </span>
      </div>

      <div className="categories-toolbar glass-panel">
        <input
          type="search"
          className="field-input ideas-search"
          placeholder="Search projects, leads, or tech stack..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search projects"
        />

        <div className="filter-pills" role="group" aria-label="Filter projects by status">
          {(['all', 'Active', 'Completed', 'Planning'] as const).map((status) => (
            <button
              key={status}
              type="button"
              className={`filter-pill${statusFilter === status ? ' filter-pill--active' : ''}`}
              onClick={() => setStatusFilter(status)}
              aria-pressed={statusFilter === status}
            >
              {status === 'all' ? 'All' : status}
            </button>
          ))}
        </div>
      </div>

      <div className="projects-grid">
        {filteredProjects.length === 0 ? (
          <div className="idea-card glass-panel idea-empty">
            No projects match your search or status filter.
          </div>
        ) : (
          filteredProjects.map((project) => {
            const progressPct = computeProgress(project, milestoneOverrides);
            const cover = project.gallery[0];

            return (
              <article key={project.id} className="project-dir-card glass-panel">
                <button
                  type="button"
                  className="project-cover-btn"
                  onClick={() => openProject(project.id)}
                  aria-label={`Open ${project.title} details`}
                >
                  <img src={cover.src} alt={cover.caption} className="project-cover-img" />
                </button>

                <div className="project-dir-body">
                  <div className="idea-card-head">
                    <span className="card-tag">{CATEGORY_MAP[project.category].name}</span>
                    <span className={`progress-status ${STATUS_BADGE_CLASS[project.status]}`}>
                      {project.status}
                    </span>
                  </div>

                  <h2 className="idea-card-title">{project.title}</h2>
                  <p className="idea-card-summary">{project.subtitle}</p>

                  <div className="progress-item">
                    <div className="progress-meta">
                      <span className="progress-owner">Lead: {project.lead}</span>
                      <span className="progress-pct mono-label">{progressPct}%</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className={`progress-fill ${PROGRESS_CLASS[project.accent]}`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="project-dir-footer">
                    <span className="mono-label project-dir-ver">{project.version}</span>
                    <button
                      type="button"
                      className="auth-link"
                      onClick={() => openProject(project.id)}
                    >
                      View Details →
                    </button>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
