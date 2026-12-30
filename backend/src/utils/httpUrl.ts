import { z } from 'zod';

/** A web link. Plain z.url() also accepts "javascript:" links, which would run on our pages. */
export const httpUrl = z
  .string()
  .trim()
  .max(2000)
  .url()
  .refine((value) => /^https?:\/\//i.test(value), {
    message: 'Enter a link that starts with http:// or https://',
  });
