import { env } from '../config/env';
import { logger } from '../config/logger';
import { UserModel } from '../models';
import { sendEmail, type EmailMessage } from './email.service';

/**
 * Emails about activity on the site. None of them name the other person's email address or
 * any confidential detail: the reader signs in to see those.
 */

type UserId = { toString(): string };
type ModerationDecision = 'approve' | 'reject' | 'request_changes';

const dashboardAction = { label: 'Open your dashboard', url: `${env.webAppUrl}/dashboard` };

function notifyUser(userId: UserId, message: Omit<EmailMessage, 'to'>): void {
  if (env.emailMode === 'off') return;
  void UserModel.findOne({ _id: userId.toString(), accountStatus: 'active' })
    .select('email')
    .then((user) => {
      if (user) sendEmail({ ...message, to: user.email });
    })
    .catch((err: unknown) => {
      logger.error(
        { reason: err instanceof Error ? err.message : 'unknown' },
        'Could not look up who to email'
      );
    });
}

function about(listingTitle: string | null): string {
  return listingTitle ? ` about "${listingTitle}"` : '';
}

export function notifyNewEnquiry(ownerId: UserId, senderName: string, listingTitle: string | null): void {
  notifyUser(ownerId, {
    subject: 'You have a new enquiry',
    paragraphs: [
      `${senderName} sent you an enquiry${about(listingTitle)}.`,
      'Sign in to read the message and reply.',
    ],
    action: dashboardAction,
  });
}

export function notifyEnquiryAnswered(
  senderId: UserId,
  accepted: boolean,
  listingTitle: string | null
): void {
  notifyUser(senderId, {
    subject: accepted ? 'Your enquiry was accepted' : 'Your enquiry was declined',
    paragraphs: [
      accepted
        ? `Your enquiry${about(listingTitle)} was accepted. You can now send messages.`
        : `Your enquiry${about(listingTitle)} was declined.`,
    ],
    action: dashboardAction,
  });
}

const ENQUIRY_LABELS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  in_discussion: 'In discussion',
  converted: 'Converted',
  closed: 'Closed',
};

export function notifyEnquiryStatus(
  senderId: UserId,
  status: string,
  listingTitle: string | null
): void {
  notifyUser(senderId, {
    subject: 'Your enquiry has a new status',
    paragraphs: [`Your enquiry${about(listingTitle)} is now: ${ENQUIRY_LABELS[status] ?? status}.`],
    action: dashboardAction,
  });
}

export function notifyModerationDecision(
  ownerId: UserId,
  kind: 'listing' | 'event',
  title: string,
  decision: ModerationDecision,
  reason: string | null
): void {
  const outcome = {
    approve: { subject: `Your ${kind} is live`, text: `"${title}" was approved and is now live.` },
    reject: { subject: `Your ${kind} was not approved`, text: `"${title}" was not approved.` },
    request_changes: {
      subject: `Your ${kind} needs changes`,
      text: `"${title}" needs some changes before it can go live.`,
    },
  }[decision];

  notifyUser(ownerId, {
    subject: outcome.subject,
    paragraphs: reason ? [outcome.text, `Note from our team: ${reason}`] : [outcome.text],
    action: dashboardAction,
  });
}
