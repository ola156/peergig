'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { ACADEMIC_LEVELS } from '@/lib/utils';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { AVATAR_URL, isSchoolEmail, loadOrCreateProfile } from '@/lib/supabase/profile';

export default function SignupPage() {
  const router = useRouter();
  const { universities, setCurrentUser } = useMarketplace();

  // Everything starts empty so you type or pick your own values
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [universityId, setUniversityId] = useState('');
  const [department, setDepartment] = useState('');
  const [academicLevel, setAcademicLevel] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const selectedUniversity = universities.find((u) => u.id === universityId);
      if (!selectedUniversity) {
        throw new Error('Please select your university.');
      }
      if (!academicLevel) {
        throw new Error('Please select your academic level.');
      }
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters.');
      }

      const universityName = selectedUniversity.name;
      const cleanEmail = email.trim();
      const cleanDepartment = department.trim();
      const cleanName = fullName.trim();

      const cleanUsername = cleanEmail.split('@')[0].replace(/[^a-z0-9]/gi, '').toLowerCase();
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const username = `${cleanUsername}_${randomSuffix}`;
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/login`,
            data: {
              full_name: cleanName,
              username,
              department: cleanDepartment,
              academic_level: academicLevel,
              university_id: universityId,
              university_name: universityName,
            },
          },
        });

        if (authError) throw authError;

        // With email confirmation on, Supabase hides "already registered" behind
        // a fake user that has no identities
        if (authData.user?.identities?.length === 0) {
          throw new Error('An account with this email already exists. Please log in.');
        }

        // No session means the user must confirm their email first.
        // Their profile gets created on first login.
        if (!authData.session || !authData.user) {
          setSuccessMessage(
            'Account created! Check your email and click the confirmation link, then come back to log in.'
          );
          return;
        }

        const profile = await loadOrCreateProfile(supabase, authData.user);
        setCurrentUser(profile);
        router.push('/dashboard');
        return;
      }

      // Demo mode (no Supabase keys): keep the user in the local store only.
      // Email ownership can't be proven here, so this is for testing only.
      const verified = isSchoolEmail(cleanEmail);
      const newUser = {
        id: `usr-${Date.now()}`,
        email: cleanEmail,
        full_name: cleanName,
        username,
        avatar_url: AVATAR_URL,
        university_id: universityId,
        university_name: universityName,
        department: cleanDepartment,
        academic_level: academicLevel as any,
        bio: `${universityName} student studying ${cleanDepartment}.`,
        skills: ['Student Talent', 'PeerGig Freelancer'],
        availability: 'Available for work',
        role: 'user' as const,
        verification_status: verified ? ('verified' as const) : ('unverified' as const),
        verified_at: verified ? new Date().toISOString() : null,
        rating: 5.0,
        review_count: 0,
        completed_orders_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setCurrentUser(newUser);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Signup failed');
    } finally {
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
          <h2 className="text-2xl font-black text-[#11112B]">Create Your Account</h2>
          <p className="text-xs text-[#74738A]">
            One account for both hiring campus talent and offering services.
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4 text-xs">
          <Input
            label="Full Name"
            placeholder="e.g. Chinedu Okafor"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <Input
            label="Email Address"
            type="email"
            placeholder="name@school.edu.ng or personal@gmail.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            helperText="Tip: Sign up with your school email (.edu.ng) to get verified."
            required
          />

          <Input
            label="Password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
                University
              </label>
              <select
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
                value={universityId}
                onChange={(e) => setUniversityId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select your university
                </option>
                {universities.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
                Academic Level
              </label>
              <select
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
                value={academicLevel}
                onChange={(e) => setAcademicLevel(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select your level
                </option>
                {ACADEMIC_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Department / Faculty"
            placeholder="e.g. Archaeology and Anthropology"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
          />

          {error && <p className="text-xs text-rose-500">{error}</p>}
          {successMessage && <p className="text-xs text-emerald-600">{successMessage}</p>}

          <Button type="submit" variant="primary" size="md" className="w-full shadow-brand font-bold" isLoading={isLoading}>
            Create Account <ArrowRight size={16} />
          </Button>
        </form>

        <div className="text-center pt-2 border-t border-[#F0EAFF] text-xs text-[#74738A]">
          Already have an account?{' '}
          <Link href="/login" className="text-[#6425E8] font-bold hover:underline">
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}