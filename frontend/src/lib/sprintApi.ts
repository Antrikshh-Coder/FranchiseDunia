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
  if (err instanceof ApiClientError) {
    if (err.status === 404) {
      return `${err.message && err.message !== 'Request failed.' ? err.message : 'Endpoint not found.'} (This action is not yet supported by the server — HTTP 404.)`;
    }
    return err.message;
  }
  return fallbackMessage;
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
