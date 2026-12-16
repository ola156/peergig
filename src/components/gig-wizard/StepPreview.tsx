'use client';

import React from 'react';
import { ShieldCheck, CheckCircle2, Clock, RotateCcw, AlertCircle } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';

interface StepPreviewProps {
  data: any;
}

export function StepPreview({ data }: StepPreviewProps) {
  const { currentUser } = useMarketplace();

  const isVerified = currentUser?.verification_status === 'verified';
  const packages = data.packages || [];
  const basicPkg = packages.find((p: any) => p.package_tier === 'basic') || packages[0];
  const standardPkg = packages.find((p: any) => p.package_tier === 'standard') || packages[1];
  const premiumPkg = packages.find((p: any) => p.package_tier === 'premium') || packages[2];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-[#11112B]">Preview & Confirm</h3>
        <p className="text-xs text-[#74738A]">
          Review how your gig will appear to prospective buyers before publishing.
        </p>
      </div>

      {/* Verification Warning if not yet verified */}
      {!isVerified && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-3">
          <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold block mb-0.5">Verification Pending:</span>
            Your gig can be saved as a draft. To publish it live to the campus marketplace, you must complete student verification via university email or ID upload.
          </div>
        </div>
      )}

      {/* Gig Preview Card */}
      <div className="bg-white rounded-2xl border border-[#E8E5F3] overflow-hidden shadow-card p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Cover & Gallery */}
          <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#F0EAFF]">
            <img
              src={data.cover_image_url || 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800'}
              alt={data.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Core Info */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F0EAFF] text-xs font-semibold text-[#6425E8]">
                  {data.subcategory || 'Marketplace Service'}
                </span>
                {isVerified && <VerifiedBadge size="sm" />}
              </div>

              <h2 className="text-xl font-extrabold text-[#11112B] leading-snug mb-3">
                {data.title || 'Untitled Gig'}
              </h2>

              {/* Freelancer Profile row */}
              <div className="flex items-center gap-2.5 py-3 border-y border-[#F0EAFF]">
                <img
                  src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                  alt={currentUser?.full_name}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div>
                  <div className="text-xs font-bold text-[#11112B]">{currentUser?.full_name}</div>
                  <div className="text-[10px] text-[#74738A]">
                    {currentUser?.department} · {currentUser?.university_name || 'University of Ibadan'}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4">
              <span className="text-xs text-[#74738A] block">Starting at</span>
              <span className="text-2xl font-black text-[#6425E8]">
                {formatPrice(basicPkg?.price || 5000)}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <h4 className="text-sm font-bold text-[#11112B] mb-2 uppercase tracking-wider">
            About This Gig
          </h4>
          <p className="text-xs text-[#74738A] whitespace-pre-line leading-relaxed">
            {data.description || 'No description provided.'}
          </p>
        </div>

        {/* 3 Packages Summary */}
        <div>
          <h4 className="text-sm font-bold text-[#11112B] mb-3 uppercase tracking-wider">
            Configured Packages
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[basicPkg, standardPkg, premiumPkg].filter(Boolean).map((pkg: any, idx: number) => (
              <div key={idx} className="p-4 rounded-xl border border-[#E8E5F3] bg-[#FAF8FE]">
                <span className="text-[10px] font-extrabold uppercase text-[#6425E8] block mb-1">
                  {pkg.package_tier}
                </span>
                <div className="font-bold text-xs text-[#11112B] mb-1">{pkg.name}</div>
                <div className="text-base font-black text-[#6425E8] mb-2">
                  {formatPrice(pkg.price)}
                </div>
                <div className="text-[11px] text-[#74738A] flex items-center gap-2 mb-2">
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> {pkg.delivery_time_days}d
                  </span>
                  <span className="flex items-center gap-1">
                    <RotateCcw size={12} /> {pkg.revisions === -1 ? 'Unlimited' : `${pkg.revisions} rev`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Search Tags */}
        {data.search_tags && data.search_tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {data.search_tags.map((tag: string, idx: number) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-full bg-[#F0EAFF] text-[#6425E8] text-[11px] font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
