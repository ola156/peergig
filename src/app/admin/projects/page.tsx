'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, PauseCircle, Eye } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export default function AdminProjectsPage() {
  const { projects, adminModerateProject, currentUser } = useMarketplace();

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
  if (!isAdmin) return <div className="p-16 text-center text-xs">Admin access required.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#74738A] hover:text-[#11112B] mb-2"
        >
          <ArrowLeft size={14} /> Back to Admin Overview
        </Link>
        <h1 className="text-3xl font-black text-[#11112B]">Project Moderation</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Review open campus project postings and oversee compliance.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card overflow-hidden">
        <div className="divide-y divide-[#F0EAFF]">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-[#FAF8FE] transition-colors"
            >
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F0EAFF] text-[#6425E8]">
                    {proj.category_name}
                  </span>
                  <span className="text-xs text-[#74738A]">
                    Created {formatDate(proj.created_at)}
                  </span>
                </div>
                <h3 className="font-bold text-sm text-[#11112B]">{proj.title}</h3>
                <div className="flex items-center gap-4 text-xs text-[#74738A]">
                  <span>
                    Budget: {formatPrice(proj.min_budget)} – {formatPrice(proj.max_budget)}
                  </span>
                  <span>•</span>
                  <span>{proj.proposal_count} proposals</span>
                  <span>•</span>
                  <span className="capitalize">Status: {proj.status}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link href={`/project/${proj.id}`}>
                  <Button size="sm" variant="outline" className="text-xs">
                    <Eye size={14} /> Inspect
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
