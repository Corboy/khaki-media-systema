import type { UserRole } from '../types';

/**
 * Checks if a record can be edited based on its creation time and the user's role.
 * Rule: Everyone can edit within 5 hours. After 5 hours, only BOSS or SUPER_ADMIN can edit.
 * 
 * @param createdAt - The creation timestamp of the record (ISO string or Date)
 * @param role - The current user's role
 * @returns boolean
 */
export function canEditRecord(createdAt: string | Date, role?: UserRole): boolean {
  if (!role) return false;
  
  // Admins can ALWAYS edit
  if (role === 'SUPER_ADMIN' || role === 'BOSS') return true;

  const createdTime = new Date(createdAt).getTime();
  const currentTime = new Date().getTime();
  const diffInHours = (currentTime - createdTime) / (1000 * 60 * 60);

  // For others, return true only if it's within 5 hours
  return diffInHours <= 5;
}
