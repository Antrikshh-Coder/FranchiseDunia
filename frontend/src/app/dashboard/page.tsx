'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Bookmark,
  Building2,
  Calendar,
  CalendarDays,
  CalendarPlus,
  FileCheck2,
  Inbox,
  LayoutGrid,
  Loader2,
  LogOut,
  MessageSquare,
  Pause,
  Pencil,
  Play,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserCheck,
  Users,
  Video,
} from 'lucide-react';
import { MyEventsPanel } from '@/components/dashboard/MyEventsPanel';
import { OrganizationLogoControl } from '@/components/dashboard/OrganizationLogoControl';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CompanyLogo } from '@/components/ui/CompanyLogo';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { Dialog } from '@/components/ui/Dialog';
import { FilterPills } from '@/components/ui/FilterPills';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { useSignOut } from '@/lib/useSignOut';
import { ApiClientError, apiFetch } from '@/lib/api';
import { downloadIcs } from '@/lib/calendar';
import { isFeatureEnabled } from '@/lib/features';
import { formatFinancialRange, formatOpportunityTypeLabel } from '@/lib/formatters';
import { PUBLICATION_STATUS, canSubmitEvents, displayTitle, isDemoRecord } from '@/lib/listings';
import {
  formatSprintApiError,
  getLogoUploadStatus,
  listMyEvents,
  resendVerificationEmail,
  updateConnectionEnquiryStatus,
  updateOpportunityStatus,
  type EnquiryStatus,
  type EnquiryStatusHistoryEntry,
  type OwnEvent,
  type OwnerListingActionStatus,
} from '@/lib/sprintApi';

type DashboardTab =
  | 'overview'
  | 'listings'
  | 'my-events'
  | 'saved'
  | 'events'
  | 'connections'
  | 'messages'
  | 'verification';

interface OpportunityItem {
  _id: string;
  slug: string;
  title: string;
  summary: string;
  opportunityType: string;
  sector: string;
  country: string;
  city?: string;
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  status: string;
  verificationStatus: string;
  confidentialMode?: boolean;
  moderationReason?: string | null;
  isSampleSeed?: boolean;
  createdAt?: string;
}

interface SavedEventItem {
  _id: string;
  slug: string;
  title: string;
  city: string;
  country: string;
  format: string;
  startAt: string;
  endAt?: string;
  venueName?: string;
  ticketingType: string;
  status?: string;
  virtualJoinUrl?: string | null;
}

interface RegistrationItem {
  _id: string;
  passCode: string;
  status: string;
  ticketTier?: string;
  createdAt?: string;
  eventId?: SavedEventItem | null;
}

interface PopulatedUserRef {
  _id: string;
  fullName: string;
  email?: string;
  headline?: string;
}

interface PopulatedOpportunityRef {
  _id: string;
  slug: string;
  title: string;
  opportunityType: string;
  confidentialMode?: boolean;
}

interface ConnectionItem {
  _id: string;
  status: 'pending' | 'accepted' | 'declined' | 'blocked' | 'withdrawn';
  enquiryStatus?: EnquiryStatus | null;
  enquiryStatusHistory?: EnquiryStatusHistoryEntry[];
  statusHistory?: EnquiryStatusHistoryEntry[];
  introMessage: string;
  confidentialAccessGranted?: boolean;
  createdAt: string;
  senderId?: PopulatedUserRef | null;
  recipientId?: PopulatedUserRef | null;
  opportunityId?: PopulatedOpportunityRef | null;
}

interface ConversationItem {
  _id: string;
  participantIds: PopulatedUserRef[];
  opportunityId?: PopulatedOpportunityRef | null;
  lastMessageAt?: string;
  lastMessagePreview?: string;
}

interface MessageItem {
  _id: string;
  senderId: string | PopulatedUserRef;
  body: string;
  createdAt: string;
}

interface VerificationRequestItem {
  _id: string;
  targetType: 'organization' | 'opportunity';
  targetId: string;
  legalEntityName: string;
  registrationNumber: string;
  jurisdictionCountry: string;
  officialWebsite: string;
  status: 'pending' | 'pending_review' | 'verified' | 'rejected' | 'resubmission_required' | 'revoked';
  reviewNotes?: string;
  rejectionReason?: string;
  createdAt: string;
}

/** Matches the `status` enum in backend/src/models/connection.model.ts. */
const CONNECTION_STATUSES: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  accepted: { label: 'Accepted', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  declined: { label: 'Declined', className: 'bg-rose-50 text-rose-700 border-rose-200' },
  blocked: { label: 'Blocked', className: 'bg-slate-100 text-slate-700 border-slate-200' },
};

