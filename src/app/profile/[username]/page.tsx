'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Star,
  MessageSquare,
  Briefcase,
  GraduationCap,
  Sparkles,
  Camera,
  Loader2,
} from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatDate } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { GigCard } from '@/components/marketplace/GigCard';
import { Button } from '@/components/ui/Button';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { uploadAvatar } from '@/lib/supabase/upload-avatar';
import { Profile } from '@/lib/types';

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read the image.'));
    reader.readAsDataURL(file);
  });

export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const username = params.username as string;

  const { allUsers, gigs, reviews, currentUser, getOrCreateConversation, updateProfile } =
    useMarketplace();
  const [fetchedProfile, setFetchedProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Avatar upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const localMatch =
    allUsers.find((u) => u.username?.toLowerCase() === username?.toLowerCase()) ||
    (currentUser?.username?.toLowerCase() === username?.toLowerCase() ? currentUser : null);

  // Prefer the live store copy so edits (like a new avatar) show immediately
  const profile = localMatch || fetchedProfile;
  const isOwner = !!currentUser && !!profile && currentUser.id === profile.id;

  useEffect(() => {
    if (localMatch) {
      setIsLoading(false);
      return;
    }

    if (isSupabaseConfigured() && username) {
      const supabase = createClient();
      supabase
        .from('profiles')
        .select('*')
        .ilike('username', username)
        .maybeSingle()
        .then(
          ({ data }) => {
            if (data) setFetchedProfile(data as Profile);
            setIsLoading(false);
          },
          () => setIsLoading(false)
        );
    } else {
      setIsLoading(false);
    }
  }, [username, localMatch]);

  const userGigs = gigs.filter((g) => g.user_id === profile?.id && !g.is_deleted && g.status === 'active');
  const userReviews = reviews.filter((r) => r.freelancer_id === profile?.id);

  const handleContact = () => {
    if (!currentUser) {
      router.push('/login');
      return;
    }
    if (!profile) return;
    const conv = getOrCreateConversation(profile.id);
    router.push(`/dashboard/messages/${conv.id}`);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file later
    if (!file || !profile) return;

    setUploadError(null);
    setIsUploading(true);
    try {
      let url: string;
      if (isSupabaseConfigured()) {
        url = await uploadAvatar(profile.id, file);
      } else {
        // Demo mode (no Supabase keys): local preview only, lost on reload
        url = await readAsDataUrl(file);
      }

      const res = await updateProfile({ avatar_url: url });
      if (!res.success) throw new Error(res.error || 'Could not save your new photo.');
    } catch (err: any) {
      setUploadError(err?.message || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading && !localMatch) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-xs text-[#74738A]">
        Loading student profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-black text-[#11112B]">Profile Not Found</h2>
        <p className="text-xs text-[#74738A]">
          We couldn&apos;t find a student profile with username &quot;@{username}&quot;.
        </p>
        <Link href="/explore">
          <Button variant="primary" size="sm">Explore Campus Gigs</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            {/* Avatar with upload */}
            <div className="relative w-24 h-24 shrink-0">
              <img
                src={
                  profile.avatar_url ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'
                }
                alt={profile.full_name}
                className="w-24 h-24 rounded-full object-cover ring-4 ring-[#6425E8]/20 shadow-sm"
              />

              {isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    aria-label="Change profile photo"
                    className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#6425E8] text-white flex items-center justify-center shadow-md hover:bg-[#5219c4] disabled:opacity-60"
                  >
                    {isUploading ? <Loader2 size={15} className="animate-spin" /> : <Camera size={15} />}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black text-[#11112B]">{profile.full_name}</h1>
                {profile.verification_status === 'verified' && <VerifiedBadge size="md" />}
              </div>
              <p className="text-xs font-semibold text-[#74738A]">@{profile.username}</p>
              {uploadError && <p className="text-xs text-red-500">{uploadError}</p>}
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#74738A] pt-1">
                <span className="flex items-center gap-1.5">
                  <GraduationCap size={15} className="text-[#6425E8]" />
                  {profile.department} ({profile.academic_level}){profile.university_name ? ` · ${profile.university_name}` : ''}
                </span>
                <span className="flex items-center gap-1.5">
                  <Briefcase size={15} className="text-[#6425E8]" />
                  {profile.completed_orders_count || 0} orders completed
                </span>
                <span className="flex items-center gap-1.5 text-amber-500 font-bold">
                  <Star size={15} className="fill-amber-400" />
                  {profile.rating > 0 ? profile.rating.toFixed(2) : '5.0'} ({profile.review_count || 0} reviews)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isOwner && (
              <Button onClick={handleContact} variant="primary" size="md" className="shadow-brand">
                <MessageSquare size={16} /> Contact Freelancer
              </Button>
            )}
            {isOwner && (
              <Link href="/dashboard/profile">
                <Button variant="outline" size="md">
                  Edit Profile
                </Button>
              </Link>
            )}
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-[#F0EAFF] grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-2">
            <h3 className="text-xs font-bold text-[#11112B] uppercase tracking-wider">Biography</h3>
            <p className="text-xs sm:text-sm text-[#11112B]/80 leading-relaxed whitespace-pre-line">
              {profile.bio || 'Campus freelancer ready to help with projects.'}
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <h3 className="text-xs font-bold text-[#11112B] uppercase tracking-wider mb-1">
                Availability
              </h3>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                {profile.availability || 'Available for work'}
              </span>
            </div>

            <div>
              <h3 className="text-xs font-bold text-[#11112B] uppercase tracking-wider mb-2">
                Core Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {profile.skills?.map((skill, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-[#FAF8FE] border border-[#E8E5F3] text-xs font-medium text-[#11112B]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Published Gigs */}
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-[#11112B]">
          Services Offered by {profile.full_name} ({userGigs.length})
        </h2>
        {userGigs.length === 0 ? (
          <div className="p-8 text-center bg-white border border-[#E8E5F3] rounded-3xl space-y-3">
            <Sparkles className="mx-auto text-[#6425E8]" size={32} />
            <p className="text-xs font-semibold text-[#74738A]">No active gigs listed at the moment.</p>
            {isOwner && (
              <Link href="/dashboard/gigs/create">
                <Button variant="primary" size="sm">Publish a Gig</Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {userGigs.map((gig) => (
              <GigCard key={gig.id} gig={gig} />
            ))}
          </div>
        )}
      </div>

      {/* Reviews Section */}
      <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-6">
        <div className="flex items-center justify-between border-b border-[#F0EAFF] pb-4">
          <h2 className="text-xl font-bold text-[#11112B]">
            Client Reviews ({userReviews.length})
          </h2>
          <div className="flex items-center gap-1 text-sm font-bold text-[#11112B]">
            <Star size={16} className="text-amber-400 fill-amber-400" />
            <span>{profile.rating > 0 ? profile.rating.toFixed(2) : '5.0'} / 5.0</span>
          </div>
        </div>

        {userReviews.length === 0 ? (
          <p className="text-xs text-[#74738A] italic">No reviews yet.</p>
        ) : (
          <div className="divide-y divide-[#F0EAFF]">
            {userReviews.map((rev) => (
              <div key={rev.id} className="py-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[#11112B]">Verified Client</span>
                    <div className="flex items-center text-amber-400">
                      {Array.from({ length: Math.round(rev.overall_rating) }).map((_, i) => (
                        <Star key={i} size={12} className="fill-amber-400" />
                      ))}
                    </div>
                  </div>
                  <span className="text-[10px] text-[#74738A]">{formatDate(rev.created_at)}</span>
                </div>
                <p className="text-xs text-[#11112B]/80 leading-relaxed italic">
                  &quot;{rev.comment}&quot;
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}