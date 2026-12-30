import { ApiClientError, apiFetch, type ApiSuccessResponse } from '@/lib/api';

/**
 * Proposed sprint API calls from the shared contract.
 * Kept in one file so any backend path change is a one-line edit.
 */

export type OwnerListingActionStatus = 'paused' | 'published' | 'archived';

export interface OpportunityPayload {
  organizationId?: string;
  opportunityType:
    | 'franchise'
    | 'business_for_sale'
    | 'joint_venture'
    | 'strategic_partnership'
    | 'investment';
  sector: string;
  title: string;
  summary: string;
  description: string;
  country: string;
  city: string;
  targetRegions: string[];
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  confidentialMode: boolean;
  details: Record<string, unknown>;
  highlights: string[];
}

export function formatSprintApiError(err: unknown, fallbackMessage: string): string {
  return err instanceof ApiClientError ? err.message : fallbackMessage;
}

/** PATCH /opportunities/:id — update an existing listing owned by the signed-in user. */
export function updateOpportunity<T = { opportunity: { _id: string; slug: string; title: string; status: string } }>(
  id: string,
  payload: Partial<OpportunityPayload>,
  token?: string | null
): Promise<ApiSuccessResponse<T>> {
  return apiFetch<T>(`/opportunities/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    token,
    body: JSON.stringify(payload),
  });
}

/** PATCH /opportunities/:id/status — pause, resume (published), or archive a listing. */
export function updateOpportunityStatus<T = { opportunity: { _id: string; slug: string; status: string } }>(
  id: string,
  status: OwnerListingActionStatus,
  token?: string | null
): Promise<ApiSuccessResponse<T>> {
  return apiFetch<T>(`/opportunities/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ status }),
  });
}

export type ModerationDecision = 'approve' | 'reject' | 'request_changes';

export interface AdminModerationDecisionPayload {
  decision: ModerationDecision;
  reason?: string;
}

export interface AdminOpportunityItem {
  _id: string;
  slug: string;
  title: string;
  opportunityType: string;
  sector?: string;
  summary?: string;
  description?: string;
  country: string;
  city?: string;
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  status: string;
  moderationReason?: string | null;
  targetRegions?: string[];
  highlights?: string[];
  details?: Record<string, unknown>;
  confidentialMode?: boolean;
  isSampleSeed?: boolean;
  createdAt?: string;
  updatedAt?: string;
  ownerUserId?: { _id?: string; fullName?: string; email?: string } | string | null;
  organizationId?: { _id?: string; name?: string } | string | null;
}

export interface AdminEventItem {
  _id: string;
  slug: string;
  title: string;
  category?: string;
  format?: string;
  summary?: string;
  description?: string;
  country: string;
  city?: string;
  venueName?: string;
  startAt?: string;
  endAt?: string;
  status: string;
  moderationReason?: string | null;
  timezone?: string;
  capacity?: number | null;
  ticketingType?: string;
  externalRegistrationUrl?: string | null;
  virtualJoinUrl?: string | null;
  isSampleSeed?: boolean;
  createdAt?: string;
  updatedAt?: string;
  organiserUserId?: { _id?: string; fullName?: string; email?: string } | string | null;
  organizationId?: { _id?: string; name?: string } | string | null;
}

/** GET /admin/opportunities?status=... — moderation queue for listings. */
export function listAdminOpportunities(
  status: string,
  token?: string | null
): Promise<ApiSuccessResponse<{ items: AdminOpportunityItem[] }>> {
  const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  return apiFetch<{ items: AdminOpportunityItem[] }>(`/admin/opportunities${qs}`, { token });
}

/** POST /admin/opportunities/:id/decision — approve, reject, or request changes on a listing. */
export function decideAdminOpportunity(
  id: string,
  payload: AdminModerationDecisionPayload,
  token?: string | null
): Promise<ApiSuccessResponse<{ opportunity: AdminOpportunityItem }>> {
  return apiFetch<{ opportunity: AdminOpportunityItem }>(
    `/admin/opportunities/${encodeURIComponent(id)}/decision`,
    {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }
  );
}

/** GET /admin/events?status=... — moderation queue for events. */
export function listAdminEvents(
  status: string,
  token?: string | null
): Promise<ApiSuccessResponse<{ items: AdminEventItem[] }>> {
  const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  return apiFetch<{ items: AdminEventItem[] }>(`/admin/events${qs}`, { token });
}

/** POST /admin/events/:id/decision — approve, reject, or request changes on an event. */
export function decideAdminEvent(
  id: string,
  payload: AdminModerationDecisionPayload,
  token?: string | null
): Promise<ApiSuccessResponse<{ event: AdminEventItem }>> {
  return apiFetch<{ event: AdminEventItem }>(
    `/admin/events/${encodeURIComponent(id)}/decision`,
    {
      method: 'POST',
      token,
      body: JSON.stringify(payload),
    }
  );
}

/** POST /auth/verify-email — verify a user's email address with a one-time token. */
export function verifyEmail(
  verificationToken: string
): Promise<ApiSuccessResponse<{ verified?: boolean; message?: string }>> {
  return apiFetch<{ verified?: boolean; message?: string }>('/auth/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token: verificationToken }),
  });
}

/** POST /auth/resend-verification — resend verification email for the signed-in user. */
export function resendVerificationEmail(
  authToken?: string | null
): Promise<ApiSuccessResponse<{ sent?: boolean; message?: string }>> {
  return apiFetch<{ sent?: boolean; message?: string }>('/auth/resend-verification', {
    method: 'POST',
    token: authToken,
  });
}

