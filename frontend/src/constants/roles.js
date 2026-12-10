export const ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  EDITOR_IN_CHIEF: 'editor_in_chief',
  EDITOR: 'editor',
  REVIEWER: 'reviewer',
  AUTHOR: 'author',
});

export const ROLE_LABELS = Object.freeze({
  [ROLES.SUPER_ADMIN]: 'Super Admin',
  [ROLES.EDITOR_IN_CHIEF]: 'Editor-in-Chief',
  [ROLES.EDITOR]: 'Editor',
  [ROLES.REVIEWER]: 'Reviewer',
  [ROLES.AUTHOR]: 'Author',
});

export const ROLE_PORTAL_HOME = Object.freeze({
  [ROLES.SUPER_ADMIN]: '/admin',
  [ROLES.EDITOR_IN_CHIEF]: '/editor',
  [ROLES.EDITOR]: '/editor',
  [ROLES.REVIEWER]: '/reviewer',
  [ROLES.AUTHOR]: '/author',
});
