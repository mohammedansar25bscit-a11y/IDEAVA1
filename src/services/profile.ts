import { readStorage, writeStorage } from './storage';
import type { AuthUser, UserProfile } from '@/types';

const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB

function profileKey(email: string): string {
  return `profile:${email.trim().toLowerCase()}`;
}

export function loadUserProfile(user: AuthUser): UserProfile {
  const fallback: UserProfile = {
    name: user.name,
    email: user.email,
    roleTitle: user.role === 'admin' ? 'Workspace Admin' : 'Product Member',
    bio: 'Building ideas inside IDEAVA.',
    location: 'Coimbatore, India',
    website: '',
    avatarDataUrl: user.avatarDataUrl,
    updatedAt: Date.now(),
  };

  const saved = readStorage<Partial<UserProfile> | null>(profileKey(user.email), null);
  if (!saved) return fallback;

  return {
    ...fallback,
    ...saved,
    email: user.email,
  };
}

export function saveUserProfile(profile: UserProfile): UserProfile {
  const normalized: UserProfile = {
    ...profile,
    name: profile.name.trim(),
    roleTitle: profile.roleTitle.trim(),
    bio: profile.bio.trim(),
    location: profile.location.trim(),
    website: profile.website.trim(),
    updatedAt: Date.now(),
  };

  writeStorage(profileKey(normalized.email), normalized);
  return normalized;
}

export function validateAvatarFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Please choose a PNG, JPG, WebP, or GIF image.';
  }
  if (file.size > MAX_AVATAR_BYTES) {
    return 'Image must be 2 MB or smaller.';
  }
  return null;
}

export function readAvatarAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read image data.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected image.'));
    reader.readAsDataURL(file);
  });
}
