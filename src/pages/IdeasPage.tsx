import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  addActivity,
  collectPopularTags,
  deleteCommunityIdea,
  formatRelativeTime,
  loadActivities,
  loadCommunityIdeas,
  parseIdeaTags,
  parseSmartQuery,
  publishCommunityIdea,
  smartFilterIdeas,
  toggleIdeaUpvote,
} from '@/services';
import type {
  AuthUser,
  CommunityIdea,
  IdeaCategory,
  IdeaSortOption,
  IdeaStage,
} from '@/types';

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

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlighted(text: string, tokens: string[]): ReactNode {
  if (tokens.length === 0) return text;
  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    const isMatch = tokens.some((token) => part.toLowerCase() === token.toLowerCase());
    return isMatch ? (
      <mark key={`${part}-${index}`} className="search-mark">
        {part}
      </mark>
    ) : (
      part
    );
  });
}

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
  const [filterStage, setFilterStage] = useState<'all' | IdeaStage>('all');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [authorOnly, setAuthorOnly] = useState(false);
  const [minVotes, setMinVotes] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<IdeaSortOption>('relevance');

  const previewTags = useMemo(() => parseIdeaTags(rawTags), [rawTags]);
  const popularTags = useMemo(() => collectPopularTags(ideas, 8), [ideas]);
  const highlightTokens = useMemo(
    () => parseSmartQuery(searchQuery).plainTokens,
    [searchQuery]
  );

  const results = useMemo(
    () =>
      smartFilterIdeas(
        ideas,
        {
          query: searchQuery,
          category: filterCategory,
          stage: filterStage,
          tag: activeTag,
          authorOnly,
          minVotes,
          sortBy,
        },
        user.email
      ),
    [ideas, searchQuery, filterCategory, filterStage, activeTag, authorOnly, minVotes, sortBy, user.email]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    filterCategory !== 'all' ||
    filterStage !== 'all' ||
    activeTag !== null ||
    authorOnly ||
    minVotes > 0;

  function clearFilters() {
    setSearchQuery('');
    setFilterCategory('all');
    setFilterStage('all');
    setActiveTag(null);
    setAuthorOnly(false);
    setMinVotes(0);
    setSortBy('relevance');
  }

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
          <span className="hero-eyebrow">Smart Discovery · Phase 14</span>
          <h1 className="dash-title">
            Find &amp; Share <span className="text-gradient">Community Ideas</span>
          </h1>
          <p className="dash-subtitle">
            Use smart relevance search, <code className="mono-label">#tag</code> or{' '}
            <code className="mono-label">author:name</code> queries, and multi-facet filters.
          </p>
        </div>

        <span className="app-badge">
          {results.length} / {ideas.length} matching
        </span>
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
          <div className="smart-filter-panel glass-panel">
            <div className="smart-search-row">
              <div className="smart-search-wrap">
                <input
                  type="search"
                  className="field-input ideas-search"
                  placeholder="Smart search... try #canvas or author:maya"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Smart search community ideas"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search query"
                  >
                    ×
                  </button>
                ) : null}
              </div>

              <select
                className="field-input ideas-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as IdeaSortOption)}
                aria-label="Sort ideas"
              >
                <option value="relevance">Smart Match</option>
                <option value="newest">Newest</option>
                <option value="votes">Most Upvoted</option>
              </select>
            </div>

            <div className="facet-row">
              <select
                className="field-input facet-select"
                value={filterStage}
                onChange={(e) => setFilterStage(e.target.value as 'all' | IdeaStage)}
                aria-label="Filter by stage"
              >
                <option value="all">All Stages</option>
                {IDEA_STAGES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>

              <select
                className="field-input facet-select"
                value={minVotes}
                onChange={(e) => setMinVotes(Number(e.target.value))}
                aria-label="Minimum upvotes"
              >
                <option value={0}>Any Votes</option>
                <option value={5}>5+ Votes</option>
                <option value={10}>10+ Votes</option>
                <option value={15}>15+ Votes</option>
              </select>

              <button
                type="button"
                className={`filter-pill${authorOnly ? ' filter-pill--active' : ''}`}
                onClick={() => setAuthorOnly((prev) => !prev)}
                aria-pressed={authorOnly}
              >
                My Ideas
              </button>

              {hasActiveFilters ? (
                <button type="button" className="auth-link facet-clear-link" onClick={clearFilters}>
                  Clear All
                </button>
              ) : null}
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

            {popularTags.length > 0 ? (
              <div className="popular-tags-row" role="group" aria-label="Popular tags">
                <span className="popular-tags-label mono-label">Tags:</span>
                {popularTags.map(({ tag, count }) => (
                  <button
                    key={tag}
                    type="button"
                    className={`idea-tag idea-tag-btn mono-label${
                      activeTag === tag ? ' idea-tag-btn--active' : ''
                    }`}
                    onClick={() => setActiveTag((prev) => (prev === tag ? null : tag))}
                    aria-pressed={activeTag === tag}
                  >
                    #{tag} ({count})
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="ideas-list">
            {results.length === 0 ? (
              <div className="idea-card glass-panel idea-empty">
                No matching ideas found.{' '}
                {hasActiveFilters ? (
                  <button type="button" className="auth-link" onClick={clearFilters}>
                    Clear filters
                  </button>
                ) : (
                  'Publish the first one!'
                )}
              </div>
            ) : (
              results.map(({ idea, matchedFields }) => {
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
                        {matchedFields.length > 0 ? (
                          <span className="match-pill mono-label">
                            Match: {matchedFields.join(', ')}
                          </span>
                        ) : null}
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

                    <h3 className="idea-card-title">
                      {renderHighlighted(idea.title, highlightTokens)}
                    </h3>
                    <p className="idea-card-summary">
                      {renderHighlighted(idea.summary, highlightTokens)}
                    </p>

                    {idea.tags.length > 0 ? (
                      <div className="idea-tag-row">
                        {idea.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            className={`idea-tag idea-tag-btn mono-label${
                              activeTag === tag ? ' idea-tag-btn--active' : ''
                            }`}
                            onClick={() => setActiveTag((prev) => (prev === tag ? null : tag))}
                          >
                            #{tag}
                          </button>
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
