import { readStorage, writeStorage } from './storage';
import type {
  AuthUser,
  CommunityIdea,
  CreateIdeaInput,
  IdeaCategory,
  IdeaFilterState,
  ScoredIdea,
} from '@/types';

const IDEAS_STORAGE_KEY = 'community-ideas-v1';

function createSeedIdeas(): CommunityIdea[] {
  const now = Date.now();
  const hour = 60 * 60 * 1000;

  return [
    {
      id: 'idea-101',
      title: 'Spatial Idea Board Canvas',
      summary:
        'An infinite zoomable canvas where contributors group brainstorm cards into 3D perspective clusters and vote in real time.',
      category: 'design',
      stage: 'Prototype',
      tags: ['canvas', '3d-ui', 'collaboration'],
      authorName: 'Maya Chen',
      authorEmail: 'maya@ideava.app',
      upvotes: 14,
      upvotedBy: ['maya@ideava.app'],
      createdAt: now - 3 * hour,
    },
    {
      id: 'idea-102',
      title: 'Automated Pitch Summary Helper',
      summary:
        'Turn rough bullet notes into concise one-paragraph project pitches with suggested tags and milestone checklists.',
      category: 'ai',
      stage: 'Concept',
      tags: ['productivity', 'summaries', 'workflow'],
      authorName: 'Liam Park',
      authorEmail: 'liam@ideava.app',
      upvotes: 9,
      upvotedBy: ['liam@ideava.app'],
      createdAt: now - 11 * hour,
    },
    {
      id: 'idea-103',
      title: 'Open Campus Hackathon Hub',
      summary:
        'Match student developers, designers, and mentors by skill tags to launch weekend builds with shared progress tracking.',
      category: 'social',
      stage: 'In Review',
      tags: ['community', 'teams', 'events'],
      authorName: 'Ansar',
      authorEmail: 'demo@ideava.app',
      upvotes: 19,
      upvotedBy: ['demo@ideava.app'],
      createdAt: now - 28 * hour,
    },
  ];
}

export function loadCommunityIdeas(): CommunityIdea[] {
  const saved = readStorage<CommunityIdea[]>(IDEAS_STORAGE_KEY, []);
  if (saved.length > 0) return saved;
  return createSeedIdeas();
}

export function parseIdeaTags(raw: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of raw.split(',')) {
    const cleaned = part.trim().toLowerCase().replace(/^#+/, '').replace(/\s+/g, '-');
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    tags.push(cleaned);
    if (tags.length >= 5) break;
  }

  return tags;
}

export function publishCommunityIdea(
  current: CommunityIdea[],
  input: CreateIdeaInput,
  author: AuthUser
): CommunityIdea[] {
  const idea: CommunityIdea = {
    id: `idea-${Date.now()}`,
    title: input.title.trim(),
    summary: input.summary.trim(),
    category: input.category,
    stage: input.stage,
    tags: input.tags,
    authorName: author.name,
    authorEmail: author.email,
    upvotes: 1,
    upvotedBy: [author.email],
    createdAt: Date.now(),
  };

  const updated = [idea, ...current];
  writeStorage(IDEAS_STORAGE_KEY, updated);
  return updated;
}

export function toggleIdeaUpvote(
  current: CommunityIdea[],
  ideaId: string,
  voterEmail: string
): CommunityIdea[] {
  const updated = current.map((idea) => {
    if (idea.id !== ideaId) return idea;
    const alreadyVoted = idea.upvotedBy.includes(voterEmail);
    const upvotedBy = alreadyVoted
      ? idea.upvotedBy.filter((email) => email !== voterEmail)
      : [...idea.upvotedBy, voterEmail];

    return {
      ...idea,
      upvotedBy,
      upvotes: Math.max(0, alreadyVoted ? idea.upvotes - 1 : idea.upvotes + 1),
    };
  });

  writeStorage(IDEAS_STORAGE_KEY, updated);
  return updated;
}

export function deleteCommunityIdea(
  current: CommunityIdea[],
  ideaId: string
): CommunityIdea[] {
  const updated = current.filter((idea) => idea.id !== ideaId);
  writeStorage(IDEAS_STORAGE_KEY, updated);
  return updated;
}

export function countIdeasByCategory(ideas: CommunityIdea[]): Record<IdeaCategory, number> {
  const counts: Record<IdeaCategory, number> = {
    product: 0,
    ai: 0,
    design: 0,
    engineering: 0,
    social: 0,
  };

  for (const idea of ideas) {
    counts[idea.category] += 1;
  }

  return counts;
}

