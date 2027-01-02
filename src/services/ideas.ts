import { readStorage, writeStorage } from './storage';
import type { AuthUser, CommunityIdea, CreateIdeaInput, IdeaCategory } from '@/types';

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
