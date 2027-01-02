import { useMemo, useState, type FormEvent } from 'react';
import {
  addActivity,
  deleteCommunityIdea,
  formatRelativeTime,
  loadActivities,
  loadCommunityIdeas,
  parseIdeaTags,
  publishCommunityIdea,
  toggleIdeaUpvote,
} from '@/services';
import type { AuthUser, CommunityIdea, IdeaCategory, IdeaStage } from '@/types';

interface IdeasPageProps {
  user: AuthUser;
}

const MAX_SUMMARY_LENGTH = 360;

const IDEA_CATEGORIES: Array<{ id: IdeaCategory; label: string }> = [
  { id: 'product', label: 'Product' },
  { id: 'ai', label: 'AI & Data' },
  { id: 'design', label: 'Design' },
  { id: 'engineering', label: 'Engineering' },
  { id: 'social', label: 'Community' },
];

const IDEA_STAGES: IdeaStage[] = ['Concept', 'Prototype', 'In Review'];

const CATEGORY_CLASS: Record<IdeaCategory, string> = {
  product: 'act-badge--indigo',
  ai: 'act-badge--cyan',
  design: 'act-badge--rose',
  engineering: 'act-badge--amber',
  social: 'act-badge--emerald',
};

export function IdeasPage({ user }: IdeasPageProps) {
  const [ideas, setIdeas] = useState<CommunityIdea[]>(() => loadCommunityIdeas());
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState<IdeaCategory>('product');
  const [stage, setStage] = useState<IdeaStage>('Concept');
  const [rawTags, setRawTags] = useState('');
  const [formErrors, setFormErrors] = useState<{ title?: string; summary?: string }>({});
  const [publishedBanner, setPublishedBanner] = useState<string | null>(null);

  const [filterCategory, setFilterCategory] = useState<'all' | IdeaCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'votes'>('newest');

  const previewTags = useMemo(() => parseIdeaTags(rawTags), [rawTags]);

  const visibleIdeas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = ideas.filter((idea) => {
      if (filterCategory !== 'all' && idea.category !== filterCategory) return false;
      if (!query) return true;
      return (
        idea.title.toLowerCase().includes(query) ||
        idea.summary.toLowerCase().includes(query) ||
        idea.authorName.toLowerCase().includes(query) ||
        idea.tags.some((tag) => tag.includes(query))
      );
    });

    return [...filtered].sort((a, b) =>
      sortBy === 'votes' ? b.upvotes - a.upvotes : b.createdAt - a.createdAt
    );
  }, [ideas, filterCategory, searchQuery, sortBy]);

  function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPublishedBanner(null);

    const errors: { title?: string; summary?: string } = {};
    if (title.trim().length < 4) {
      errors.title = 'Give your idea a title (at least 4 characters).';
    }
    if (summary.trim().length < 16) {
      errors.summary = 'Describe your idea in at least 16 characters.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    const updated = publishCommunityIdea(
      ideas,
      {
        title,
        summary,
        category,
        stage,
        tags: previewTags,
      },
      user
    );
    setIdeas(updated);
    addActivity(loadActivities(), `Published idea: ${title.trim()}`, 'idea', user.name);

    setPublishedBanner(`"${title.trim()}" is now live in the community feed.`);
    setTitle('');
    setSummary('');
    setRawTags('');
    setStage('Concept');
  }

  function handleUpvote(ideaId: string) {
    setIdeas((prev) => toggleIdeaUpvote(prev, ideaId, user.email));
  }

  function handleDelete(ideaId: string) {
    setIdeas((prev) => deleteCommunityIdea(prev, ideaId));
  }

  return (
    <section className="ideas-page">
      <div className="dash-header">
        <div>
          <span className="hero-eyebrow">Community Lab · Phase 11</span>
          <h1 className="dash-title">
            Publish Your <span className="text-gradient">Next Big Idea</span>
          </h1>
          <p className="dash-subtitle">
            Share project concepts with the community, tag skills, and upvote favorites.
          </p>
        </div>

        <span className="app-badge">{ideas.length} ideas published</span>
      </div>

      <div className="ideas-layout">
        <form className="idea-form-card glass-panel" onSubmit={handlePublish} noValidate>
          <div className="dash-panel-head">
            <div>
              <h2 className="dash-panel-title">Submit an Idea</h2>
              <p className="dash-panel-sub">Published ideas appear instantly in the feed.</p>
            </div>
          </div>

          {publishedBanner ? (
            <div className="auth-alert auth-alert--success" role="status">
              {publishedBanner}
            </div>
          ) : null}

          <div className="field">
            <label className="field-label" htmlFor="idea-title">
              Project title
            </label>
            <input
              id="idea-title"
              type="text"
              maxLength={80}
              className={`field-input${formErrors.title ? ' field-input--error' : ''}`}
              placeholder="e.g., Campus Study Buddy Matcher"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setFormErrors((prev) => ({ ...prev, title: undefined }));
              }}
              required
            />
            {formErrors.title ? <span className="field-error">{formErrors.title}</span> : null}
          </div>

          <div className="profile-fields-grid">
            <div className="field">
              <label className="field-label" htmlFor="idea-category">
                Category
              </label>
              <select
                id="idea-category"
                className="field-input"
                value={category}
                onChange={(e) => setCategory(e.target.value as IdeaCategory)}
              >
                {IDEA_CATEGORIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="idea-stage">
                Current stage
              </label>
              <select
                id="idea-stage"
                className="field-input"
                value={stage}
                onChange={(e) => setStage(e.target.value as IdeaStage)}
              >
                {IDEA_STAGES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <div className="bio-label-row">
              <label className="field-label" htmlFor="idea-summary">
                Summary / Pitch
              </label>
              <span className="bio-count mono-label">
                {summary.length}/{MAX_SUMMARY_LENGTH}
              </span>
            </div>
            <textarea
              id="idea-summary"
              rows={4}
              maxLength={MAX_SUMMARY_LENGTH}
              className={`field-input profile-textarea${formErrors.summary ? ' field-input--error' : ''}`}
              placeholder="Explain the problem, your solution, and who benefits..."
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                setFormErrors((prev) => ({ ...prev, summary: undefined }));
              }}
              required
            />
            {formErrors.summary ? <span className="field-error">{formErrors.summary}</span> : null}
          </div>

          <div className="field">
            <label className="field-label" htmlFor="idea-tags">
              Tags (comma-separated, up to 5)
            </label>
            <input
              id="idea-tags"
              type="text"
              className="field-input"
              placeholder="ai, productivity, mobile"
              value={rawTags}
              onChange={(e) => setRawTags(e.target.value)}
            />
            {previewTags.length > 0 ? (
              <div className="idea-tag-row">
                {previewTags.map((tag) => (
                  <span key={tag} className="idea-tag mono-label">
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <button type="submit" className="btn-3d btn-3d--primary auth-submit">
            Publish Idea
          </button>
        </form>

        <div className="ideas-feed-col">
          <div className="ideas-toolbar glass-panel">
            <input
              type="search"
              className="field-input ideas-search"
              placeholder="Search ideas, tags, or authors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search community ideas"
            />
            <select
              className="field-input ideas-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'votes')}
              aria-label="Sort ideas"
            >
              <option value="newest">Newest</option>
              <option value="votes">Most Upvoted</option>
            </select>
          </div>

          <div className="filter-pills" role="group" aria-label="Filter ideas by category">
            <button
              type="button"
              className={`filter-pill${filterCategory === 'all' ? ' filter-pill--active' : ''}`}
              onClick={() => setFilterCategory('all')}
            >
              All
            </button>
            {IDEA_CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`filter-pill${filterCategory === item.id ? ' filter-pill--active' : ''}`}
                onClick={() => setFilterCategory(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="ideas-list">
            {visibleIdeas.length === 0 ? (
              <div className="idea-card glass-panel idea-empty">
                No matching ideas yet. Try clearing your filter or publish the first one!
              </div>
            ) : (
              visibleIdeas.map((idea) => {
                const hasVoted = idea.upvotedBy.includes(user.email);
                const isOwner = idea.authorEmail === user.email;

                return (
                  <article key={idea.id} className="idea-card glass-panel">
                    <div className="idea-card-head">
                      <div className="idea-badges">
                        <span className={`act-badge mono-label ${CATEGORY_CLASS[idea.category]}`}>
                          {idea.category}
                        </span>
                        <span className="card-tag">{idea.stage}</span>
                      </div>

                      <button
                        type="button"
                        className={`upvote-btn mono-label${hasVoted ? ' upvote-btn--active' : ''}`}
                        onClick={() => handleUpvote(idea.id)}
                        aria-pressed={hasVoted}
                        aria-label={`${hasVoted ? 'Remove upvote from' : 'Upvote'} ${idea.title}`}
                      >
                        ▲ {idea.upvotes}
                      </button>
                    </div>

                    <h3 className="idea-card-title">{idea.title}</h3>
                    <p className="idea-card-summary">{idea.summary}</p>

                    {idea.tags.length > 0 ? (
                      <div className="idea-tag-row">
                        {idea.tags.map((tag) => (
                          <span key={tag} className="idea-tag mono-label">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    <div className="idea-card-footer">
                      <span className="idea-author">
                        By <strong>{idea.authorName}</strong> ·{' '}
                        <span className="mono-label">{formatRelativeTime(idea.createdAt)}</span>
                      </span>
                      {isOwner ? (
                        <button
                          type="button"
                          className="idea-delete-btn"
                          onClick={() => handleDelete(idea.id)}
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
