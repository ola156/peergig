'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatDate, getStatusBadgeVariant } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export default function MyProposalsPage() {
  const { currentUser, proposals, projects } = useMarketplace();
  if (!currentUser) return null;

  const myProposals = proposals.filter((p) => p.freelancer_id === currentUser.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-[#11112B]">My Submitted Proposals</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Track applications and offers you submitted to campus project postings.
        </p>
      </div>

      {myProposals.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#E8E5F3] shadow-card space-y-3">
          <p className="text-base font-bold text-[#11112B]">No proposals submitted</p>
          <p className="text-xs text-[#74738A] max-w-sm mx-auto">
            Browse campus job postings and apply with your custom price and delivery timeframe.
          </p>
          <Link href="/projects">
            <Button size="sm" variant="primary">
              Browse Open Projects
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card overflow-hidden">
          <div className="divide-y divide-[#F0EAFF]">
            {myProposals.map((prop) => {
              const project = projects.find((p) => p.id === prop.project_id);
              const badge = getStatusBadgeVariant(prop.status);

              return (
                <div
                  key={prop.id}
                  className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAF8FE] transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        {prop.status}
                      </span>
                      <span className="text-xs text-[#74738A]">
                        Submitted {formatDate(prop.created_at)}
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-[#11112B]">
                      {project?.title || 'Campus Project'}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-[#74738A]">
                      <span>Proposed: {formatPrice(prop.proposed_price)}</span>
                      <span>•</span>
                      <span>{prop.delivery_days} Days Delivery</span>
                    </div>
                  </div>

                  <Link href={`/project/${prop.project_id}`}>
                    <Button size="sm" variant="outline" className="text-xs font-bold">
                      View Project <ArrowRight size={14} />
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