/** POST /auth/forgot-password — request a password reset email. */
export function forgotPassword(
  email: string
): Promise<ApiSuccessResponse<{ sent?: boolean; message?: string }>> {
  return apiFetch<{ sent?: boolean; message?: string }>('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

/** POST /auth/reset-password — set a new password using a one-time reset token. */
export function resetPassword(
  resetToken: string,
  password: string
): Promise<ApiSuccessResponse<{ reset?: boolean; message?: string }>> {
  return apiFetch<{ reset?: boolean; message?: string }>('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token: resetToken, password }),
  });
}

export type EnquiryStatus = 'new' | 'contacted' | 'in_discussion' | 'converted' | 'closed';

export interface EnquiryStatusHistoryEntry {
  status: EnquiryStatus | string;
  changedAt?: string;
  updatedAt?: string;
  createdAt?: string;
}

/** PATCH /connections/:id/status — update the enquiry workflow status (owner only). */
export function updateConnectionEnquiryStatus(
  id: string,
  status: EnquiryStatus,
  token?: string | null
): Promise<
  ApiSuccessResponse<{
    connection: {
      _id: string;
      enquiryStatus?: EnquiryStatus;
      enquiryStatusHistory?: EnquiryStatusHistoryEntry[];
      statusHistory?: EnquiryStatusHistoryEntry[];
    };
  }>
> {
  return apiFetch(`/connections/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    token,
    body: JSON.stringify({ status }),
  });
}

export interface OwnEvent {
  _id: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  format: string;
  ticketingType: string;
  externalRegistrationUrl?: string | null;
  virtualJoinUrl?: string | null;
  startAt: string;
  endAt: string;
  timezone: string;
  country: string;
  city: string;
  venueName?: string;
  capacity?: number | null;
  registeredCount?: number;
  status: string;
  moderationReason?: string | null;
  isSampleSeed?: boolean;
}

/** GET /events/mine: every event of the signed-in organiser, in any status. */
export function listMyEvents(
  token?: string | null
): Promise<ApiSuccessResponse<{ items: OwnEvent[] }>> {
  return apiFetch<{ items: OwnEvent[] }>('/events/mine', { token });
}

export type ReportReason = 'misleading' | 'fraud' | 'duplicate' | 'inappropriate' | 'other';

export const REPORT_REASONS: Array<{ value: ReportReason; label: string }> = [
  { value: 'misleading', label: 'Wrong or misleading information' },
  { value: 'fraud', label: 'Looks like a scam or fraud' },
  { value: 'duplicate', label: 'Duplicate listing' },
  { value: 'inappropriate', label: 'Offensive or inappropriate content' },
  { value: 'other', label: 'Something else' },
];

/** POST /opportunities/:id/report */
export function reportOpportunity(
  id: string,
  payload: { reason: ReportReason; details: string },
  token?: string | null
): Promise<ApiSuccessResponse<{ report: { _id: string; status: string } }>> {
  return apiFetch(`/opportunities/${encodeURIComponent(id)}/report`, {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
}

export interface AdminReportItem {
  _id: string;
  reason: ReportReason;
  details?: string;
  status: 'open' | 'resolved';
  resolutionNote?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  opportunityId?: { _id: string; title: string; slug: string; status: string } | null;
  reporterUserId?: { fullName: string; email: string } | null;
}

/** GET /admin/reports?status=... */
export function listAdminReports(
  status: 'open' | 'resolved',
  token?: string | null
): Promise<ApiSuccessResponse<{ items: AdminReportItem[] }>> {
  return apiFetch<{ items: AdminReportItem[] }>(`/admin/reports?status=${status}`, { token });
}

/** POST /admin/reports/:id/resolve */
export function resolveAdminReport(
  id: string,
  note: string,
  token?: string | null
): Promise<ApiSuccessResponse<unknown>> {
  return apiFetch(`/admin/reports/${encodeURIComponent(id)}/resolve`, {
    method: 'POST',
    token,
    body: JSON.stringify({ note }),
  });
}

/** GET /organizations/logo-upload: false until the server has a Cloudinary account. */
export function getLogoUploadStatus(
  token?: string | null
): Promise<ApiSuccessResponse<{ enabled: boolean }>> {
  return apiFetch<{ enabled: boolean }>('/organizations/logo-upload', { token });
}

/** Sends the image straight to Cloudinary with a signature from our server, then saves it. */
export async function uploadOrganizationLogo(
  organizationId: string,
  file: File,
  token?: string | null
): Promise<void> {
  const path = `/organizations/${encodeURIComponent(organizationId)}`;
  const { data } = await apiFetch<{ uploadUrl: string; fields: Record<string, string> }>(
    `${path}/logo-upload`,
    { method: 'POST', token }
  );

  const form = new FormData();
  Object.entries(data.fields).forEach(([name, value]) => form.append(name, value));
  form.append('file', file);
  const upload = await fetch(data.uploadUrl, { method: 'POST', body: form });
  if (!upload.ok) {
    throw new ApiClientError(upload.status, 'LOGO_UPLOAD_FAILED', 'The image could not be uploaded. Try another PNG, JPG or WebP file.');
  }
  const { version, signature } = (await upload.json()) as { version: number; signature: string };

  await apiFetch(`${path}/logo`, {
    method: 'PUT',
    token,
    body: JSON.stringify({ version, signature }),
  });
}

/** DELETE /organizations/:id/logo */
export function removeOrganizationLogo(
  organizationId: string,
  token?: string | null
): Promise<ApiSuccessResponse<unknown>> {
  return apiFetch(`/organizations/${encodeURIComponent(organizationId)}/logo`, {
    method: 'DELETE',
    token,
  });
}
