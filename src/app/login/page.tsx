'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { loadOrCreateProfile } from '@/lib/supabase/profile';

export default function LoginPage() {
  const router = useRouter();
  const { allUsers, switchUser, setCurrentUser } = useMarketplace();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) {
          if (/email not confirmed/i.test(signInError.message)) {
            throw new Error('Please confirm your email first. Check your inbox for the link.');
          }
          throw signInError;
        }

        // Set the full user object: the store may not have this user in allUsers yet
        const profile = await loadOrCreateProfile(supabase, data.user);
        setCurrentUser(profile);
      } else {
        // Demo mode only (no Supabase keys): there is no password to check
        const matched = allUsers.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase()
        );
        if (!matched) {
          throw new Error('No demo account with that email. Please register first.');
        }
        switchUser(matched.id);
      }

      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 group mb-2">
            <div className="w-9 h-9 rounded-xl bg-[#6425E8] flex items-center justify-center text-white font-black text-lg">
              P
            </div>
            <span className="text-2xl font-black text-[#11112B]">
              Peer<span className="text-[#6425E8]">Gig</span>
            </span>
          </Link>
          <h2 className="text-2xl font-black text-[#11112B]">Welcome Back</h2>
          <p className="text-xs text-[#74738A]">
            Log in to manage your gigs, projects, orders, and messages.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <Input
            label="Email Address"
            type="email"
            placeholder="yourname@school.edu.ng or email@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="text-xs text-rose-500">{error}</p>}

          <Button type="submit" variant="primary" size="md" className="w-full shadow-brand font-bold" isLoading={isLoading}>
            Sign In <ArrowRight size={16} />
          </Button>
        </form>

        <div className="text-center pt-2 border-t border-[#F0EAFF] text-xs text-[#74738A]">
          Don&apos;t have an account yet?{' '}
          <Link href="/signup" className="text-[#6425E8] font-bold hover:underline">
            Register for Free
          </Link>
        </div>
      </div>
    </div>
  );
}