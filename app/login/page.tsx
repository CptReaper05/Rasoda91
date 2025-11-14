'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log('Login response:', data);

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      toast.success('Login successful!');
      console.log('Login successful, redirecting...');
      
      // Redirect based on role
      const role = data.user.role;
      console.log('User role:', role);
      if (role === 'LEAD_MANAGER') {
        router.push('/admin'); // Lead manager page (to be created)
      } else if (role === 'MANAGER') {
        router.push('/manager');
      } else if (role === 'WAITER') {
        router.push('/waiter');
      } else if (role === 'CHEF') {
        router.push('/kitchen');
      } else {
        router.push('/');
      }
    } catch (error: any) {
      toast.error(error.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Toaster position="top-right" />
      
      <div className="max-w-md w-full mx-4">
        <div className="bg-[#24243e] rounded-lg shadow-2xl p-8 border border-[#302b63]">
          <div className="text-center mb-8">
            <Link href="/" className="text-3xl font-bold text-white">
              Rasoda 91
            </Link>
            <h2 className="mt-4 text-2xl font-semibold text-white">
              Manager Login
            </h2>
            <p className="mt-2 text-purple-200">
              Sign in to access the management dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 bg-[#0f0c29] border border-[#302b63] rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#302b63] text-white py-3 rounded-lg font-semibold hover:bg-[#0f0c29] transition-colors disabled:bg-gray-700 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-purple-300 hover:text-white">
              ← Back to Home
            </Link>
          </div>
        </div>

        <div className="mt-4 text-center text-sm text-purple-200 space-y-2">
          <p className="font-semibold text-white">Test Credentials:</p>
          <div className="text-left inline-block">
            <p>🔑 Lead: lead@restaurant.com / Lead@123456</p>
            <p>📋 Manager: manager@restaurant.com / manager123</p>
            <p>👨‍🍳 Chef: chef@restaurant.com / chef123</p>
            <p>🍽️ Waiter: waiter@restaurant.com / waiter123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
