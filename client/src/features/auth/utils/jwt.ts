function base64UrlToUtf8(input: string): string {
  const base64 = input.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(input.length / 4) * 4, '=');
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function decodeJwtPayload<T extends Record<string, unknown> = Record<string, unknown>>(
  token: string
): T | null {
  const parts = token.split('.');
  if (parts.length < 2) return null;

  try {
    const json = base64UrlToUtf8(parts[1] ?? '');
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

