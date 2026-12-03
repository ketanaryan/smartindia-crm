import { Role } from '@prisma/client';

/** Project managers share the DEVELOPER database role and are told apart by designation. */
export function isProjectManager(designation?: string | null) {
  return /\b(pm|project manager|lead technical pm|delivery manager)\b/i.test(designation || '');
}

export function displayRoleFor(role: Role, designation?: string | null) {
  switch (role) {
    case Role.ADMIN:
      return 'Super Admin';
    case Role.SALES:
      return 'Sales Lead';
    case Role.HR:
      return 'HR Manager';
    case Role.FINANCE:
      return 'Finance Officer';
    case Role.CLIENT:
      return 'Client';
    default:
      return isProjectManager(designation) ? 'Project Manager' : 'Developer';
  }
}
