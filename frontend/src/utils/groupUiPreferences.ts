/**
 * groupUiPreferences.ts
 * Manages per-user UI preferences for groups:
 *   - hidden groups (user-level hide, not deleting)
 *   - pinned groups
 *   - stored member emails per group
 */

// ─── Storage keys ────────────────────────────────────────────────────────────

const hiddenKey  = (user: string) => `groupHidden:${user}`;
const pinnedKey  = (user: string) => `groupPinned:${user}`;
const emailsKey  = (groupId: number) => `groupMemberEmails:${groupId}`;

// ─── Hidden ──────────────────────────────────────────────────────────────────

export const getHiddenGroups = (user: string): number[] => {
  try {
    return JSON.parse(localStorage.getItem(hiddenKey(user)) || "[]");
  } catch {
    return [];
  }
};

export const isGroupHidden = (user: string, groupId: number): boolean =>
  getHiddenGroups(user).includes(groupId);

export const hideGroupForUser = (user: string, groupId: number): void => {
  const current = getHiddenGroups(user);
  if (!current.includes(groupId)) {
    localStorage.setItem(hiddenKey(user), JSON.stringify([...current, groupId]));
  }
};

export const unhideGroupForUser = (user: string, groupId: number): void => {
  const updated = getHiddenGroups(user).filter(id => id !== groupId);
  localStorage.setItem(hiddenKey(user), JSON.stringify(updated));
};

// ─── Pinned ──────────────────────────────────────────────────────────────────

export const getPinnedGroups = (user: string): number[] => {
  try {
    return JSON.parse(localStorage.getItem(pinnedKey(user)) || "[]");
  } catch {
    return [];
  }
};

export const isGroupPinned = (user: string, groupId: number): boolean =>
  getPinnedGroups(user).includes(groupId);

export const pinGroupForUser = (user: string, groupId: number): void => {
  const current = getPinnedGroups(user);
  if (!current.includes(groupId)) {
    localStorage.setItem(pinnedKey(user), JSON.stringify([...current, groupId]));
  }
};

export const unpinGroupForUser = (user: string, groupId: number): void => {
  const updated = getPinnedGroups(user).filter(id => id !== groupId);
  localStorage.setItem(pinnedKey(user), JSON.stringify(updated));
};

export const togglePinForUser = (user: string, groupId: number): boolean => {
  if (isGroupPinned(user, groupId)) {
    unpinGroupForUser(user, groupId);
    return false;
  }
  pinGroupForUser(user, groupId);
  return true;
};

// ─── Member emails ────────────────────────────────────────────────────────────

export const getStoredMemberEmails = (groupId: number): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(emailsKey(groupId)) || "{}");
  } catch {
    return {};
  }
};

export const saveMemberEmail = (groupId: number, member: string, email: string): void => {
  const current = getStoredMemberEmails(groupId);
  localStorage.setItem(emailsKey(groupId), JSON.stringify({ ...current, [member]: email }));
};

export const getMemberEmail = (groupId: number, member: string): string =>
  getStoredMemberEmails(groupId)[member] ?? "";

/** Replaces ALL stored emails for a group at once. */
export const saveStoredMemberEmails = (groupId: number, emails: Record<string, string>): void => {
  localStorage.setItem(emailsKey(groupId), JSON.stringify(emails));
};

/** Alias: save a single member email (singular form used in GroupDetail). */
export const saveStoredMemberEmail = saveMemberEmail;

/** Toggle pin state for a group (alias used in GroupDetail). */
export const togglePinnedGroup = togglePinForUser;