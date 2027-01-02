import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  formatRelativeTime,
  loadUserProfile,
  readAvatarAsDataUrl,
  saveUserProfile,
  validateAvatarFile,
} from '@/services';
import type { AuthUser, UserProfile } from '@/types';

interface ProfilePageProps {
  user: AuthUser;
  onProfileSync: (patch: Partial<Pick<AuthUser, 'name' | 'avatarDataUrl'>>) => void;
}

const MAX_BIO_LENGTH = 220;

export function ProfilePage({ user, onProfileSync }: ProfilePageProps) {
  const [savedProfile, setSavedProfile] = useState<UserProfile>(() => loadUserProfile(user));
  const [draft, setDraft] = useState<UserProfile>(() => loadUserProfile(user));
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; website?: string }>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isDirty =
    draft.name !== savedProfile.name ||
    draft.roleTitle !== savedProfile.roleTitle ||
    draft.bio !== savedProfile.bio ||
    draft.location !== savedProfile.location ||
    draft.website !== savedProfile.website ||
    draft.avatarDataUrl !== savedProfile.avatarDataUrl;

  const avatarInitial = (draft.name.trim() || user.name).charAt(0).toUpperCase();

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setAvatarError(null);
    setStatusMessage(null);

    const validationError = validateAvatarFile(file);
    if (validationError) {
      setAvatarError(validationError);
      return;
    }

    try {
      const dataUrl = await readAvatarAsDataUrl(file);
      setDraft((prev) => ({ ...prev, avatarDataUrl: dataUrl }));
    } catch {
      setAvatarError('Unable to load image. Please try another file.');
    }
  }

  function handleRemoveAvatar() {
    setAvatarError(null);
    setStatusMessage(null);
    setDraft((prev) => ({ ...prev, avatarDataUrl: undefined }));
  }

  function handleRevert() {
    setDraft(savedProfile);
    setAvatarError(null);
    setFieldErrors({});
    setStatusMessage(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatusMessage(null);

    const errors: { name?: string; website?: string } = {};
    if (draft.name.trim().length < 2) {
      errors.name = 'Full name must be at least 2 characters.';
    }

    const trimmedWebsite = draft.website.trim();
    if (trimmedWebsite && !/^https?:\/\/[^\s]+\.[^\s]+/i.test(trimmedWebsite)) {
      errors.website = 'Enter a valid URL starting with http:// or https://';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    const persisted = saveUserProfile(draft);
    setSavedProfile(persisted);
    setDraft(persisted);
    onProfileSync({ name: persisted.name, avatarDataUrl: persisted.avatarDataUrl });
    setStatusMessage('Profile changes saved.');
  }

  return (
    <section className="profile-page">
      <div className="dash-header">
        <div>
          <span className="hero-eyebrow">Account Settings · Phase 09</span>
          <h1 className="dash-title">
            Your <span className="text-gradient">Profile</span>
          </h1>
          <p className="dash-subtitle">
            Manage your personal details, bio, and profile image across {user.email}.
          </p>
        </div>

        {isDirty ? (
          <span className="unsaved-badge mono-label">Unsaved changes</span>
        ) : (
          <span className="app-badge">Updated {formatRelativeTime(savedProfile.updatedAt)}</span>
        )}
      </div>

      <div className="profile-grid">
        <aside className="profile-card glass-panel">
          <div className="avatar-stage">
            {draft.avatarDataUrl ? (
              <img
                src={draft.avatarDataUrl}
                alt={`${draft.name || user.name}'s profile`}
                className="profile-avatar-img"
              />
            ) : (
              <div className="profile-avatar-fallback" aria-hidden="true">
                {avatarInitial}
              </div>
            )}
          </div>

          <h2 className="profile-card-name">{draft.name.trim() || user.name}</h2>
          <p className="profile-card-role">{draft.roleTitle.trim() || 'Workspace Member'}</p>
          <span className="card-tag">{user.role === 'admin' ? 'Admin' : 'Member'}</span>

          {draft.bio.trim() ? <p className="profile-card-bio">{draft.bio}</p> : null}

          <div className="avatar-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={handleAvatarChange}
            />
            <button
              type="button"
              className="btn-3d btn-3d--primary avatar-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              Upload Photo
            </button>
            {draft.avatarDataUrl ? (
              <button
                type="button"
                className="btn-3d btn-3d--ghost avatar-btn"
                onClick={handleRemoveAvatar}
              >
                Remove
              </button>
            ) : null}
          </div>

          <p className="avatar-hint">PNG, JPG, WebP or GIF · Max 2 MB</p>
          {avatarError ? (
            <div className="auth-alert avatar-alert" role="alert">
              {avatarError}
            </div>
          ) : null}
        </aside>

        <form className="profile-form-card glass-panel" onSubmit={handleSubmit} noValidate>
          <div className="dash-panel-head">
            <div>
              <h2 className="dash-panel-title">Personal Information</h2>
              <p className="dash-panel-sub">Updates sync instantly with your sidebar and header.</p>
            </div>
          </div>

          {statusMessage ? (
            <div className="auth-alert auth-alert--success" role="status">
              {statusMessage}
            </div>
          ) : null}

          <div className="profile-fields-grid">
            <div className="field">
              <label className="field-label" htmlFor="profile-name">
                Full name
              </label>
              <input
                id="profile-name"
                type="text"
                className={`field-input${fieldErrors.name ? ' field-input--error' : ''}`}
                value={draft.name}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, name: e.target.value }));
                  setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  setStatusMessage(null);
                }}
                required
              />
              {fieldErrors.name ? <span className="field-error">{fieldErrors.name}</span> : null}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="profile-role">
                Role / Title
              </label>
              <input
                id="profile-role"
                type="text"
                className="field-input"
                placeholder="Product Designer"
                value={draft.roleTitle}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, roleTitle: e.target.value }));
                  setStatusMessage(null);
                }}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="profile-email">
                Email address (read-only)
              </label>
              <input
                id="profile-email"
                type="email"
                className="field-input mono-label"
                value={draft.email}
                disabled
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="profile-location">
                Location
              </label>
              <input
                id="profile-location"
                type="text"
                className="field-input"
                placeholder="City, Country"
                value={draft.location}
                onChange={(e) => {
                  setDraft((prev) => ({ ...prev, location: e.target.value }));
                  setStatusMessage(null);
                }}
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="profile-website">
              Website or portfolio
            </label>
            <input
              id="profile-website"
              type="url"
              className={`field-input${fieldErrors.website ? ' field-input--error' : ''}`}
              placeholder="https://your-portfolio.com"
              value={draft.website}
              onChange={(e) => {
                setDraft((prev) => ({ ...prev, website: e.target.value }));
                setFieldErrors((prev) => ({ ...prev, website: undefined }));
                setStatusMessage(null);
              }}
            />
            {fieldErrors.website ? <span className="field-error">{fieldErrors.website}</span> : null}
          </div>

          <div className="field">
            <div className="bio-label-row">
              <label className="field-label" htmlFor="profile-bio">
                Bio
              </label>
              <span className="bio-count mono-label">
                {draft.bio.length}/{MAX_BIO_LENGTH}
              </span>
            </div>
            <textarea
              id="profile-bio"
              rows={4}
              maxLength={MAX_BIO_LENGTH}
              className="field-input profile-textarea"
              placeholder="Share a short intro about what you're building..."
              value={draft.bio}
              onChange={(e) => {
                setDraft((prev) => ({ ...prev, bio: e.target.value }));
                setStatusMessage(null);
              }}
            />
          </div>

          <div className="profile-form-actions">
            <button
              type="button"
              className="btn-3d btn-3d--ghost"
              onClick={handleRevert}
              disabled={!isDirty}
            >
              Revert
            </button>
            <button
              type="submit"
              className="btn-3d btn-3d--primary"
              disabled={!isDirty}
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
