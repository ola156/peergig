import React from 'react';
import Link from 'next/link';
import { Star, ShieldCheck } from 'lucide-react';
import { Gig } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';

export function GigCard({ gig }: { gig: Gig }) {
  const freelancer = gig.freelancer;

  return (
    <div className="group bg-white rounded-2xl border border-[#E8E5F3] overflow-hidden hover:shadow-card-hover hover:border-[#6425E8]/40 transition-all flex flex-col h-full">
      {/* Cover Image */}
      <Link href={`/gig/${gig.id}`} className="relative aspect-[16/10] overflow-hidden bg-[#F0EAFF]">
        <img
          src={gig.cover_image_url}
          alt={gig.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-[11px] font-semibold text-[#11112B] shadow-sm">
            {gig.category_name || 'Design'}
          </span>
        </div>
      </Link>

      {/* Card Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Freelancer info */}
          <div className="flex items-center gap-2.5 mb-2.5">
            <Link href={`/profile/${freelancer?.username || 'user'}`} className="flex-shrink-0">
              <img
                src={
                  freelancer?.avatar_url ||
                  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
                }
                alt={freelancer?.full_name || 'Freelancer'}
                className="w-7 h-7 rounded-full object-cover ring-1 ring-[#6425E8]/20"
              />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <Link
                  href={`/profile/${freelancer?.username || 'user'}`}
                  className="text-xs font-bold text-[#11112B] hover:text-[#6425E8] truncate"
                >
                  {freelancer?.full_name || 'Campus Talent'}
                </Link>
                {freelancer?.verification_status === 'verified' && (
                  <VerifiedBadge size="sm" showText={false} />
                )}
              </div>
              <p className="text-[10px] text-[#74738A] truncate">
                {freelancer?.university_name || 'University of Ibadan'}
              </p>
            </div>
          </div>

          {/* Title */}
          <Link href={`/gig/${gig.id}`} className="block">
            <h3 className="text-sm font-semibold text-[#11112B] group-hover:text-[#6425E8] transition-colors line-clamp-2 leading-snug mb-3">
              {gig.title}
            </h3>
          </Link>
        </div>

        {/* Footer: Rating & Starting Price */}
        <div className="pt-3 border-t border-[#F0EAFF] flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs">
            <Star size={14} className="text-amber-400 fill-amber-400" />
            <span className="font-bold text-[#11112B]">
              {gig.rating > 0 ? gig.rating.toFixed(1) : 'New'}
            </span>
            {gig.review_count > 0 && (
              <span className="text-[#74738A] text-[11px]">({gig.review_count})</span>
            )}
          </div>

          <div className="text-right">
            <span className="text-[10px] text-[#74738A] block -mb-0.5">Starting at</span>
            <span className="text-sm font-black text-[#6425E8]">
              {formatPrice(gig.starting_price)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
