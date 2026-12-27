type ListingRecord = Record<string, unknown>;

/**
 * The version of a listing that anyone may see. For a confidential listing it hides who is
 * behind it. That includes the owner's id, which also appears on their other listings.
 */
export function toPublicListing<T extends ListingRecord>(listing: T): T {
  const safe: ListingRecord = { ...listing };
  delete safe.confidentialDetails;
  if (safe.confidentialMode) {
    safe.organizationId = null;
    safe.ownerUserId = null;
  }
  return safe as T;
}
