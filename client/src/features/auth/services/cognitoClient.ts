import { fetchAuthSession, signIn, signOut } from 'aws-amplify/auth';

import { isAmplifyAuthEnabled } from '@app/config/amplify';
import { env } from '@app/config/env';

import type { AuthTokens } from '@features/auth/types/auth.types';

interface CognitoTokens extends AuthTokens {
  idToken: string;
}

const mapSessionToTokens = async (): Promise<CognitoTokens | null> => {
  const session = await fetchAuthSession({ forceRefresh: false }).catch(() => null);

  if (!session?.tokens?.accessToken) {
    return null;
  }

  const { accessToken, idToken } = session.tokens;
  const refreshToken = (session.tokens as any).refreshToken;

  return {
    accessToken: accessToken.toString(),
    refreshToken: refreshToken?.toString() ?? '',
    idToken: idToken?.toString() ?? '',
    tokenType: 'Bearer',
    expiresAt: new Date((accessToken.payload.exp ?? Math.floor(Date.now() / 1000) + 3600) * 1000).toISOString()
  };
};

const mapFreshSessionToTokens = async (): Promise<CognitoTokens | null> => {
  const session = await fetchAuthSession({ forceRefresh: true }).catch(() => null);

  if (!session?.tokens?.accessToken) {
    return null;
  }

  const { accessToken, idToken } = session.tokens;
  const refreshToken = (session.tokens as any).refreshToken;

  return {
    accessToken: accessToken.toString(),
    refreshToken: refreshToken?.toString() ?? '',
    idToken: idToken?.toString() ?? '',
    tokenType: 'Bearer',
    expiresAt: new Date((accessToken.payload.exp ?? Math.floor(Date.now() / 1000) + 3600) * 1000).toISOString()
  };
};

export const cognitoClient = {
  isEnabled: (): boolean => isAmplifyAuthEnabled(),

  signIn: async (username: string, password: string): Promise<CognitoTokens> => {
    if (!env.AWS_USER_POOL_ID) {
      throw new Error('Cognito is not configured.');
    }

    await signIn({ username, password });
    const tokens = await mapSessionToTokens();

    if (!tokens) {
      throw new Error('Unable to retrieve Cognito session after sign-in.');
    }

    return tokens;
  },

  signOut: async (): Promise<void> => {
    await signOut({ global: true }).catch(() => undefined);
  },

  getTokens: async (): Promise<CognitoTokens | null> => {
    return mapSessionToTokens();
  },

  refreshTokens: async (): Promise<CognitoTokens | null> => {
    return mapFreshSessionToTokens();
  }
};