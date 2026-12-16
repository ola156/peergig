'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, PauseCircle, PlayCircle, Eye } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatDate, getStatusBadgeVariant } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export default function AdminGigsPage() {
  const { gigs, adminModerateGig, currentUser } = useMarketplace();

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
  if (!isAdmin) return <div className="p-16 text-center text-xs">Admin access required.</div>;

  const nonDeletedGigs = gigs.filter((g) => !g.is_deleted);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#74738A] hover:text-[#11112B] mb-2"
        >
          <ArrowLeft size={14} /> Back to Admin Overview
        </Link>
        <h1 className="text-3xl font-black text-[#11112B]">Gig Moderation Panel</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Review published services, pricing fairness, and content guidelines.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card overflow-hidden">
        <div className="divide-y divide-[#F0EAFF]">
          {nonDeletedGigs.map((gig) => {
            const badge = getStatusBadgeVariant(gig.status);

            return (
              <div
                key={gig.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-[#FAF8FE] transition-colors"
              >
                <div className="flex items-start gap-4 flex-1">
                  <img
                    src={gig.cover_image_url}
                    alt={gig.title}
                    className="w-20 h-14 rounded-xl object-cover border border-[#E8E5F3] flex-shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        {gig.status}
                      </span>
                      <span className="text-xs text-[#74738A]">{gig.category_name}</span>
                    </div>

                    <h3 className="font-bold text-sm text-[#11112B] line-clamp-1">
                      {gig.title}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-[#74738A]">
                      <span>Starting: {formatPrice(gig.starting_price)}</span>
                      <span>•</span>
                      <span>Created {formatDate(gig.created_at)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link href={`/gig/${gig.id}`}>
                    <Button size="sm" variant="outline" className="text-xs">
                      <Eye size={14} /> Inspect
                    </Button>
                  </Link>

                  {gig.status !== 'active' ? (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => adminModerateGig(gig.id, 'active')}
                      className="text-xs"
                    >
                      <CheckCircle2 size={14} /> Approve Live
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => adminModerateGig(gig.id, 'paused', 'Admin moderation pause')}
                      className="text-xs text-amber-700"
                    >
                      <PauseCircle size={14} /> Pause Gig
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
