'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, UserX, UserCheck, ShieldCheck } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatDate } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { Button } from '@/components/ui/Button';

export default function AdminUsersPage() {
  const { allUsers, adminSuspendUser, currentUser } = useMarketplace();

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
        <h1 className="text-3xl font-black text-[#11112B]">User Management</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Review student accounts, verification credentials, and manage suspensions.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card overflow-hidden">
        <div className="divide-y divide-[#F0EAFF]">
          {allUsers.map((user) => {
            const isSuspended = user.verification_status === 'suspended';

            return (
              <div
                key={user.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-[#FAF8FE] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={
                      user.avatar_url ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
                    }
                    alt={user.full_name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-[#6425E8]/20"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#11112B]">{user.full_name}</span>
                      {user.verification_status === 'verified' && <VerifiedBadge size="sm" />}
                      {isSuspended && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                          Suspended
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#74738A]">
                      @{user.username} · {user.email}
                    </p>
                    <p className="text-[11px] text-[#74738A] mt-0.5">
                      {user.department} ({user.academic_level}) · {user.university_name || 'University of Ibadan'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link href={`/profile/${user.username}`}>
                    <Button size="sm" variant="outline" className="text-xs">
                      Public Profile
                    </Button>
                  </Link>

                  {user.id !== currentUser.id && (
                    <Button
                      size="sm"
                      variant={isSuspended ? 'secondary' : 'danger'}
                      onClick={() => adminSuspendUser(user.id, !isSuspended)}
                      className="text-xs"
                    >
                      {isSuspended ? (
                        <>
                          <UserCheck size={14} /> Reactivate
                        </>
                      ) : (
                        <>
                          <UserX size={14} /> Suspend
                        </>
                      )}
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
