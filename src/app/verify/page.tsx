'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Clock, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { EmailVerificationForm } from '@/components/verification/EmailVerificationForm';
import { EvidenceUploadForm } from '@/components/verification/EvidenceUploadForm';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { Button } from '@/components/ui/Button';

export default function VerificationPage() {
  const { currentUser } = useMarketplace();

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#11112B] mb-2">Login Required</h2>
        <p className="text-xs text-[#74738A] mb-6">
          Please log in to your PeerGig account to start or check your student verification.
        </p>
        <Link href="/login">
          <Button variant="primary" size="sm">
            Go to Login
          </Button>
        </Link>
      </div>
    );
  }

  const status = currentUser.verification_status;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Page Title */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0EAFF] text-xs font-bold text-[#6425E8]">
          <ShieldCheck size={16} /> Campus Trust Program
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-[#11112B]">
          Student Verification
        </h1>
        <p className="text-xs sm:text-sm text-[#74738A] leading-relaxed">
          Verify your student status at University of Ibadan to earn the exclusive purple verified badge, publish gigs, and build trust with clients across Nigeria.
        </p>
      </div>

      {/* Current Status Banner */}
      <div className="p-6 rounded-3xl bg-white border border-[#E8E5F3] shadow-card">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
              Authoritative Verification Status
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-[#11112B] capitalize">
                {status}
              </span>
              {status === 'verified' && <VerifiedBadge size="md" />}
            </div>
            <p className="text-xs text-[#74738A] mt-1">
              Account: {currentUser.full_name} ({currentUser.email})
            </p>
          </div>

          <div>
            {status === 'verified' && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                <CheckCircle2 size={16} className="text-emerald-600" />
                Active Student Freelancer
              </div>
            )}
            {status === 'pending' && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
                <Clock size={16} className="text-amber-600 animate-spin" />
                Under Administrator Review
              </div>
            )}
            {status === 'rejected' && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 text-rose-800 text-xs font-bold border border-rose-200">
                <AlertCircle size={16} className="text-rose-600" />
                Evidence Needs Resubmission
              </div>
            )}
            {status === 'unverified' && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F0EAFF] text-[#6425E8] text-xs font-bold border border-[#6425E8]/20">
                <ShieldCheck size={16} />
                Action Required
              </div>
            )}
          </div>
        </div>
      </div>

      {/* If already verified */}
      {status === 'verified' ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-[#E8E5F3] shadow-card space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center mx-auto shadow-inner">
            <ShieldCheck size={36} />
          </div>
          <h2 className="text-2xl font-black text-[#11112B]">
            You are Officially Verified!
          </h2>
          <p className="text-xs sm:text-sm text-[#74738A] max-w-md mx-auto leading-relaxed">
            Your status as an enrolled student at University of Ibadan is authenticated. Your purple badge is displayed across all your gigs, proposals, and chats.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link href="/dashboard/gigs/create">
              <Button size="md" variant="primary">
                Create a Gig (Up to 3)
              </Button>
            </Link>
            <Link href="/projects">
              <Button size="md" variant="outline">
                Browse Projects
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        /* The Two Required Methods */
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-[#11112B]">
              Choose Your Verification Method
            </h2>
            <p className="text-xs text-[#74738A] mt-1">
              Select method 1 for instant access with student email, or method 2 for personal email.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <EmailVerificationForm />
            <EvidenceUploadForm />
          </div>
        </div>
      )}
    </div>
  );
}
