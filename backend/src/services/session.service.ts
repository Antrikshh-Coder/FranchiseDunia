import { EndedSessionModel } from '../models';
import { verifyAccessToken, type AuthTokenPayload } from '../utils/jwt';
import { hashOneTimeToken } from '../utils/oneTimeToken';

/** Ends one login, so a copy of its token stops working too. Other devices stay signed in. */
export async function endSession(token: string): Promise<void> {
  let decoded: AuthTokenPayload;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    return; // Already unusable, so there is nothing to end.
  }
  if (!decoded.exp) return;
  await EndedSessionModel.updateOne(
    { tokenHash: hashOneTimeToken(token) },
    { $setOnInsert: { expiresAt: new Date(decoded.exp * 1000) } },
    { upsert: true }
  );
}

export async function isSessionEnded(token: string): Promise<boolean> {
  return Boolean(await EndedSessionModel.exists({ tokenHash: hashOneTimeToken(token) }));
}
