/**
 * Switches for screens that depend on a server endpoint. A screen whose switch is off is hidden,
 * so nobody meets a button that can only fail.
 *
 * To hide some on one website without a code change, list them in NEXT_PUBLIC_DISABLED_FEATURES
 * (comma separated). When the server runs with EMAIL_MODE=off, that must include
 * "passwordReset,emailVerification", because no emails are sent.
 */
const DEFAULTS = {
  /** PATCH /opportunities/:id and PATCH /opportunities/:id/status */
  listingManagement: true,
  /** GET /admin/opportunities, GET /admin/events and their /:id/decision endpoints */
  moderationQueues: true,
  /** POST /auth/forgot-password and POST /auth/reset-password */
  passwordReset: true,
  /** POST /auth/verify-email and POST /auth/resend-verification */
  emailVerification: true,
  /** PATCH /connections/:id/status */
  enquiryStatus: true,
};

export type FeatureName = keyof typeof DEFAULTS;

const disabledByEnv = (process.env.NEXT_PUBLIC_DISABLED_FEATURES ?? '')
  .split(',')
  .map((name) => name.trim())
  .filter(Boolean);

export function isFeatureEnabled(name: FeatureName): boolean {
  return DEFAULTS[name] && !disabledByEnv.includes(name);
}
