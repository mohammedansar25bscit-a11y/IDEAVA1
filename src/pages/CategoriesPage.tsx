import { useMemo, useState } from 'react';
import { Card } from '@/components/ui';
import { CATEGORY_MAP, PROJECT_CATEGORIES } from '@/constants/categories';
import {
  countIdeasByCategory,
  formatRelativeTime,
  loadCommunityIdeas,
  toggleIdeaUpvote,
} from '@/services';
import type { AuthUser, CommunityIdea, IdeaCategory } from '@/types';

interface CategoriesPageProps {
  user: AuthUser;
  onOpenIdeas: () => void;
}

type ScopeFilter = 'all' | 'featured' | 'active';
type SortOption = 'ideas' | 'name';

export function CategoriesPage({ user, onOpenIdeas }: CategoriesPageProps) {
  const [ideas, setIdeas] = useState<CommunityIdea[]>(() => loadCommunityIdeas());
  const [searchQuery, setSearchQuery] = useState('');
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('ideas');
  const [selectedCategory, setSelectedCategory] = useState<IdeaCategory | null>('product');

  const counts = useMemo(() => countIdeasByCategory(ideas), [ideas]);

  const filteredCategories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = PROJECT_CATEGORIES.filter((cat) => {
      if (scopeFilter === 'featured' && !cat.featured) return false;
      if (scopeFilter === 'active' && counts[cat.id] === 0) return false;
      if (!query) return true;
      return (
        cat.name.toLowerCase().includes(query) ||
        cat.tagline.toLowerCase().includes(query) ||
        cat.description.toLowerCase().includes(query) ||
        cat.highlights.some((item) => item.toLowerCase().includes(query))
      );
    });

    return [...list].sort((a, b) =>
      sortBy === 'name' ? a.name.localeCompare(b.name) : counts[b.id] - counts[a.id]
    );
  }, [searchQuery, scopeFilter, sortBy, counts]);

  const activeDefinition = selectedCategory ? CATEGORY_MAP[selectedCategory] : null;
  const activeIdeas = useMemo(
    () =>
      selectedCategory ? ideas.filter((idea) => idea.category === selectedCategory) : [],
    [ideas, selectedCategory]
  );

  const hasActiveFilters = searchQuery.trim() !== '' || scopeFilter !== 'all';

  function resetFilters() {
    setSearchQuery('');
    setScopeFilter('all');
    setSortBy('ideas');
  }

  function handleUpvote(ideaId: string) {
    setIdeas((prev) => toggleIdeaUpvote(prev, ideaId, user.email));
  }

  return (
    <section className="categories-page">
      <div className="dash-header">
        <div>
          <span className="hero-eyebrow">Discovery · Phase 12</span>
          <h1 className="dash-title">
            Project <span className="text-gradient">Categories</span>
          </h1>
          <p className="dash-subtitle">
            Explore curated innovation tracks, filter by focus area, and browse live ideas inside each category.
          </p>
        </div>

        <span className="app-badge">
          {filteredCategories.length} / {PROJECT_CATEGORIES.length} tracks
        </span>
      </div>

      <div className="categories-toolbar glass-panel">
        <input
          type="search"
          className="field-input ideas-search"
          placeholder="Search categories or topics (e.g. 3D, automation, hackathons)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search categories"
        />

        <div className="filter-pills" role="group" aria-label="Filter categories">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'featured', label: 'Featured' },
              { id: 'active', label: 'With Ideas' },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              className={`filter-pill${scopeFilter === option.id ? ' filter-pill--active' : ''}`}
              onClick={() => setScopeFilter(option.id)}
              aria-pressed={scopeFilter === option.id}
            >
              {option.label}
            </button>
          ))}
        </div>

        <select
          className="field-input ideas-sort"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          aria-label="Sort categories"
        >
          <option value="ideas">Most Ideas</option>
          <option value="name">A – Z</option>
        </select>

        {hasActiveFilters ? (
          <button type="button" className="btn-3d btn-3d--ghost btn-reset-filters" onClick={resetFilters}>
            Reset
          </button>
        ) : null}
      </div>

      {filteredCategories.length === 0 ? (
        <div className="idea-card glass-panel idea-empty">
          No categories match your current filter.{' '}
          <button type="button" className="auth-link" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      ) : (
        <div className="categories-grid">
          {filteredCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            const ideaCount = counts[cat.id];

            return (
              <div
                key={cat.id}
                role="button"
                tabIndex={0}
                className={`category-select-wrap${isSelected ? ' category-select-wrap--active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedCategory(cat.id);
                  }
                }}
                aria-pressed={isSelected}
              >
                <Card
                  title={cat.name}
                  description={cat.description}
                  iconLabel={cat.iconLabel}
                  tag={`${ideaCount} ${ideaCount === 1 ? 'idea' : 'ideas'}`}
                  accent={cat.accent}
                  className="category-card"
                >
                  <p className="category-tagline">{cat.tagline}</p>
                  <div className="idea-tag-row">
                    {cat.highlights.map((item) => (
                      <span key={item} className="idea-tag mono-label">
                        {item}
                      </span>
                    ))}
                  </div>
                </Card>
              </div>
            );
          })}
        </div>
      )}

      {activeDefinition ? (
        <article className="category-spotlight glass-panel">
          <div className="dash-panel-head dash-panel-head--wrap">
            <div>
              <span className="hero-eyebrow">{activeDefinition.featured ? 'Featured Track' : 'Community Track'}</span>
              <h2 className="dash-panel-title">
                {activeDefinition.name} — Live Ideas ({activeIdeas.length})
              </h2>
              <p className="dash-panel-sub">{activeDefinition.tagline}</p>
            </div>

            <button type="button" className="btn-3d btn-3d--primary" onClick={onOpenIdeas}>
              Submit in {activeDefinition.name}
            </button>
          </div>

          {activeIdeas.length === 0 ? (
            <div className="category-spotlight-empty">
              No ideas published in {activeDefinition.name} yet. Be the first to share one!
            </div>
          ) : (
            <div className="spotlight-ideas-grid">
              {activeIdeas.map((idea) => {
                const hasVoted = idea.upvotedBy.includes(user.email);
                return (
                  <div key={idea.id} className="spotlight-idea-item">
                    <div className="idea-card-head">
                      <span className="card-tag">{idea.stage}</span>
                      <button
                        type="button"
                        className={`upvote-btn mono-label${hasVoted ? ' upvote-btn--active' : ''}`}
                        onClick={() => handleUpvote(idea.id)}
                        aria-pressed={hasVoted}
                      >
                        ▲ {idea.upvotes}
                      </button>
                    </div>
                    <h3 className="idea-card-title">{idea.title}</h3>
                    <p className="idea-card-summary">{idea.summary}</p>
                    <span className="idea-author">
                      By <strong>{idea.authorName}</strong> ·{' '}
                      <span className="mono-label">{formatRelativeTime(idea.createdAt)}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      ) : null}
    </section>
  );
}
