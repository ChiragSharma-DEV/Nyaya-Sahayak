import { describe, expect, it } from 'vitest';

import { mapCognitoGroupsToRole } from '@features/auth/utils/cognitoGroupsRoleMapping';
import { Role } from '@features/auth/types/auth.types';

describe('mapCognitoGroupsToRole utility function', () => {
  describe('Basic role mapping', () => {
    it('should map Admin group to Role.Admin', () => {
      expect(mapCognitoGroupsToRole(['Admin'])).toBe(Role.Admin);
    });

    it('should map Judge group to Role.Judge', () => {
      expect(mapCognitoGroupsToRole(['Judge'])).toBe(Role.Judge);
    });

    it('should map Lawyer group to Role.Lawyer', () => {
      expect(mapCognitoGroupsToRole(['Lawyer'])).toBe(Role.Lawyer);
    });

    it('should default to Role.Lawyer for empty groups', () => {
      expect(mapCognitoGroupsToRole([])).toBe(Role.Lawyer);
    });

    it('should default to Role.Lawyer for undefined groups', () => {
      expect(mapCognitoGroupsToRole(undefined)).toBe(Role.Lawyer);
    });
  });

  describe('Case-insensitive matching', () => {
    it('should match admin (lowercase)', () => {
      expect(mapCognitoGroupsToRole(['admin'])).toBe(Role.Admin);
    });

    it('should match ADMIN (uppercase)', () => {
      expect(mapCognitoGroupsToRole(['ADMIN'])).toBe(Role.Admin);
    });

    it('should match aDmIn (mixed case)', () => {
      expect(mapCognitoGroupsToRole(['aDmIn'])).toBe(Role.Admin);
    });

    it('should match judge (lowercase)', () => {
      expect(mapCognitoGroupsToRole(['judge'])).toBe(Role.Judge);
    });

    it('should match JUDGE (uppercase)', () => {
      expect(mapCognitoGroupsToRole(['JUDGE'])).toBe(Role.Judge);
    });

    it('should match lawyer (lowercase)', () => {
      expect(mapCognitoGroupsToRole(['lawyer'])).toBe(Role.Lawyer);
    });
  });

  describe('Priority ordering (Admin > Judge > Lawyer)', () => {
    it('should prefer Admin over Judge when both present', () => {
      expect(mapCognitoGroupsToRole(['Judge', 'Admin'])).toBe(Role.Admin);
    });

    it('should prefer Admin over Lawyer when both present', () => {
      expect(mapCognitoGroupsToRole(['Lawyer', 'Admin'])).toBe(Role.Admin);
    });

    it('should prefer Judge over Lawyer when both present', () => {
      expect(mapCognitoGroupsToRole(['Lawyer', 'Judge'])).toBe(Role.Judge);
    });

    it('should prefer Admin when all three roles present', () => {
      expect(mapCognitoGroupsToRole(['Lawyer', 'Judge', 'Admin'])).toBe(Role.Admin);
    });

    it('should prefer Judge when Admin not present but Judge and Lawyer are', () => {
      expect(mapCognitoGroupsToRole(['Lawyer', 'Judge'])).toBe(Role.Judge);
    });
  });

  describe('Edge cases', () => {
    it('should default to Lawyer for unrecognized groups', () => {
      expect(mapCognitoGroupsToRole(['UnknownGroup'])).toBe(Role.Lawyer);
    });

    it('should default to Lawyer when only unrecognized groups present', () => {
      expect(mapCognitoGroupsToRole(['Sales', 'Marketing'])).toBe(Role.Lawyer);
    });

    it('should handle mixed recognized and unrecognized groups', () => {
      expect(mapCognitoGroupsToRole(['UnknownGroup', 'Admin', 'Sales'])).toBe(Role.Admin);
    });

    it('should handle whitespace in group names gracefully', () => {
      // Note: This assumes group names don't have leading/trailing whitespace
      // Adjust if your Cognito setup includes whitespace
      expect(mapCognitoGroupsToRole(['Admin '])).toBe(Role.Lawyer); // Treated as unrecognized
    });
  });
});
