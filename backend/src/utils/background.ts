import { waitUntil } from '@vercel/functions';

/**
 * Work that goes on after the reply is sent. Vercel pauses the server between requests, so it has
 * to be told to wait. On a normal server this changes nothing. Handle errors in `task` itself.
 */
export function runInBackground(task: Promise<void>): void {
  waitUntil(task);
}
