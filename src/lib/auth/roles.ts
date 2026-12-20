export const ROLES = ['user', 'operator', 'admin'] as const;
export type Role = (typeof ROLES)[number];
export const isRole = (v: unknown): v is Role => typeof v === 'string' && (ROLES as readonly string[]).includes(v);

/** Where each role lands after login and when it opens a dashboard that is not its own. */
export const dashboardPathFor = (role: Role): string => `/dashboard/${role}`;
