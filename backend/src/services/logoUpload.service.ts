import crypto from 'node:crypto';
import { env } from '../config/env';

/**
 * Logos go from the browser straight to Cloudinary. The API only signs the upload, so the API
 * secret never leaves the server.
 */
export function isLogoUploadEnabled(): boolean {
  return env.logoUploadEnabled;
}

/** Cloudinary's scheme: "name=value" pairs sorted by name, joined with "&", then the secret, in SHA-1. */
function sign(params: Record<string, string>): string {
  const text = Object.keys(params)
    .sort()
    .map((name) => `${name}=${params[name]}`)
    .join('&');
  return crypto.createHash('sha1').update(text + env.CLOUDINARY_API_SECRET).digest('hex');
}

/** One fixed place per organisation, so a new logo replaces the old one. */
function logoPublicId(organizationId: string): string {
  return `franchisedunia/logos/${organizationId}`;
}

export function createLogoUploadRequest(organizationId: string) {
  const params = {
    allowed_formats: 'png,jpg,webp',
    overwrite: 'true',
    public_id: logoPublicId(organizationId),
    timestamp: String(Math.floor(Date.now() / 1000)),
    transformation: 'c_limit,h_512,w_512',
  };
  return {
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/upload`,
    fields: { ...params, api_key: env.CLOUDINARY_API_KEY, signature: sign(params) },
  };
}

/** Cloudinary signs its reply. Checking it proves that this upload happened, for this organisation. */
export function isGenuineLogoUpload(
  organizationId: string,
  version: number,
  signature: string
): boolean {
  const expected = Buffer.from(
    sign({ public_id: logoPublicId(organizationId), version: String(version) })
  );
  const received = Buffer.from(signature);
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

export function buildLogoUrl(organizationId: string, version: number): string {
  return `https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/image/upload/c_limit,f_auto,h_256,q_auto,w_256/v${version}/${logoPublicId(organizationId)}`;
}
