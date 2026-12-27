import { env } from '../config/env';

const DEMO_EMAIL_DOMAIN = '@demo.franchisedunia.local';

/** The demo accounts have a public password, so they work on a developer's computer only. */
export function isBlockedDemoAccount(email: string): boolean {
  return env.isProduction && email.toLowerCase().endsWith(DEMO_EMAIL_DOMAIN);
}
