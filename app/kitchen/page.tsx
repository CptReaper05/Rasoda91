'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Kitchen() {
  const router = useRouter();
  
  // Redirect to new KDS
  useEffect(() => {
    router.push('/kds');
  }, [router]);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="text-center">
        <div className="inline-block h-16 w-16 animate-spin rounded-full border-4 border-solid border-orange-600 border-r-transparent"></div>
        <p className="mt-4 text-white text-xl">Redirecting to Kitchen Display System...</p>
      </div>
    </div>
  );
}
