/**
 * Switches for screens that are finished but still wait for a server endpoint.
 *
 * While a switch is off its controls are hidden, so nobody meets a button that can only fail.
 * When the endpoint is live, change the default to `true`, or list the name in
 * NEXT_PUBLIC_FEATURES (comma separated, or "all") to try it without a code change.
 */
const DEFAULTS = {
  /** PATCH /opportunities/:id and PATCH /opportunities/:id/status */
  listingManagement: false,
  /** GET /admin/opportunities, GET /admin/events and their /:id/decision endpoints */
  moderationQueues: false,
  /** POST /auth/forgot-password and POST /auth/reset-password */
  passwordReset: false,
  /** POST /auth/verify-email and POST /auth/resend-verification */
  emailVerification: false,
  /** PATCH /connections/:id/status */
  enquiryStatus: false,
};

export type FeatureName = keyof typeof DEFAULTS;

const enabledByEnv = (process.env.NEXT_PUBLIC_FEATURES ?? '')
  .split(',')
  .map((name) => name.trim())
  .filter(Boolean);

export function isFeatureEnabled(name: FeatureName): boolean {
  return DEFAULTS[name] || enabledByEnv.includes('all') || enabledByEnv.includes(name);
}
