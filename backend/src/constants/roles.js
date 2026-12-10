export const ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  EDITOR_IN_CHIEF: 'editor_in_chief',
  EDITOR: 'editor',
  REVIEWER: 'reviewer',
  AUTHOR: 'author',
});

export const ALL_ROLES = Object.freeze(Object.values(ROLES));

export const EDITORIAL_ROLES = Object.freeze([
  ROLES.SUPER_ADMIN,
  ROLES.EDITOR_IN_CHIEF,
  ROLES.EDITOR,
]);
