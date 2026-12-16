'use client';

import React from 'react';
import Link from 'next/link';
import { PlusCircle, Users, ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export default function MyProjectsDashboard() {
  const { currentUser, projects } = useMarketplace();
  if (!currentUser) return null;

  const myProjects = projects.filter((p) => p.client_id === currentUser.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#11112B]">My Posted Projects</h1>
          <p className="text-xs sm:text-sm text-[#74738A] mt-1">
            Projects you published to hire University of Ibadan students.
          </p>
        </div>

        <Link href="/projects">
          <Button size="md" variant="primary" className="shadow-brand text-xs font-bold">
            <PlusCircle size={16} /> Post a Project
          </Button>
        </Link>
      </div>

      {myProjects.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#E8E5F3] shadow-card space-y-3">
          <p className="text-base font-bold text-[#11112B]">You haven't posted any projects yet</p>
          <p className="text-xs text-[#74738A] max-w-sm mx-auto">
            Need design, coding, or content work? Post a project and receive proposals from talented students.
          </p>
          <Link href="/projects">
            <Button size="sm" variant="primary">
              Post Your First Project
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card overflow-hidden">
          <div className="divide-y divide-[#F0EAFF]">
            {myProjects.map((p) => (
              <div
                key={p.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAF8FE] transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#F0EAFF] text-[#6425E8]">
                      {p.category_name}
                    </span>
                    <span className="text-xs text-[#74738A]">
                      Created {formatDate(p.created_at)}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm text-[#11112B]">{p.title}</h3>
                  <div className="flex items-center gap-4 text-xs text-[#74738A]">
                    <span>
                      Budget: {formatPrice(p.min_budget)} – {formatPrice(p.max_budget)}
                    </span>
                    <span>•</span>
                    <span className="font-bold text-[#6425E8]">
                      {p.proposal_count} Proposals Received
                    </span>
                    <span>•</span>
                    <span className="capitalize">Status: {p.status}</span>
                  </div>
                </div>

                <Link href={`/project/${p.id}`}>
                  <Button size="sm" variant="outline" className="text-xs font-bold">
                    Review Proposals <ArrowRight size={14} />
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
