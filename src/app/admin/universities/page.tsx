'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Building, PlusCircle } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { Button } from '@/components/ui/Button';

export default function AdminUniversitiesPage() {
  const { universities, currentUser } = useMarketplace();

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
        <h1 className="text-3xl font-black text-[#11112B]">University Management</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Configure supported institutional email domains and campus pilot rollout.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {universities.map((uni) => (
          <div key={uni.id} className="p-6 rounded-3xl bg-white border border-[#E8E5F3] shadow-card space-y-4">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-xl bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center font-bold text-sm">
                {uni.code}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                {uni.code === 'UI' ? 'Active Pilot' : 'Planned Expansion'}
              </span>
            </div>

            <div>
              <h3 className="font-bold text-base text-[#11112B]">{uni.name}</h3>
              <p className="text-xs text-[#74738A]">{uni.state}, {uni.country}</p>
            </div>

            <div className="pt-2 border-t border-[#F0EAFF]">
              <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
                Approved Email Domains:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {uni.email_domains.map((dom, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-[#FAF8FE] border border-[#E8E5F3] text-xs font-mono text-[#6425E8]"
                  >
                    {dom}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
