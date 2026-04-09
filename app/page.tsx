'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/providers/AuthProvider';
import { PageLoader } from '@/components/ui/LoadingSpinner';

export default function RootPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.profile === 'Admin') router.replace('/admin');
    else if (user.profile === 'Teacher') router.replace('/teacher');
    else router.replace('/student');
  }, [user, isLoading, router]);

  return <PageLoader />;
}
