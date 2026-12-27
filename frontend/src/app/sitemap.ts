import type { MetadataRoute } from 'next';
import { API_BASE_URL } from '@/lib/api';
import { SITE_URL } from '@/lib/site';

// This runs on the server, where the relative address used with API_ORIGIN has no meaning.
const SERVER_API_URL = process.env.API_ORIGIN
  ? `${process.env.API_ORIGIN.replace(/\/+$/, '')}/api/v1`
  : API_BASE_URL;

export const revalidate = 3600;

const PUBLIC_PATHS = ['', '/explore', '/events', '/about', '/pricing', '/contact', '/privacy', '/terms'];
const PAGE_SIZE = 50;

interface ListingPage {
  data: { items: Array<{ slug: string; updatedAt?: string; isSampleSeed?: boolean }> };
  meta: { totalPages: number };
}

async function fetchListingEntries(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await fetch(`${SERVER_API_URL}/opportunities?limit=${PAGE_SIZE}&page=${page}`, {
      next: { revalidate },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) break;
    const body = (await res.json()) as ListingPage;
    totalPages = body.meta.totalPages;
    for (const item of body.data.items) {
      if (item.isSampleSeed) continue;
      entries.push({
        url: `${SITE_URL}/opportunities/${encodeURIComponent(item.slug)}`,
        lastModified: item.updatedAt,
      });
    }
    page += 1;
  } while (page <= totalPages);
  return entries;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries = PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
  try {
    return [...staticEntries, ...(await fetchListingEntries())];
  } catch {
    // The API can be asleep during a build. The next revalidation adds the listings.
    return staticEntries;
  }
}
