'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Layers } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';

export default function AdminCategoriesPage() {
  const { categories, currentUser } = useMarketplace();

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
        <h1 className="text-3xl font-black text-[#11112B]">Category Management</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Review the 12 core marketplace service categories and approved subcategories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div key={cat.id} className="p-6 rounded-3xl bg-white border border-[#E8E5F3] shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#11112B]">{cat.name}</span>
              <span className="text-[10px] font-bold text-[#6425E8] bg-[#F0EAFF] px-2 py-0.5 rounded-full">
                #{cat.sort_order}
              </span>
            </div>

            <p className="text-xs text-[#74738A]">{cat.description}</p>

            <div className="pt-2 border-t border-[#F0EAFF]">
              <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
                Subcategories ({cat.subcategories.length}):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {cat.subcategories.map((sc, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-[#FAF8FE] border border-[#E8E5F3] text-[11px] text-[#11112B]"
                  >
                    {sc}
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