export function collectPopularTags(
  ideas: CommunityIdea[],
  limit = 8
): Array<{ tag: string; count: number }> {
  const tally = new Map<string, number>();

  for (const idea of ideas) {
    for (const tag of idea.tags) {
      tally.set(tag, (tally.get(tag) ?? 0) + 1);
    }
  }

  return [...tally.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, limit);
}

interface ParsedSearchQuery {
  plainTokens: string[];
  tagTokens: string[];
  authorTokens: string[];
  phrase: string;
}

export function parseSmartQuery(raw: string): ParsedSearchQuery {
  const cleaned = raw.trim().toLowerCase();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const plainTokens: string[] = [];
  const tagTokens: string[] = [];
  const authorTokens: string[] = [];

  for (const part of parts) {
    if (part.startsWith('#') && part.length > 1) {
      tagTokens.push(part.slice(1));
    } else if (part.startsWith('author:') && part.length > 7) {
      authorTokens.push(part.slice(7));
    } else {
      plainTokens.push(part);
    }
  }

  return {
    plainTokens,
    tagTokens,
    authorTokens,
    phrase: plainTokens.join(' '),
  };
}

export function smartFilterIdeas(
  ideas: CommunityIdea[],
  filter: IdeaFilterState,
  currentUserEmail: string
): ScoredIdea[] {
  const parsed = parseSmartQuery(filter.query);
  const hasQuery =
    parsed.plainTokens.length > 0 ||
    parsed.tagTokens.length > 0 ||
    parsed.authorTokens.length > 0;

  const scored: ScoredIdea[] = [];

  for (const idea of ideas) {
    if (filter.category !== 'all' && idea.category !== filter.category) continue;
    if (filter.stage !== 'all' && idea.stage !== filter.stage) continue;
    if (filter.tag && !idea.tags.includes(filter.tag)) continue;
    if (filter.authorOnly && idea.authorEmail !== currentUserEmail) continue;
    if (idea.upvotes < filter.minVotes) continue;

    if (!hasQuery) {
      scored.push({ idea, score: idea.upvotes, matchedFields: [] });
      continue;
    }

    const titleLower = idea.title.toLowerCase();
    const summaryLower = idea.summary.toLowerCase();
    const authorLower = idea.authorName.toLowerCase();
    const categoryLower = idea.category.toLowerCase();
    const matched = new Set<ScoredIdea['matchedFields'][number]>();
    let score = 0;

    let tagOk = true;
    for (const tagToken of parsed.tagTokens) {
      if (idea.tags.some((tag) => tag.includes(tagToken))) {
        score += 9;
        matched.add('tag');
      } else {
        tagOk = false;
      }
    }
    if (!tagOk) continue;

    let authorOk = true;
    for (const authorToken of parsed.authorTokens) {
      if (authorLower.includes(authorToken) || idea.authorEmail.toLowerCase().includes(authorToken)) {
        score += 8;
        matched.add('author');
      } else {
        authorOk = false;
      }
    }
    if (!authorOk) continue;

    if (parsed.phrase && titleLower.includes(parsed.phrase)) {
      score += 14;
      matched.add('title');
    }

    let allPlainMatched = true;
    for (const token of parsed.plainTokens) {
      let tokenHit = false;
      if (titleLower.includes(token)) {
        score += 6;
        matched.add('title');
        tokenHit = true;
      }
      if (idea.tags.some((tag) => tag.includes(token))) {
        score += 5;
        matched.add('tag');
        tokenHit = true;
      }
      if (categoryLower.includes(token)) {
        score += 4;
        matched.add('category');
        tokenHit = true;
      }
      if (authorLower.includes(token)) {
        score += 3;
        matched.add('author');
        tokenHit = true;
      }
      if (summaryLower.includes(token)) {
        score += 2;
        matched.add('summary');
        tokenHit = true;
      }
      if (!tokenHit) {
        allPlainMatched = false;
        break;
      }
    }

    if (!allPlainMatched || score === 0) continue;

    scored.push({
      idea,
      score: score + Math.min(4, idea.upvotes * 0.15),
      matchedFields: [...matched],
    });
  }

  return scored.sort((a, b) => {
    if (filter.sortBy === 'votes') return b.idea.upvotes - a.idea.upvotes;
    if (filter.sortBy === 'newest') return b.idea.createdAt - a.idea.createdAt;
    if (hasQuery && b.score !== a.score) return b.score - a.score;
    return b.idea.upvotes - a.idea.upvotes || b.idea.createdAt - a.idea.createdAt;
  });
}
