# Cognito Groups Role Mapping Bugfix Design

## Overview

This bugfix addresses the issue where users authenticated via AWS Cognito cannot access role-restricted features (specifically Legal Research) even when assigned to appropriate Cognito groups. The root cause is that the authentication code attempts to read roles from a non-existent `custom:role` JWT claim, defaulting all Cognito users to the 'lawyer' role. The fix involves reading the user's role from the `cognito:groups` JWT claim array and mapping Cognito group names to application Role enum values.

## Glossary

- **Bug_Condition (C)**: The condition that triggers the bug - when a Cognito-authenticated user has groups in their JWT token but the role is extracted from the non-existent `custom:role` claim instead
- **Property (P)**: The desired behavior - Cognito group membership should correctly map to application roles (Admin→Role.Admin, Judge→Role.Judge, Lawyer→Role.Lawyer)
- **Preservation**: Non-Cognito authentication (backend auth service) must continue to work exactly as before
- **hydrateSession**: The function in `AuthContext.tsx` that restores user session on app load by reading stored tokens
- **login**: The function in `AuthContext.tsx` that authenticates users and establishes a new session
- **cognito:groups**: JWT claim containing an array of Cognito User Pool group names the user belongs to
- **Role**: Enum in `auth.types.ts` defining application roles: Lawyer, Judge, Admin

## Bug Details

### Fault Condition

The bug manifests when a user authenticates via AWS Cognito and belongs to the "Admin" or "Judge" Cognito group. The `hydrateSession` and `login` functions attempt to extract the user's role from the JWT token's `custom:role` attribute, which doesn't exist in the Cognito configuration. This causes the role to default to 'lawyer', preventing access to features requiring 'judge' or 'admin' roles.

**Formal Specification:**
```
FUNCTION isBugCondition(input)
  INPUT: input of type { authMethod: string, jwtPayload: object, cognitoGroups: string[] }
  OUTPUT: boolean
  
  RETURN input.authMethod == 'cognito'
         AND input.cognitoGroups.length > 0
         AND (input.cognitoGroups CONTAINS 'Admin' OR input.cognitoGroups CONTAINS 'Judge')
         AND input.jwtPayload['custom:role'] == undefined
         AND extractedRole == Role.Lawyer
END FUNCTION
```

### Examples

- **Admin User**: User with email "admin@example.com" is added to Cognito "Admin" group → JWT contains `"cognito:groups": ["Admin"]` → Code reads `custom:role` (undefined) → Defaults to Role.Lawyer → Cannot access Legal Research (expected: Role.Admin)

- **Judge User**: User with email "judge@example.com" is added to Cognito "Judge" group → JWT contains `"cognito:groups": ["Judge"]` → Code reads `custom:role` (undefined) → Defaults to Role.Lawyer → Cannot access Legal Research (expected: Role.Judge)

- **Lawyer User**: User with email "lawyer@example.com" is added to Cognito "Lawyer" group → JWT contains `"cognito:groups": ["Lawyer"]` → Code reads `custom:role` (undefined) → Defaults to Role.Lawyer → Correct role but for wrong reason (expected: Role.Lawyer from group mapping)

- **No Group User**: User with no Cognito groups → JWT contains no `cognito:groups` or empty array → Code reads `custom:role` (undefined) → Defaults to Role.Lawyer → Correct default behavior (expected: Role.Lawyer)

## Expected Behavior

### Preservation Requirements