/** Separate enquiry workflow statuses (PRD Section 5). */
const ENQUIRY_STATUSES: Record<EnquiryStatus, { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-sky-50 text-sky-800 border-sky-200' },
  contacted: { label: 'Contacted', className: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  in_discussion: {
    label: 'In Discussion',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  converted: { label: 'Converted', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  closed: { label: 'Closed', className: 'bg-slate-100 text-slate-700 border-slate-200' },
};

const ENQUIRY_STATUS_KEYS: EnquiryStatus[] = [
  'new',
  'contacted',
  'in_discussion',
  'converted',
  'closed',
];

function EnquiryStatusBadge({ status }: { status: EnquiryStatus | string }) {
  const config = ENQUIRY_STATUSES[status as EnquiryStatus];
  return (
    <span
      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        config?.className ?? 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {config?.label ?? status.replace(/_/g, ' ')}
    </span>
  );
}

function getEnquiryHistory(conn: ConnectionItem): EnquiryStatusHistoryEntry[] {
  const entries = conn.enquiryStatusHistory ?? conn.statusHistory;
  return Array.isArray(entries) ? entries : [];
}

function buildEnquiryFilterOptions(items: ConnectionItem[]) {
  return [
    { value: 'all', label: 'All', count: items.length },
    ...ENQUIRY_STATUS_KEYS.map((key) => ({
      value: key,
      label: ENQUIRY_STATUSES[key].label,
      count: items.filter((item) => item.enquiryStatus === key).length,
    })),
  ];
}

function ConnectionStatusBadge({ status }: { status: string }) {
  const config = CONNECTION_STATUSES[status];
  return (
    <span
      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
        config?.className ?? 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {config?.label ?? status}
    </span>
  );
}

/** "All" plus every status that has at least one record. */
function buildStatusOptions(
  items: Array<{ status: string }>,
  labels: Record<string, { label: string }>,
) {
  return [
    { value: 'all', label: 'All', count: items.length },
    ...Object.entries(labels)
      .map(([value, { label }]) => ({
        value,
        label,
        count: items.filter((item) => item.status === value).length,
      }))
      .filter((option) => option.count > 0),
  ];
}

const VERIFICATION_BADGE_MAP: Record<string, string> = {
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  pending_review: 'bg-amber-50 text-amber-700 border-amber-200',
  resubmission_required: 'bg-orange-50 text-orange-700 border-orange-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  revoked: 'bg-rose-50 text-rose-700 border-rose-200',
  unverified: 'bg-slate-100 text-slate-600 border-slate-200',
};

const canManageListings = isFeatureEnabled('listingManagement');
const canSetEnquiryStatus = isFeatureEnabled('enquiryStatus');
const canVerifyEmail = isFeatureEnabled('emailVerification');

export default function DashboardPage() {
  const { user, organizations, token, loading: authLoading } = useAuth();
  const signOut = useSignOut();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [listingFilter, setListingFilter] = useState('all');
  const [incomingFilter, setIncomingFilter] = useState('all');
  const [outgoingFilter, setOutgoingFilter] = useState('all');
  const [incomingEnquiryFilter, setIncomingEnquiryFilter] = useState('all');
  const [outgoingEnquiryFilter, setOutgoingEnquiryFilter] = useState('all');
  const [updatingEnquiryId, setUpdatingEnquiryId] = useState<string | null>(null);

  const [myListings, setMyListings] = useState<OpportunityItem[]>([]);
  const [myEvents, setMyEvents] = useState<OwnEvent[]>([]);
  const [canUploadLogo, setCanUploadLogo] = useState(false);
  const [savedOpportunities, setSavedOpportunities] = useState<OpportunityItem[]>([]);
  const [savedEvents, setSavedEvents] = useState<SavedEventItem[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [incomingConnections, setIncomingConnections] = useState<ConnectionItem[]>([]);
  const [outgoingConnections, setOutgoingConnections] = useState<ConnectionItem[]>([]);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [messageDraft, setMessageDraft] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  const [verifications, setVerifications] = useState<VerificationRequestItem[]>([]);
  const [verifTargetType, setVerifTargetType] = useState<'organization' | 'opportunity'>('organization');
  const [verifTargetId, setVerifTargetId] = useState('');
  const [verifLegalName, setVerifLegalName] = useState('');
  const [verifRegNumber, setVerifRegNumber] = useState('');
  const [verifCountry, setVerifCountry] = useState('');
  const [verifWebsite, setVerifWebsite] = useState('https://');
  const [verifNotes, setVerifNotes] = useState('');
  const [submittingVerif, setSubmittingVerif] = useState(false);
  const [respondingId, setRespondingId] = useState<string | null>(null);
  const [listingActionId, setListingActionId] = useState<string | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<OpportunityItem | null>(null);
  const [resendingEmail, setResendingEmail] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const loadWorkspaceData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    setErrorBanner(null);

    try {
      const [
        mineRes,
        savedRes,
        rsvpRes,
        incomingRes,
        outgoingRes,
        convRes,
        verifRes,
        myEventsRes,
      ] = await Promise.all([
        apiFetch<{ items: OpportunityItem[] }>('/opportunities/mine', { token }),
        apiFetch<{ opportunities: OpportunityItem[]; events: SavedEventItem[]; total: number }>('/saved', { token }),
        apiFetch<{ registrations: RegistrationItem[] }>('/events/registrations/mine', { token }),
        apiFetch<{ items: ConnectionItem[] }>('/connections?direction=incoming', { token }),
        apiFetch<{ items: ConnectionItem[] }>('/connections?direction=outgoing', { token }),
        apiFetch<{ items: ConversationItem[] }>('/conversations', { token }),
        apiFetch<{ requests: VerificationRequestItem[] }>('/verifications/mine', { token }),
        listMyEvents(token),
      ]);

      setMyListings(mineRes.data.items);
      setSavedOpportunities(savedRes.data.opportunities);
      setSavedEvents(savedRes.data.events);
      setRegistrations(rsvpRes.data.registrations);
      setIncomingConnections(incomingRes.data.items);
      setOutgoingConnections(outgoingRes.data.items);
      setConversations(convRes.data.items);
      setVerifications(verifRes.data.requests);
      setMyEvents(myEventsRes.data.items);

      setSelectedConversationId((current) => current ?? convRes.data.items[0]?._id ?? null);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorBanner(err.message);
      } else {
        setErrorBanner('Could not load all workspace records right now. Please refresh shortly.');
      }
    } finally {
      setLoadingData(false);
    }
  }, [user, token]);

  useEffect(() => {
    if (user) {
      void loadWorkspaceData();
    }
  }, [user, loadWorkspaceData]);

  const hasOrganization = organizations.length > 0;
  useEffect(() => {
    if (!hasOrganization) return;
    getLogoUploadStatus(token)
      .then((res) => setCanUploadLogo(res.data.enabled))
      .catch(() => setCanUploadLogo(false));
  }, [hasOrganization, token]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  const handleResendVerification = async () => {
    setResendingEmail(true);
    try {
      await resendVerificationEmail(token);
      toast.success('Verification email sent. Check your inbox.');
      setResendCooldown(60);
    } catch (err) {
      toast.error(formatSprintApiError(err, 'Could not resend verification email.'));
    } finally {
      setResendingEmail(false);
    }
  };

  useEffect(() => {
    if (verifTargetType === 'organization' && organizations.length > 0 && !verifTargetId) {
      setVerifTargetId(organizations[0]._id);
      setVerifLegalName(organizations[0].name);
    } else if (verifTargetType === 'opportunity' && myListings.length > 0 && !verifTargetId) {
      setVerifTargetId(myListings[0]._id);
    }
  }, [verifTargetType, organizations, myListings, verifTargetId]);

  const latestConversation = useRef<string | null>(null);
  const loadMessages = useCallback(
    async (conversationId: string) => {
      if (!user) return;
      latestConversation.current = conversationId;
      setLoadingMessages(true);
      try {
        const res = await apiFetch<{ messages: MessageItem[] }>(
          `/conversations/${conversationId}/messages`,
          { token },
        );
        // A slow reply must not show one conversation's messages under another.
        if (latestConversation.current === conversationId) setMessages(res.data.messages);
      } catch (err) {
        if (err instanceof ApiClientError) {
          setErrorBanner(err.message);
        }
      } finally {
        setLoadingMessages(false);
      }
    },
    [user, token],
  );

  useEffect(() => {
    if (selectedConversationId && activeTab === 'messages') {
      void loadMessages(selectedConversationId);
    }
  }, [selectedConversationId, activeTab, loadMessages]);

  // Bring in new replies while a conversation is open, without showing the loading state.
  useEffect(() => {
    if (!selectedConversationId || activeTab !== 'messages') return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      apiFetch<{ messages: MessageItem[] }>(`/conversations/${selectedConversationId}/messages`, {
        token,
      })
        .then((res) => {
          if (latestConversation.current !== selectedConversationId) return;
          // Never drop a message that was sent while this request was on its way.
          setMessages((prev) => (res.data.messages.length > prev.length ? res.data.messages : prev));
        })
        .catch(() => {});
    }, 5000);
    return () => window.clearInterval(timer);
  }, [selectedConversationId, activeTab, token]);

  const handleListingStatusChange = async (
    item: OpportunityItem,
    nextStatus: OwnerListingActionStatus,
  ) => {
    setListingActionId(item._id);
    setErrorBanner(null);
    try {
      await updateOpportunityStatus(item._id, nextStatus, token);
      const actionLabel =
        nextStatus === 'paused'
          ? 'Listing paused.'
          : nextStatus === 'published'
            ? 'Listing resumed and live.'
            : 'Listing archived.';
      toast.success(actionLabel);
      setArchiveTarget(null);
      await loadWorkspaceData();
    } catch (err) {
      const message = formatSprintApiError(err, 'Could not update listing status.');
      setErrorBanner(message);
      toast.error(message);
    } finally {
      setListingActionId(null);
    }
  };

  const handleEnquiryStatusChange = async (conn: ConnectionItem, nextStatusRaw: string) => {
    if (!ENQUIRY_STATUS_KEYS.includes(nextStatusRaw as EnquiryStatus)) return;
    const nextStatus = nextStatusRaw as EnquiryStatus;
    if (conn.enquiryStatus === nextStatus) return;

    const previousIncoming = incomingConnections;
    setUpdatingEnquiryId(conn._id);
    setErrorBanner(null);

    try {
      const res = await updateConnectionEnquiryStatus(conn._id, nextStatus, token);
      const updated = res.data.connection;
      setIncomingConnections((prev) =>
        prev.map((item) =>
          item._id === conn._id
            ? {
                ...item,
                enquiryStatus: updated?.enquiryStatus ?? nextStatus,
                enquiryStatusHistory:
                  updated?.enquiryStatusHistory ?? item.enquiryStatusHistory,
                statusHistory: updated?.statusHistory ?? item.statusHistory,
              }
            : item
        )
      );
      toast.success(`Enquiry status updated to ${ENQUIRY_STATUSES[nextStatus].label}.`);
    } catch (err) {
      // Revert to the previous value on failure.
      setIncomingConnections(previousIncoming);
      const message = formatSprintApiError(err, 'Could not update enquiry status.');
      setErrorBanner(message);
      toast.error(message);
    } finally {
      setUpdatingEnquiryId(null);
    }
  };

  const handleConnectionDecision = async (
    connectionId: string,
    decision: 'accept' | 'decline',
    grantConfidentialAccess = false,
  ) => {
    setRespondingId(connectionId);
    setErrorBanner(null);
    try {
      const res = await apiFetch<{ connection: ConnectionItem; conversationId?: string }>(
        `/connections/${connectionId}/respond`,
        {
          method: 'POST',
          token,
          body: JSON.stringify({ decision, grantConfidentialAccess }),
        },
      );
      toast.success(
        decision === 'accept'
          ? 'Connection accepted and conversation thread ready.'
          : 'Connection request declined.',
      );
      await loadWorkspaceData();
      if (decision === 'accept' && res.data.conversationId) {
        setSelectedConversationId(res.data.conversationId);
        setActiveTab('messages');
      }
    } catch (err) {
      setErrorBanner(err instanceof ApiClientError ? err.message : 'Failed to respond to connection request.');
    } finally {
      setRespondingId(null);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedConversationId || !messageDraft.trim()) return;
    setSendingMessage(true);
    setErrorBanner(null);
    try {
      const res = await apiFetch<{ message: MessageItem }>(
        `/conversations/${selectedConversationId}/messages`,
        {
          method: 'POST',
          token,
          body: JSON.stringify({ body: messageDraft.trim() }),
        },
      );
      setMessages((prev) => [...prev, res.data.message]);
      setMessageDraft('');
    } catch (err) {
      setErrorBanner(err instanceof ApiClientError ? err.message : 'Could not send message.');
    } finally {
      setSendingMessage(false);
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifTargetId) {
      setErrorBanner('Please choose an organization or opportunity target to verify.');
      return;
    }
    setSubmittingVerif(true);
    setErrorBanner(null);
    try {
      await apiFetch<{ verificationRequest: VerificationRequestItem }>('/verifications', {
        method: 'POST',
        token,
        body: JSON.stringify({
          targetType: verifTargetType,
          targetId: verifTargetId,
          legalEntityName: verifLegalName.trim(),
          registrationNumber: verifRegNumber.trim(),
          jurisdictionCountry: verifCountry.trim(),
          officialWebsite: verifWebsite.trim(),
          supportingNotes: verifNotes.trim() || undefined,
        }),
      });
      toast.success('Verification dossier submitted to the FranchiseDunia review queue.');
      setVerifRegNumber('');
      setVerifNotes('');
      await loadWorkspaceData();
    } catch (err) {
      setErrorBanner(err instanceof ApiClientError ? err.message : 'Verification submission failed.');
    } finally {
      setSubmittingVerif(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center pt-24">
          <div className="flex items-center gap-3 text-slate-600 text-sm font-medium">
            <Loader2 className="w-5 h-5 animate-spin text-[#1c59df]" />
            Loading your FranchiseDunia workspace...
          </div>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 pt-28 pb-16">
          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-xl p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#1c59df] flex items-center justify-center mx-auto mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-[#0f2650]">Sign in to access your workspace</h1>
            <p className="mt-2 text-sm text-slate-600">
              Publish listings, respond to investor connections, view event passes, and submit business verification.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#1c59df] to-[#0d3b9e] text-white text-sm font-semibold shadow-sm"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="px-5 py-2.5 rounded-full border border-slate-300 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                Create Account
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const tabs: Array<{ id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { id: 'overview', label: 'Overview', icon: LayoutGrid },
    { id: 'listings', label: 'My Listings', icon: Building2, count: myListings.length },
    ...(canSubmitEvents(user.roles) || myEvents.length > 0
      ? [{ id: 'my-events' as const, label: 'My Events', icon: CalendarDays, count: myEvents.length }]
      : []),
    { id: 'saved', label: 'Saved', icon: Bookmark, count: savedOpportunities.length + savedEvents.length },
    { id: 'events', label: 'Event Passes', icon: Ticket, count: registrations.length },
    {
      id: 'connections',
      label: 'Connections',
      icon: Users,
      count: incomingConnections.filter((c) => c.status === 'pending').length || undefined,
    },
    { id: 'messages', label: 'Messages', icon: MessageSquare, count: conversations.length },
    { id: 'verification', label: 'Verification', icon: ShieldCheck, count: verifications.length },
  ];

  const byStatus = <T extends { status: string }>(items: T[], filter: string) =>
    filter === 'all' ? items : items.filter((item) => item.status === filter);
  const byEnquiryStatus = (items: ConnectionItem[], filter: string) =>
    filter === 'all' ? items : items.filter((item) => item.enquiryStatus === filter);
  const incomingHasEnquiryStatus = incomingConnections.some((c) => Boolean(c.enquiryStatus));
  const outgoingHasEnquiryStatus = outgoingConnections.some((c) => Boolean(c.enquiryStatus));
  const visibleListings = byStatus(myListings, listingFilter);
  const visibleIncoming = byEnquiryStatus(
    byStatus(incomingConnections, incomingFilter),
    incomingHasEnquiryStatus ? incomingEnquiryFilter : 'all',
  );
  const visibleOutgoing = byEnquiryStatus(
    byStatus(outgoingConnections, outgoingFilter),
    outgoingHasEnquiryStatus ? outgoingEnquiryFilter : 'all',
  );

  const pendingIncomingCount = incomingConnections.filter((c) => c.status === 'pending').length;

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-[#091c43] via-[#0d275a] to-[#133b84] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-sky-400/15 blur-3xl pointer-events-none" />
            <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-sky-200 mb-3">
                  <Sparkles className="w-3.5 h-3.5" />
                  Member Workspace · {user.roles.map((r) => r.replace(/_/g, ' ')).join(' · ')}
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Welcome back, {user.fullName}
                </h1>
                <p className="mt-1.5 text-sm text-sky-100/80 max-w-2xl">
                  {user.headline || 'Manage your opportunities, verified business credentials, event passes, and 1:1 deal conversations.'}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard/listings/new"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#0d275a] text-sm font-semibold shadow-md hover:bg-sky-50 transition"
                >
                  <Plus className="w-4 h-4" />
                  New Opportunity
                </Link>
                {user.roles.includes('admin') && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-100 text-sm font-semibold hover:bg-amber-400/30 transition"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Admin Queue
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-medium hover:bg-white/20 transition"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </div>
          </div>

          {/* Feedback Banners */}
          {canVerifyEmail && user.emailVerified === false && (
            <div
              role="status"
              className="mt-5 flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-950 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <p>
                  <strong className="font-semibold">Verify your email address.</strong> Check your inbox for the verification link to unlock full account security.
                </p>
              </div>
              <button
                type="button"
                disabled={resendingEmail || resendCooldown > 0}
                onClick={() => void handleResendVerification()}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-full border border-amber-400 bg-white px-4 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-60"
              >
                {resendingEmail && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend verification email'}
              </button>
            </div>
          )}

          {errorBanner && (
            <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center justify-between gap-4">
              <span>{errorBanner}</span>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="text-xs font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Tab Strip */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition border ${
                    isActive
                      ? 'bg-[#0f2650] text-white border-[#0f2650] shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Content Area */}
          {loadingData ? (
            <div className="mt-8 bg-white rounded-3xl border border-slate-200 p-12 flex items-center justify-center text-slate-500 text-sm gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-[#1c59df]" />
              Loading your FranchiseDunia workspace...
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {/* OVERVIEW TAB */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">My Opportunities</div>
                      <div className="mt-2 text-3xl font-bold text-[#0f2650]">{myListings.length}</div>
                      <p className="mt-1 text-xs text-slate-500">Published or draft listings owned by your account</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pending Requests</div>
                      <div className="mt-2 text-3xl font-bold text-[#1c59df]">{pendingIncomingCount}</div>
                      <p className="mt-1 text-xs text-slate-500">Incoming introductions awaiting your decision</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Threads</div>
                      <div className="mt-2 text-3xl font-bold text-[#0f2650]">{conversations.length}</div>
                      <p className="mt-1 text-xs text-slate-500">1:1 conversations unlocked via accepted requests</p>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Event Passes</div>
                      <div className="mt-2 text-3xl font-bold text-emerald-600">{registrations.length}</div>
                      <p className="mt-1 text-xs text-slate-500">Confirmed free RSVP passes with pass codes</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Profile Card */}
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-[#0f2650] flex items-center gap-2">
                          <UserCheck className="w-5 h-5 text-[#1c59df]" />
                          Account Profile
                        </h2>
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-[#1c59df]">
                          Free Membership
                        </span>
                      </div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <dt className="text-slate-500 text-xs uppercase font-semibold">Full Name</dt>
                          <dd className="text-slate-900 font-medium mt-0.5">{user.fullName}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500 text-xs uppercase font-semibold">Email</dt>
                          <dd className="text-slate-900 font-medium mt-0.5">{user.email}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500 text-xs uppercase font-semibold">Country</dt>
                          <dd className="text-slate-900 font-medium mt-0.5">{user.country || 'Not specified'}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500 text-xs uppercase font-semibold">Roles</dt>
                          <dd className="text-slate-900 font-medium mt-0.5 capitalize">
                            {user.roles.map((r) => r.replace(/_/g, ' ')).join(', ')}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Organizations Card */}
                    <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-bold text-[#0f2650] flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-[#1c59df]" />
                          Linked Organizations
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('verification')}
                          className="text-xs font-semibold text-[#1c59df] hover:underline"
                        >
                          Verify Entity →
                        </button>
                      </div>
                      {organizations.length === 0 ? (
                        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-sm text-slate-600">
                          No organization profile linked yet. Creating a listing or registering as a Franchise Brand / Business Owner creates an organization automatically.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {organizations.map((org) => (
                            <div
                              key={org._id}
                              className="rounded-2xl border border-slate-200 p-4 flex flex-wrap items-start justify-between gap-4"
                            >
                              <CompanyLogo name={org.name} organizationSlug={org.slug} logoUrl={org.logoUrl} />
                              <div className="min-w-0 flex-1">
                                <div className="font-semibold text-slate-900">{displayTitle(org.name)}</div>
                                <div className="text-xs text-slate-500 capitalize">
                                  {org.entityType.replace(/_/g, ' ')} · /{org.slug}
                                </div>
                                <OrganizationLogoControl organization={org} canUpload={canUploadLogo} />
                              </div>
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-semibold border capitalize ${
                                  VERIFICATION_BADGE_MAP[org.verificationStatus] || VERIFICATION_BADGE_MAP.unverified
                                }`}
                              >
                                {org.verificationStatus.replace(/_/g, ' ')}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* MY LISTINGS TAB */}
              {activeTab === 'listings' && (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-[#0f2650]">My Opportunities</h2>
                      <p className="text-sm text-slate-500">
                        Only listings marked Live are visible to the public. Verification is a separate review of your legal documents.
                      </p>
                    </div>
                    <Link
                      href="/dashboard/listings/new"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1c59df] text-white text-sm font-semibold hover:bg-[#1447b8] transition"
                    >
                      <Plus className="w-4 h-4" />
                      Create Opportunity
                    </Link>
                  </div>

                  {myListings.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                      <p className="text-sm text-slate-600 mb-4">You have not created any opportunities yet.</p>
                      <Link
                        href="/dashboard/listings/new"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0f2650] text-white text-sm font-semibold"
                      >
                        Publish Your First Opportunity
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      <FilterPills
                        label="Filter listings by status"
                        options={buildStatusOptions(myListings, PUBLICATION_STATUS)}
                        value={listingFilter}
                        onChange={setListingFilter}
                      />
                      {visibleListings.length === 0 && (
                        <p className="text-sm text-slate-500">No listings have this status.</p>
                      )}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {visibleListings.map((item) => (
                          <div
                            key={item._id}
                            className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between gap-4 hover:border-blue-300 transition"
                          >
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-[#1c59df]">
                                  {formatOpportunityTypeLabel(item.opportunityType)} · {item.sector}
                                </span>
                                <StatusBadge status={item.status} />
                              </div>
                              <div className="mb-2 flex flex-wrap items-center gap-2">
                                {isDemoRecord(item) && <DemoBadge />}
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
                                    VERIFICATION_BADGE_MAP[item.verificationStatus] || VERIFICATION_BADGE_MAP.unverified
                                  }`}
                                >
                                  {item.verificationStatus.replace(/_/g, ' ')}
                                </span>
                              </div>
                              <h3 className="text-lg font-bold text-[#0f2650]">{displayTitle(item.title)}</h3>
                              <p className="mt-1 text-sm text-slate-600 line-clamp-2">{item.summary}</p>
                              {item.moderationReason && (
                                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                                  <div className="flex items-start gap-2">
                                    <AlertTriangle
                                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                                      aria-hidden="true"
                                    />
                                    <div>
                                      <p className="font-semibold">Moderation note</p>
                                      <p className="mt-0.5 text-sm">{item.moderationReason}</p>
                                      {canManageListings && item.status !== 'archived' && (
                                        <Link
                                          href={`/dashboard/listings/${item._id}/edit`}
                                          className="mt-1.5 inline-block text-xs font-semibold text-navy-900 underline"
                                        >
                                          Edit and resubmit
                                        </Link>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>

                            <div className="space-y-3 border-t border-slate-100 pt-3">
                              <div className="flex items-center justify-between text-xs text-slate-500">
                                <div>
                                  <span className="font-semibold text-slate-800">
                                    {formatFinancialRange(item.financialMinMinor, item.financialMaxMinor, item.currency)}
                                  </span>
                                  <span className="mx-2">·</span>
                                  <span>
                                    {item.city ? `${item.city}, ` : ''}
                                    {item.country}
                                  </span>
                                </div>
                                {item.status === 'published' && (
                                  <Link
                                    href={`/opportunities/${item.slug}`}
                                    className="inline-flex min-h-[40px] shrink-0 items-center whitespace-nowrap pl-3 font-semibold text-[#1c59df] hover:underline"
                                  >
                                    View →
                                  </Link>
                                )}
                              </div>

                              {canManageListings && item.status !== 'archived' && (
                                <div className="flex flex-wrap items-center gap-2">
                                  <Link
                                    href={`/dashboard/listings/${item._id}/edit`}
                                    aria-disabled={listingActionId === item._id}
                                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-slate-400 ${
                                      listingActionId === item._id ? 'pointer-events-none opacity-50' : ''
                                    }`}
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                    Edit
                                  </Link>

                                  {item.status === 'published' && (
                                    <button
                                      type="button"
                                      disabled={listingActionId === item._id}
                                      onClick={() => void handleListingStatusChange(item, 'paused')}
                                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-sky-900 transition hover:border-sky-300 disabled:opacity-50"
                                    >
                                      {listingActionId === item._id ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                      ) : (
                                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                                      )}
                                      Pause
                                    </button>
                                  )}

                                  {item.status === 'paused' && (
                                    <button
                                      type="button"
                                      disabled={listingActionId === item._id}
                                      onClick={() => void handleListingStatusChange(item, 'published')}
                                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 transition hover:border-emerald-300 disabled:opacity-50"
                                    >
                                      {listingActionId === item._id ? (
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                      ) : (
                                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                                      )}
                                      Resume
                                    </button>
                                  )}

                                  <button
                                    type="button"
                                    disabled={listingActionId === item._id}
                                    onClick={() => setArchiveTarget(item)}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-800 transition hover:border-rose-300 disabled:opacity-50"
                                  >
                                    <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                                    Archive
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'my-events' && <MyEventsPanel events={myEvents} />}

              {/* SAVED TAB */}
              {activeTab === 'saved' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-[#0f2650] mb-4">Saved Opportunities ({savedOpportunities.length})</h2>
                    {savedOpportunities.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No bookmarked opportunities yet. Browse{' '}
                        <Link href="/explore" className="text-[#1c59df] font-semibold underline">
                          Explore
                        </Link>{' '}
                        to save listings for comparison.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {savedOpportunities.map((opp) => (
                          <Link
                            key={opp._id}
                            href={`/opportunities/${opp.slug}`}
                            className="block rounded-2xl border border-slate-200 p-4 hover:border-blue-300 transition"
                          >
                            <div className="text-xs font-semibold text-[#1c59df] uppercase">
                              {formatOpportunityTypeLabel(opp.opportunityType)}
                            </div>
                            <div className="font-bold text-slate-900 mt-0.5">{displayTitle(opp.title)}</div>
                            <div className="text-xs text-slate-500 mt-1">
                              {formatFinancialRange(opp.financialMinMinor, opp.financialMaxMinor, opp.currency)} · {opp.country}
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-[#0f2650] mb-4">Saved Events ({savedEvents.length})</h2>
                    {savedEvents.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No saved exhibitions or summits yet. Visit{' '}
                        <Link href="/events" className="text-[#1c59df] font-semibold underline">
                          Events
                        </Link>{' '}
                        to track upcoming summits.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {savedEvents.map((evt) => (
                          <Link
                            key={evt._id}
                            href={`/events?event=${encodeURIComponent(evt.slug)}`}
                            className="block rounded-2xl border border-slate-200 p-4 hover:border-blue-300 transition"
                          >
                            <div className="font-bold text-slate-900">{displayTitle(evt.title)}</div>
                            <div className="text-xs text-slate-500 mt-1">
                              {evt.city}, {evt.country} · {new Date(evt.startAt).toLocaleDateString()}
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* EVENT PASSES TAB */}
              {activeTab === 'events' && (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div>
                      <h2 className="text-xl font-bold text-[#0f2650]">Confirmed Event Registrations & Passes</h2>
                      <p className="text-sm text-slate-500">Present your pass code at in-person check-in or virtual lobby.</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-4">
                      <Link href="/events" className="inline-flex min-h-[40px] items-center text-sm font-semibold text-[#1c59df] hover:underline">
                        Browse All Events →
                      </Link>
                      <Link
                        href="/dashboard/events/new"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1c59df] text-white text-sm font-semibold hover:bg-[#1447b8] transition"
                      >
                        <Plus className="w-4 h-4" />
                        Submit an Event
                      </Link>
                    </div>
                  </div>

                  {registrations.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-600">
                      No event RSVPs yet. Register for free global exhibitions on the{' '}
                      <Link href="/events" className="text-[#1c59df] font-semibold underline">
                        Events page
                      </Link>
                      .
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {registrations.map((reg) => (
                        <div
                          key={reg._id}
                          className="rounded-2xl border border-slate-200 p-5 bg-gradient-to-br from-slate-50 to-white flex flex-col justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                                <Ticket className="w-3.5 h-3.5" />
                                {reg.status.toUpperCase()}
                              </span>
                              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0f2650] text-white">
                                {reg.passCode}
                              </span>
                            </div>
                            <h3 className="mt-3 text-lg font-bold text-[#0f2650]">
                              {reg.eventId ? displayTitle(reg.eventId.title) : 'FranchiseDunia Event Pass'}
                            </h3>
                            {reg.eventId && (
                              <div className="mt-1.5 text-xs text-slate-600 flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                                {new Date(reg.eventId.startAt).toLocaleDateString()} · {reg.eventId.city}, {reg.eventId.country}
                              </div>
                            )}
                          </div>
                          {reg.eventId?.status && reg.eventId.status !== 'published' && (
                            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                              {reg.eventId.status === 'cancelled'
                                ? 'This event was cancelled.'
                                : 'The organiser changed this event. It is not live right now, so check again before you go.'}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            {reg.eventId?.virtualJoinUrl && (
                              <a
                                href={reg.eventId.virtualJoinUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#1c59df] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1447b8]"
                              >
                                <Video className="w-3.5 h-3.5" aria-hidden="true" />
                                Join online
                              </a>
                            )}
                            {reg.eventId && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (reg.eventId) {
                                    downloadIcs({
                                      ...reg.eventId,
                                      title: displayTitle(reg.eventId.title),
                                    });
                                  }
                                }}
                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 px-4 min-h-[40px] py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                              >
                                <CalendarPlus className="w-3.5 h-3.5" />
                                Add to calendar
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CONNECTIONS TAB */}
              {activeTab === 'connections' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Incoming */}
                  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-[#0f2650] mb-4 flex items-center gap-2">
                      <Inbox className="w-5 h-5 text-[#1c59df]" />
                      Incoming Requests ({incomingConnections.length})
                    </h2>
                    {incomingConnections.length === 0 ? (
                      <p className="text-sm text-slate-500">No incoming connection requests yet.</p>
                    ) : (
                      <div className="space-y-4">
                        <FilterPills
                          label="Filter incoming requests by connection status"
                          options={buildStatusOptions(incomingConnections, CONNECTION_STATUSES)}
                          value={incomingFilter}
                          onChange={setIncomingFilter}
                        />
                        {incomingHasEnquiryStatus && (
                          <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-slate-600">Enquiry status</p>
                            <FilterPills
                              label="Filter incoming requests by enquiry status"
                              options={buildEnquiryFilterOptions(incomingConnections)}
                              value={incomingEnquiryFilter}
                              onChange={setIncomingEnquiryFilter}
                            />
                          </div>
                        )}
                        {visibleIncoming.length === 0 && (
                          <p className="text-sm text-slate-500">No requests match the selected filters.</p>
                        )}
                        {visibleIncoming.map((conn) => {
                          const history = getEnquiryHistory(conn);
                          const selectId = `enquiry-status-${conn._id}`;
                          return (
                            <div key={conn._id} className="rounded-2xl border border-slate-200 p-4 space-y-3">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div>
                                  <div className="font-bold text-slate-900">
                                    {conn.senderId?.fullName || 'Prospective Partner'}
                                  </div>
                                  <div className="text-xs text-slate-500">
                                    {conn.senderId?.headline || conn.senderId?.email || 'Member'}
                                  </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <ConnectionStatusBadge status={conn.status} />
                                  {conn.enquiryStatus && (
                                    <EnquiryStatusBadge status={conn.enquiryStatus} />
                                  )}
                                </div>
                              </div>

                              {conn.opportunityId && (
                                <div className="text-xs font-medium text-[#1c59df]">
                                  Regarding: {displayTitle(conn.opportunityId.title)}
                                </div>
                              )}
                              <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3 border border-slate-100">
                                {conn.introMessage}
                              </p>

                              {canSetEnquiryStatus && (
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                  <label
                                    htmlFor={selectId}
                                    className="text-xs font-semibold text-slate-700"
                                  >
                                    Enquiry status
                                  </label>
                                  <select
                                    id={selectId}
                                    value={conn.enquiryStatus ?? ''}
                                    disabled={updatingEnquiryId === conn._id}
                                    onChange={(e) =>
                                      void handleEnquiryStatusChange(conn, e.target.value)
                                    }
                                    className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy-900 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30 disabled:opacity-60"
                                  >
                                    <option value="" disabled={Boolean(conn.enquiryStatus)}>
                                      Not set
                                    </option>
                                    {ENQUIRY_STATUS_KEYS.map((key) => (
                                      <option key={key} value={key}>
                                        {ENQUIRY_STATUSES[key].label}
                                      </option>
                                    ))}
                                  </select>
                                  {updatingEnquiryId === conn._id && (
                                    <Loader2
                                      className="h-4 w-4 animate-spin text-royal-600"
                                      aria-label="Saving enquiry status"
                                    />
                                  )}
                                </div>
                              )}

                              {history.length > 0 && (
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                  <p className="text-xs font-semibold text-slate-700">
                                    Status history
                                  </p>
                                  <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                                    {history.map((entry, idx) => {
                                      const ts = entry.changedAt ?? entry.updatedAt ?? entry.createdAt;
                                      const label =
                                        ENQUIRY_STATUSES[entry.status as EnquiryStatus]?.label ??
                                        entry.status.replace(/_/g, ' ');
                                      return (
                                        <li
                                          key={`${conn._id}-hist-${idx}`}
                                          className="flex items-center justify-between gap-2"
                                        >
                                          <span className="font-medium text-navy-900">{label}</span>
                                          <span className="text-slate-500">
                                            {ts ? new Date(ts).toLocaleDateString() : '—'}
                                          </span>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </div>
                              )}

                              {conn.status === 'pending' && (
                                <div className="flex flex-wrap gap-2 pt-1">
                                  <button
                                    type="button"
                                    disabled={respondingId === conn._id}
                                    onClick={() => void handleConnectionDecision(conn._id, 'accept', false)}
                                    className="min-h-[40px] px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                                  >
                                    Accept & Open Chat
                                  </button>
                                  {conn.opportunityId?.confidentialMode && (
                                    <button
                                      type="button"
                                      disabled={respondingId === conn._id}
                                      onClick={() => void handleConnectionDecision(conn._id, 'accept', true)}
                                      className="min-h-[40px] px-4 py-2 rounded-full border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs font-semibold hover:border-emerald-500 disabled:opacity-50"
                                    >
                                      Accept & Share Confidential Details
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    disabled={respondingId === conn._id}
                                    onClick={() => void handleConnectionDecision(conn._id, 'decline', false)}
                                    className="min-h-[40px] px-4 py-2 rounded-full border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 disabled:opacity-50"
                                  >
                                    Decline
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Outgoing */}
                  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-[#0f2650] mb-4 flex items-center gap-2">
                      <Send className="w-5 h-5 text-[#1c59df]" />
                      Outgoing Introductions ({outgoingConnections.length})
                    </h2>
                    {outgoingConnections.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        You have not sent any connection requests yet. Explore verified listings to request an introduction.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        <FilterPills
                          label="Filter outgoing requests by connection status"
                          options={buildStatusOptions(outgoingConnections, CONNECTION_STATUSES)}
                          value={outgoingFilter}
                          onChange={setOutgoingFilter}
                        />
                        {outgoingHasEnquiryStatus && (
                          <div className="space-y-1.5">
                            <p className="text-xs font-semibold text-slate-600">Enquiry status</p>
                            <FilterPills
                              label="Filter outgoing requests by enquiry status"
                              options={buildEnquiryFilterOptions(outgoingConnections)}
                              value={outgoingEnquiryFilter}
                              onChange={setOutgoingEnquiryFilter}
                            />
                          </div>
                        )}
                        {visibleOutgoing.length === 0 && (
                          <p className="text-sm text-slate-500">No requests match the selected filters.</p>
                        )}
                        {visibleOutgoing.map((conn) => {
                          const history = getEnquiryHistory(conn);
                          return (
                            <div key={conn._id} className="rounded-2xl border border-slate-200 p-4 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="font-bold text-slate-900">
                                  To: {conn.recipientId?.fullName || 'Listing Owner'}
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <ConnectionStatusBadge status={conn.status} />
                                  {conn.enquiryStatus && (
                                    <EnquiryStatusBadge status={conn.enquiryStatus} />
                                  )}
                                </div>
                              </div>
                              {conn.opportunityId && (
                                <Link
                                  href={`/opportunities/${conn.opportunityId.slug}`}
                                  className="block text-xs font-semibold text-[#1c59df] hover:underline"
                                >
                                  {displayTitle(conn.opportunityId.title)}
                                </Link>
                              )}
                              <p className="text-sm text-slate-600">{conn.introMessage}</p>
                              {history.length > 0 && (
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                  <p className="text-xs font-semibold text-slate-700">
                                    Status history
                                  </p>
                                  <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                                    {history.map((entry, idx) => {
                                      const ts = entry.changedAt ?? entry.updatedAt ?? entry.createdAt;
                                      const label =
                                        ENQUIRY_STATUSES[entry.status as EnquiryStatus]?.label ??
                                        entry.status.replace(/_/g, ' ');
                                      return (
                                        <li
                                          key={`${conn._id}-out-hist-${idx}`}
                                          className="flex items-center justify-between gap-2"
                                        >
                                          <span className="font-medium text-navy-900">{label}</span>
                                          <span className="text-slate-500">
                                            {ts ? new Date(ts).toLocaleDateString() : '—'}
                                          </span>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* MESSAGES TAB */}
              {activeTab === 'messages' && (
                <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-3 min-h-[460px]">
                  <div className="border-b md:border-b-0 md:border-r border-slate-200 p-4 space-y-2">
                    <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 px-2 pb-2">
                      Conversations ({conversations.length})
                    </h2>
                    {conversations.length === 0 ? (
                      <p className="text-sm text-slate-500 px-2">
                        Conversations unlock automatically when a connection request is accepted.
                      </p>
                    ) : (
                      conversations.map((conv) => {
                        const otherParticipants = conv.participantIds
                          .filter((p) => p._id !== user.id)
                          .map((p) => p.fullName)
                          .join(', ');
                        const isSelected = conv._id === selectedConversationId;
                        return (
                          <button
                            key={conv._id}
                            type="button"
                            onClick={() => setSelectedConversationId(conv._id)}
                            className={`w-full text-left rounded-2xl p-3 border transition ${
                              isSelected
                                ? 'bg-blue-50 border-blue-200'
                                : 'bg-white border-transparent hover:bg-slate-50'
                            }`}
                          >
                            <div className="font-semibold text-sm text-[#0f2650] truncate">
                              {otherParticipants || 'Direct Deal Thread'}
                            </div>
                            {conv.opportunityId && (
                              <div className="text-xs text-[#1c59df] truncate">{displayTitle(conv.opportunityId.title)}</div>
                            )}
                            {conv.lastMessagePreview && (
                              <div className="text-xs text-slate-500 truncate mt-1">{conv.lastMessagePreview}</div>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div className="md:col-span-2 flex flex-col justify-between p-4 sm:p-6">
                    {!selectedConversationId ? (
                      <div className="flex-1 flex items-center justify-center text-sm text-slate-500">
                        Select a conversation thread to start messaging.
                      </div>
                    ) : (
                      <>
                        <div className="flex-1 space-y-3 overflow-y-auto max-h-[360px] pr-2">
                          {loadingMessages ? (
                            <div className="flex items-center gap-2 text-sm text-slate-500">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Loading messages...
                            </div>
                          ) : messages.length === 0 ? (
                            <p className="text-sm text-slate-500">
                              Thread initialized. Send your first message below.
                            </p>
                          ) : (
                            messages.map((msg) => {
                              const senderId =
                                typeof msg.senderId === 'string' ? msg.senderId : msg.senderId?._id;
                              const isMine = senderId === user.id;
                              return (
                                <div
                                  key={msg._id}
                                  className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                                >
                                  <div
                                    className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                                      isMine
                                        ? 'bg-[#1c59df] text-white'
                                        : 'bg-slate-100 text-slate-800 border border-slate-200'
                                    }`}
                                  >
                                    <div>{msg.body}</div>
                                    <div
                                      className={`mt-1 text-xs ${
                                        isMine ? 'text-sky-100' : 'text-slate-500'
                                      }`}
                                    >
                                      {new Date(msg.createdAt).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        <form onSubmit={handleSendMessage} className="mt-4 pt-4 border-t border-slate-200 flex gap-2">
                          <label htmlFor="message-draft" className="sr-only">
                            Message
                          </label>
                          <input
                            id="message-draft"
                            type="text"
                            value={messageDraft}
                            onChange={(e) => setMessageDraft(e.target.value)}
                            placeholder="Write a message about terms, documents, or meeting times..."
                            className="min-h-[40px] flex-1 min-w-0 rounded-full border border-slate-300 px-4 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1c59df]"
                          />
                          <button
                            type="submit"
                            disabled={sendingMessage || !messageDraft.trim()}
                            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 px-5 py-2 rounded-full bg-[#0f2650] text-white text-sm font-semibold hover:bg-[#163670] disabled:opacity-50"
                          >
                            {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                            Send
                          </button>
                        </form>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* VERIFICATION TAB */}
              {activeTab === 'verification' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-[#0f2650] flex items-center gap-2 mb-2">
                      <FileCheck2 className="w-5 h-5 text-[#1c59df]" />
                      Submit Business Verification
                    </h2>
                    <p className="text-sm text-slate-500 mb-5">
                      Verified status is reviewed independently by FranchiseDunia moderators and cannot be bought through subscriptions.
                    </p>

                    <form onSubmit={handleVerificationSubmit} className="space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                          <span className="text-xs font-semibold text-slate-600 uppercase">Target Type</span>
                          <select
                            value={verifTargetType}
                            onChange={(e) => {
                              const nextType = e.target.value as 'organization' | 'opportunity';
                              setVerifTargetType(nextType);
                              setVerifTargetId('');
                              setVerifLegalName('');
                            }}
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                          >
                            <option value="organization">Organization</option>
                            <option value="opportunity">Opportunity Listing</option>
                          </select>
                        </label>
                        <label className="block">
                          <span className="text-xs font-semibold text-slate-600 uppercase">Select Record</span>
                          <select
                            value={verifTargetId}
                            onChange={(e) => {
                              const id = e.target.value;
                              setVerifTargetId(id);
                              // Each record has its own legal name, so never keep the previous one.
                              setVerifLegalName(organizations.find((org) => org._id === id)?.name ?? '');
                            }}
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
                            required
                          >
                            <option value="">Choose record...</option>
                            {verifTargetType === 'organization'
                              ? organizations.map((org) => (
                                  <option key={org._id} value={org._id}>
                                    {displayTitle(org.name)} ({org.verificationStatus})
                                  </option>
                                ))
                              : myListings.map((opp) => (
                                  <option key={opp._id} value={opp._id}>
                                    {displayTitle(opp.title)} ({opp.verificationStatus})
                                  </option>
                                ))}
                          </select>
                        </label>
                      </div>

                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600 uppercase">Registered Legal Entity Name</span>
                        <input
                          type="text"
                          required
                          value={verifLegalName}
                          onChange={(e) => setVerifLegalName(e.target.value)}
                          placeholder="e.g., NordRoast Coffee Holdings Ltd"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </label>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="block">
                          <span className="text-xs font-semibold text-slate-600 uppercase">Registration / CIN / EIN</span>
                          <input
                            type="text"
                            required
                            value={verifRegNumber}
                            onChange={(e) => setVerifRegNumber(e.target.value)}
                            placeholder="e.g., UK-CO-9948120"
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                          />
                        </label>
                        <label className="block">
                          <span className="text-xs font-semibold text-slate-600 uppercase">Jurisdiction Country</span>
                          <input
                            type="text"
                            required
                            value={verifCountry}
                            onChange={(e) => setVerifCountry(e.target.value)}
                            placeholder="e.g., United Kingdom"
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                          />
                        </label>
                      </div>

                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600 uppercase">Official Corporate Website</span>
                        <input
                          type="url"
                          required
                          value={verifWebsite}
                          onChange={(e) => setVerifWebsite(e.target.value)}
                          placeholder="https://example.com"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </label>

                      <label className="block">
                        <span className="text-xs font-semibold text-slate-600 uppercase">Supporting Compliance Notes</span>
                        <textarea
                          rows={3}
                          value={verifNotes}
                          onChange={(e) => setVerifNotes(e.target.value)}
                          placeholder="Optional registry links, corporate filing references, or signatory details..."
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                        />
                      </label>

                      <button
                        type="submit"
                        disabled={submittingVerif}
                        className="w-full py-3 rounded-full bg-gradient-to-r from-[#1c59df] to-[#0d3b9e] text-white text-sm font-semibold shadow-md hover:opacity-95 disabled:opacity-50"
                      >
                        {submittingVerif ? 'Submitting Verification Dossier...' : 'Submit for Admin Review'}
                      </button>
                    </form>
                  </div>

                  <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-[#0f2650] mb-4">My Verification History ({verifications.length})</h2>
                    {verifications.length === 0 ? (
                      <p className="text-sm text-slate-500">
                        No verification submissions yet. Submit legal registration details on the left to earn the Verified Business badge.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {verifications.map((req) => (
                          <div key={req._id} className="rounded-2xl border border-slate-200 p-4 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div className="font-bold text-slate-900">{req.legalEntityName}</div>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
                                  VERIFICATION_BADGE_MAP[req.status] || VERIFICATION_BADGE_MAP.unverified
                                }`}
                              >
                                {req.status.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <div className="text-xs text-slate-500">
                              Reg: {req.registrationNumber} · {req.jurisdictionCountry} · {req.targetType}
                            </div>
                            {req.reviewNotes && (
                              <div className="text-xs text-emerald-700 bg-emerald-50 rounded-lg p-2">
                                Review note: {req.reviewNotes}
                              </div>
                            )}
                            {req.rejectionReason && (
                              <div className="text-xs text-rose-700 bg-rose-50 rounded-lg p-2">
                                Reason: {req.rejectionReason}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Dialog
        open={Boolean(archiveTarget)}
        onClose={() => {
          if (!listingActionId) setArchiveTarget(null);
        }}
        title="Archive listing?"
        description="This listing will leave the marketplace and can no longer be edited."
        busy={Boolean(archiveTarget && listingActionId === archiveTarget._id)}
      >
        {archiveTarget && (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-navy-900">
                {displayTitle(archiveTarget.title)}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {formatOpportunityTypeLabel(archiveTarget.opportunityType)} ·{' '}
                {archiveTarget.city ? `${archiveTarget.city}, ` : ''}
                {archiveTarget.country}
              </p>
            </div>
            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                disabled={listingActionId === archiveTarget._id}
                onClick={() => setArchiveTarget(null)}
                className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={listingActionId === archiveTarget._id}
                onClick={() => void handleListingStatusChange(archiveTarget, 'archived')}
                className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {listingActionId === archiveTarget._id && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                Archive listing
              </button>
            </div>
          </div>
        )}
      </Dialog>

      <Footer />
    </div>
  );
}
