'use client';

import { ImageUp, Loader2, Trash2 } from 'lucide-react';
import { useId, useRef, useState, type ChangeEvent } from 'react';
import { useAuth, type AuthOrganization } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ApiClientError } from '@/lib/api';
import { removeOrganizationLogo, uploadOrganizationLogo } from '@/lib/sprintApi';

const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_BYTES = 2 * 1024 * 1024;

const BUTTON_CLASS =
  'inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-slate-400 disabled:opacity-50';

export function OrganizationLogoControl({
  organization,
  canUpload,
}: {
  organization: AuthOrganization;
  /** False until the server has a Cloudinary account. A saved logo can still be removed. */
  canUpload: boolean;
}) {
  const { token, refreshUser } = useAuth();
  const toast = useToast();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>, doneMessage: string, failMessage: string) => {
    setBusy(true);
    try {
      await action();
      await refreshUser();
      toast.success(doneMessage);
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : failMessage);
    } finally {
      setBusy(false);
    }
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error('Choose a PNG, JPG or WebP image.');
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error('The image is too large. Choose one under 2 MB.');
      return;
    }
    void run(
      () => uploadOrganizationLogo(organization._id, file, token),
      'Logo saved. It now shows on your listings.',
      'Could not upload the logo. Check your connection and try again.'
    );
  };

  if (!canUpload && !organization.logoUrl) return null;

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      {canUpload && (
        <>
          <label htmlFor={inputId} className="sr-only">
            Logo for {organization.name}
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={ACCEPTED_TYPES.join(',')}
            onChange={handleFile}
            tabIndex={-1}
            className="sr-only"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className={BUTTON_CLASS}
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ImageUp className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {organization.logoUrl ? 'Change logo' : 'Add logo'}
          </button>
          <span className="text-xs text-slate-500">PNG, JPG or WebP, up to 2 MB</span>
        </>
      )}
      {organization.logoUrl && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void run(
              () => removeOrganizationLogo(organization._id, token),
              'Logo removed.',
              'Could not remove the logo. Check your connection and try again.'
            )
          }
          className={BUTTON_CLASS}
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Remove logo
        </button>
      )}
    </div>
  );
}
