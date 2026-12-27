import crypto from 'node:crypto';

/** Only the hash is stored, so a copy of the database cannot be used to open anyone's account. */
export function hashOneTimeToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function createOneTimeToken(): { token: string; tokenHash: string } {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, tokenHash: hashOneTimeToken(token) };
}
