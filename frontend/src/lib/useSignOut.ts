import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';

/** Signs out and opens the home page, or explains why it did not work. */
export function useSignOut(): () => Promise<void> {
  const router = useRouter();
  const { logout } = useAuth();
  const toast = useToast();
  return async () => {
    try {
      await logout();
      router.push('/');
    } catch {
      toast.error('Could not sign you out. Check your connection and try again.');
    }
  };
}