**Unchanged Behaviors:**
- Non-Cognito authentication (backend auth service) must continue to extract user data from API responses exactly as before
- Token refresh mechanism must continue to work for both Cognito and non-Cognito users
- Session hydration for non-Cognito users must remain unchanged
- Registration flow must remain unchanged (Cognito doesn't support registration in this implementation)
- Logout behavior must remain unchanged for both authentication methods

**Scope:**
All authentication flows that do NOT involve Cognito (i.e., when `cognitoClient.isEnabled()` returns false) should be completely unaffected by this fix. This includes:
- Backend authentication service login
- Backend authentication service token refresh
- Backend authentication service user profile fetching
- All non-JWT-based role extraction logic

## Hypothesized Root Cause

Based on the bug description and code analysis, the root cause is:

1. **Missing JWT Claim Configuration**: The Cognito User Pool was not configured with a `custom:role` attribute, but the code assumes this attribute exists in the JWT token.

2. **Incorrect Claim Selection**: The code reads from `custom:role` instead of the standard `cognito:groups` claim that Cognito automatically populates when users are assigned to groups.

3. **Hardcoded Default**: When `custom:role` is undefined, the code defaults to `'lawyer' as Role`, which prevents Admin and Judge users from accessing restricted features.

4. **Duplicate Logic**: The same incorrect role extraction logic exists in both `hydrateSession` (lines ~140) and `login` (lines ~210), requiring fixes in both locations.

## Correctness Properties

Property 1: Fault Condition - Cognito Groups Map to Correct Roles

_For any_ Cognito-authenticated user where the JWT token contains a `cognito:groups` claim with group names, the fixed authentication functions SHALL extract the role by mapping the first matching group name to the corresponding Role enum value (Admin→Role.Admin, Judge→Role.Judge, Lawyer→Role.Lawyer), enabling users to access features appropriate to their assigned group.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

Property 2: Preservation - Non-Cognito Authentication Unchanged

_For any_ authentication flow where Cognito is NOT enabled (cognitoClient.isEnabled() returns false), the fixed code SHALL produce exactly the same behavior as the original code, preserving all existing backend authentication service logic, API calls, and role extraction mechanisms.

**Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

## Fix Implementation

### Changes Required

Assuming our root cause analysis is correct:

**File**: `client/src/features/auth/context/AuthContext.tsx`

**New Utility Function**: Create `mapCognitoGroupsToRole` helper function

**Specific Changes**:

1. **Add Utility Function** (insert near top of file, after imports):
   ```typescript
   /**
    * Maps Cognito User Pool groups to application Role enum.
    * Checks groups in priority order: Admin > Judge > Lawyer.
    * Returns Role.Lawyer as default if no matching group found.
    */
   const mapCognitoGroupsToRole = (groups: string[] | undefined): Role => {
     if (!groups || groups.length === 0) {
       return Role.Lawyer;
     }
     
     // Case-insensitive matching with priority order
     const normalizedGroups = groups.map(g => g.toLowerCase());
     
     if (normalizedGroups.includes('admin')) {
       return Role.Admin;
     }
     if (normalizedGroups.includes('judge')) {
       return Role.Judge;
     }
     if (normalizedGroups.includes('lawyer')) {
       return Role.Lawyer;
     }
     
     return Role.Lawyer; // Default for unrecognized groups
   };
   ```

2. **Update hydrateSession Function** (around line 140):
   - Change JWT payload type to include `cognito:groups` claim
   - Replace role extraction logic to use `mapCognitoGroupsToRole`
   
   Before:
   ```typescript
   const payload = decodeJwtPayload<{ sub?: string; email?: string; given_name?: string; family_name?: string; 'custom:role'?: string }>(
     cognitoTokens.idToken || cognitoTokens.accessToken
   );
   const roleValue = (payload?.['custom:role'] as Role | undefined) ?? ('lawyer' as Role);
   ```
   
   After:
   ```typescript
   const payload = decodeJwtPayload<{ 
     sub?: string; 
     email?: string; 
     given_name?: string; 
     family_name?: string; 
     'cognito:groups'?: string[] 
   }>(cognitoTokens.idToken || cognitoTokens.accessToken);
   
   const roleValue = mapCognitoGroupsToRole(payload?.['cognito:groups']);
   ```

3. **Update login Function** (around line 210):
   - Change JWT payload type to include `cognito:groups` claim
   - Replace role extraction logic to use `mapCognitoGroupsToRole`
   
   Before:
   ```typescript
   const jwtPayload = decodeJwtPayload<{ sub?: string; email?: string; given_name?: string; family_name?: string; 'custom:role'?: string }>(
     tokens.idToken || tokens.accessToken
   );
   const roleValue = (jwtPayload?.['custom:role'] as Role | undefined) ?? ('lawyer' as Role);
   ```
   
   After:
   ```typescript
   const jwtPayload = decodeJwtPayload<{ 
     sub?: string; 
     email?: string; 
     given_name?: string; 
     family_name?: string; 
     'cognito:groups'?: string[] 
   }>(tokens.idToken || tokens.accessToken);
   
   const roleValue = mapCognitoGroupsToRole(jwtPayload?.['cognito:groups']);
   ```

4. **No Changes Required** for non-Cognito authentication paths - these are protected by `cognitoClient.isEnabled()` checks and will continue using the backend API response for user data.

5. **No Changes Required** for token refresh logic - roles are only extracted during initial login and session hydration, not during token refresh.

## Testing Strategy

### Validation Approach

The testing strategy follows a two-phase approach: first, surface counterexamples that demonstrate the bug on unfixed code, then verify the fix works correctly and preserves existing behavior.

### Exploratory Fault Condition Checking

**Goal**: Surface counterexamples that demonstrate the bug BEFORE implementing the fix. Confirm or refute the root cause analysis. If we refute, we will need to re-hypothesize.

**Test Plan**: Write tests that mock Cognito JWT tokens with different `cognito:groups` claims and verify that the role extraction produces incorrect results (defaults to 'lawyer') on the UNFIXED code. This will confirm that the bug exists and validate our understanding of the root cause.

**Test Cases**:
1. **Admin Group Test**: Mock JWT with `"cognito:groups": ["Admin"]` → Verify role is 'lawyer' on unfixed code (will fail - demonstrates bug)
2. **Judge Group Test**: Mock JWT with `"cognito:groups": ["Judge"]` → Verify role is 'lawyer' on unfixed code (will fail - demonstrates bug)
3. **Lawyer Group Test**: Mock JWT with `"cognito:groups": ["Lawyer"]` → Verify role is 'lawyer' on unfixed code (will pass but for wrong reason)
4. **No Groups Test**: Mock JWT with no `cognito:groups` claim → Verify role defaults to 'lawyer' on unfixed code (will pass - correct default)

**Expected Counterexamples**:
- Admin and Judge users are incorrectly assigned Role.Lawyer instead of their correct roles
- Possible causes: reading from wrong JWT claim (`custom:role` instead of `cognito:groups`), missing group-to-role mapping logic

### Fix Checking

**Goal**: Verify that for all inputs where the bug condition holds, the fixed function produces the expected behavior.

**Pseudocode:**
```
FOR ALL input WHERE isBugCondition(input) DO
  result := mapCognitoGroupsToRole(input.cognitoGroups)
  ASSERT expectedBehavior(result)
END FOR
```

**Expected Behavior:**
- Input: `["Admin"]` → Output: `Role.Admin`
- Input: `["Judge"]` → Output: `Role.Judge`
- Input: `["Lawyer"]` → Output: `Role.Lawyer`
- Input: `[]` or `undefined` → Output: `Role.Lawyer` (default)

### Preservation Checking

**Goal**: Verify that for all inputs where the bug condition does NOT hold, the fixed function produces the same result as the original function.

**Pseudocode:**
```
FOR ALL input WHERE NOT isBugCondition(input) DO
  ASSERT originalAuthFlow(input) = fixedAuthFlow(input)
END FOR
```

**Testing Approach**: Property-based testing is recommended for preservation checking because:
- It generates many test cases automatically across the input domain
- It catches edge cases that manual unit tests might miss
- It provides strong guarantees that behavior is unchanged for all non-Cognito authentication flows

**Test Plan**: Observe behavior on UNFIXED code first for non-Cognito authentication (backend auth service), then write property-based tests capturing that behavior.

**Test Cases**:
1. **Backend Login Preservation**: Observe that backend auth service login works correctly on unfixed code, then write test to verify this continues after fix
2. **Backend Token Refresh Preservation**: Observe that token refresh for backend auth works correctly on unfixed code, then write test to verify this continues after fix
3. **Backend Session Hydration Preservation**: Observe that session hydration for backend auth works correctly on unfixed code, then write test to verify this continues after fix
4. **Registration Preservation**: Observe that registration flow works correctly on unfixed code, then write test to verify this continues after fix

### Unit Tests

- Test `mapCognitoGroupsToRole` with each individual group name (Admin, Judge, Lawyer)
- Test `mapCognitoGroupsToRole` with empty array and undefined input
- Test `mapCognitoGroupsToRole` with case variations (admin, ADMIN, AdMiN)
- Test `mapCognitoGroupsToRole` with multiple groups (should use priority order)
- Test `mapCognitoGroupsToRole` with unrecognized group names (should default to Lawyer)
- Test role extraction in `hydrateSession` with mocked Cognito tokens
- Test role extraction in `login` with mocked Cognito tokens
- Test that non-Cognito paths are not affected by changes

### Property-Based Tests

- Generate random arrays of Cognito group names and verify mapping follows priority rules (Admin > Judge > Lawyer)
- Generate random case variations of group names and verify case-insensitive matching works
- Generate random JWT payloads for non-Cognito auth and verify behavior is unchanged
- Test that role persists correctly through multiple token refresh cycles

### Integration Tests

- Mock Cognito authentication with Admin group → Verify user can access Legal Research feature
- Mock Cognito authentication with Judge group → Verify user can access Legal Research feature
- Mock Cognito authentication with Lawyer group → Verify user cannot access Legal Research feature
- Mock backend authentication → Verify all features work exactly as before
- Test role persistence through app navigation and page refresh
- Test role persistence through token refresh cycle
