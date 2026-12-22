# Bugfix Specification: Cognito Groups Role Mapping

## Bug Description

Users logging in with AWS Cognito credentials cannot access the Legal Research feature and see "Access restricted" error, even when they have been added to the "Admin" group in Cognito.

## Current Behavior (Incorrect)

1. User logs in with Cognito credentials
2. User is added to "Admin" group in Cognito User Pool
3. AuthContext extracts role from JWT token's `custom:role` attribute
4. Since `custom:role` doesn't exist, role defaults to `'lawyer'`
5. User tries to access Legal Research (requires `judge` or `admin` role)
6. ProtectedRoute blocks access and redirects to "Access restricted" page

## Expected Behavior (Correct)

1. User logs in with Cognito credentials
2. User is added to "Admin" group in Cognito User Pool
3. AuthContext extracts role from JWT token's `cognito:groups` claim (array)
4. Map Cognito group name to application role: "Admin" → `Role.Admin`
5. User tries to access Legal Research
6. ProtectedRoute allows access since user has `admin` role

## Root Cause

The `AuthContext.tsx` file attempts to read the user's role from a `custom:role` JWT claim that doesn't exist in the Cognito User Pool configuration. When this attribute is missing, the code defaults to `'lawyer'` role, preventing users in Admin or Judge groups from accessing restricted features.

**Affected Code Locations:**

1. **client/src/features/auth/context/AuthContext.tsx** - `hydrateSession` function (lines ~130-145)
   ```typescript
   const roleValue = (payload?.['custom:role'] as Role | undefined) ?? ('lawyer' as Role);
   ```

2. **client/src/features/auth/context/AuthContext.tsx** - `login` function (lines ~200-215)
   ```typescript
   const roleValue = (jwtPayload?.['custom:role'] as Role | undefined) ?? ('lawyer' as Role);
   ```

## Bug Condition

**Bug Condition C(X):** For a Cognito-authenticated user X with groups G:
- If G contains "Admin" → X.role should be Role.Admin
- If G contains "Judge" → X.role should be Role.Judge
- If G contains "Lawyer" or G is empty → X.role should be Role.Lawyer
- Currently: X.role is always Role.Lawyer (incorrect)

**Preservation Properties:**
- Users without Cognito (using backend auth) should continue working as before
- Role extraction for non-Cognito users must remain unchanged
- Token refresh and session hydration must preserve correct roles

## Solution Approach

1. Create a utility function to map Cognito groups to application roles
2. Update `hydrateSession` to extract role from `cognito:groups` claim
3. Update `login` to extract role from `cognito:groups` claim
4. Maintain backward compatibility with non-Cognito authentication

## Group to Role Mapping

| Cognito Group | Application Role | Access Level |
|---------------|------------------|--------------|
| Admin         | Role.Admin       | Full access including Legal Research |
| Judge         | Role.Judge       | Full access including Legal Research |
| Lawyer        | Role.Lawyer      | Standard access (no Legal Research) |
| (no group)    | Role.Lawyer      | Standard access (default) |

## Acceptance Criteria

1. ✅ User in "Admin" Cognito group can access Legal Research
2. ✅ User in "Judge" Cognito group can access Legal Research
3. ✅ User in "Lawyer" Cognito group cannot access Legal Research
4. ✅ User with no groups defaults to Lawyer role
5. ✅ Non-Cognito authentication continues to work unchanged
6. ✅ Role persists correctly through token refresh
7. ✅ Role persists correctly through session hydration

## Test Strategy

### Property-Based Test
- Generate random combinations of Cognito groups
- Verify role mapping follows the defined rules
- Verify case-insensitive group name matching

### Unit Tests
- Test `mapCognitoGroupsToRole` with various group combinations
- Test role extraction in `hydrateSession`
- Test role extraction in `login`

### Integration Tests
- Mock Cognito JWT with different group claims
- Verify ProtectedRoute allows/denies access correctly
- Verify role persists through app navigation
