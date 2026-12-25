'use client';

import { MessageCircle } from 'lucide-react';

interface WhatsAppShareButtonProps {
  title: string;
  /** Path on this site, for example /opportunities/my-listing */
  path: string;
  className?: string;
}

export function WhatsAppShareButton({ title, path, className = '' }: WhatsAppShareButtonProps) {
  const handleShare = () => {
    const text = `${title}\n${window.location.origin}${path}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={`Share ${title} on WhatsApp`}
      className={`inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 transition hover:border-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 ${className}`}
    >
      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
      WhatsApp
    </button>
  );
}
