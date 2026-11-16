'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export default function DashboardRouterPage() {
  const router = useRouter();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || !user) {
        router.push('/login');
        return;
      }

      if (user.roles.includes('admin')) {
        router.push('/dashboard/admin');
      } else if (user.roles.includes('franchise_brand')) {
        router.push('/dashboard/brand');
      } else if (user.roles.includes('business_seller')) {
        router.push('/dashboard/seller');
      } else if (user.roles.includes('entrepreneur')) {
        router.push('/dashboard/entrepreneur');
      } else if (user.roles.includes('event_organizer')) {
        router.push('/dashboard/organizer');
      } else {
        router.push('/dashboard/investor');
      }
    }
  }, [user, isLoading, isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-brand-deep flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

