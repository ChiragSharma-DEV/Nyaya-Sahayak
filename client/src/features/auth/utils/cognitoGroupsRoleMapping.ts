import { Role } from '@features/auth/types/auth.types';

/**
 * Maps Cognito groups to user roles with case-insensitive matching and priority ordering.
 * 
 * Priority order (highest to lowest):
 * 1. Admin
 * 2. Judge
 * 3. Lawyer (default)
 * 
 * @param groups - Cognito groups from JWT token, or undefined/empty
 * @returns The mapped Role enum value
 */
export function mapCognitoGroupsToRole(groups: string[] | undefined): Role {
  // Default to Lawyer if no groups provided
  if (!groups || groups.length === 0) {
    return Role.Lawyer;
  }

  // Convert all groups to lowercase for case-insensitive matching
  const lowerGroups = groups.map(g => g.toLowerCase());

  // Check for Admin (highest priority)
  if (lowerGroups.includes('admin')) {
    return Role.Admin;
  }

  // Check for Judge (second priority)
  if (lowerGroups.includes('judge')) {
    return Role.Judge;
  }

  // Check for Lawyer or default
  if (lowerGroups.includes('lawyer')) {
    return Role.Lawyer;
  }

  // Default to Lawyer for unrecognized groups
  return Role.Lawyer;
}
