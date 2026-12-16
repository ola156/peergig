'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';

export default function AdminReportsPage() {
  const { reports, currentUser } = useMarketplace();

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
        <h1 className="text-3xl font-black text-[#11112B]">Reports & Disputes</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Review community flagged items, client disputes, or terms violations.
        </p>
      </div>

      {reports.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#E8E5F3] shadow-card space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            ✓
          </div>
          <h3 className="font-bold text-sm text-[#11112B]">Clean Record</h3>
          <p className="text-xs text-[#74738A]">No active user reports or dispute cases currently pending.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card divide-y divide-[#F0EAFF]">
          {reports.map((rep) => (
            <div key={rep.id} className="p-6 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full">
                  Reason: {rep.reason}
                </span>
                <span className="text-xs text-[#74738A] capitalize">Status: {rep.status}</span>
              </div>
              <p className="text-xs text-[#11112B]">{rep.details}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
