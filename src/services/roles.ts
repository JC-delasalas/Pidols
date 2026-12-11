import type { Permission, Role } from './types';

export const ROLE_LABEL: Record<Role, string> = {
  customer: 'Customer',
  branch_staff: 'Branch team',
  franchisee: 'Franchisee',
  hq_viewer: 'HQ viewer',
  hq_manager: 'HQ manager',
  hq_admin: 'HQ admin',
};

export const ROLE_SUMMARY: Record<Role, string> = {
  customer: 'Bread Club plans, pre-orders, checkout and rewards',
  branch_staff: 'Bake schedule, Club pre-orders, stock, supply orders, permits and training for one branch. No sales or royalties.',
  franchisee: 'Everything the branch team sees, plus royalties, unit reports, marketing and the opening checklist',
  hq_viewer: 'Read-only HQ console. Can see the network, compliance and royalties, cannot approve or edit.',
  hq_manager: 'HQ console with approvals: sites, supply orders, documents, promos and announcements',
  hq_admin: 'Full access, including team and role management',
};

export const PERMISSIONS: Record<Role, Permission[]> = {
  customer: ['club:use'],
  branch_staff: ['branch:view', 'branch:operate'],
  franchisee: ['branch:view', 'branch:operate', 'branch:finance'],
  hq_viewer: ['hq:view'],
  hq_manager: ['hq:view', 'hq:approve'],
  hq_admin: ['hq:view', 'hq:approve', 'hq:admin', 'branch:view', 'branch:operate', 'branch:finance'],
};

export function can(role: Role | undefined, p: Permission): boolean {
  return !!role && PERMISSIONS[role].includes(p);
}

/** Where each role lands after signing in. */
export function homeFor(role: Role): string {
  if (role === 'customer') return '/club';
  if (role === 'branch_staff' || role === 'franchisee') return '/partner';
  return '/hq';
}
