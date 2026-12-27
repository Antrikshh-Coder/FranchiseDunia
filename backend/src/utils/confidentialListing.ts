type ListingRecord = Record<string, unknown>;

function toId(ref: unknown): unknown {
  return ref && typeof ref === 'object' && '_id' in ref ? (ref as { _id: unknown })._id : ref;
}

/**
 * The version of a listing that anyone may see. For a confidential listing it hides who is
 * behind it, and keeps only the owner's id because the Connect button needs it.
 */
export function toPublicListing<T extends ListingRecord>(listing: T): T {
  const safe: ListingRecord = { ...listing };
  delete safe.confidentialDetails;
  if (safe.confidentialMode) {
    safe.organizationId = null;
    safe.ownerUserId = { _id: toId(safe.ownerUserId) };
  }
  return safe as T;
}
