'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Briefcase,
  FolderKanban,
  FileText,
  MessageSquare,
  ShieldCheck,
  PlusCircle,
  Clock,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatRelativeTime } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { Button } from '@/components/ui/Button';

export default function DashboardPage() {
  const {
    currentUser,
    getUserGigCount,
    canCreateGig,
    gigs,
    orders,
    proposals,
    projects,
    messages,
  } = useMarketplace();

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#11112B] mb-2">Login Required</h2>
        <p className="text-xs text-[#74738A] mb-6">
          Please log in to access your user dashboard.
        </p>
        <Link href="/login">
          <Button variant="primary" size="sm">
            Sign In
          </Button>
        </Link>
      </div>
    );
  }

  const gigCount = getUserGigCount();
  const maxGigs = 3;
  const userGigs = gigs.filter((g) => g.user_id === currentUser.id && !g.is_deleted);
  const myOrders = orders.filter(
    (o) => o.buyer_id === currentUser.id || o.freelancer_id === currentUser.id
  );
  const myProjects = projects.filter((p) => p.client_id === currentUser.id);
  const myProposals = proposals.filter((p) => p.freelancer_id === currentUser.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* 1. WELCOME & USER SUMMARY BANNER */}
      <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img
            src={
              currentUser.avatar_url ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
            }
            alt={currentUser.full_name}
            className="w-16 h-16 rounded-full object-cover ring-4 ring-[#6425E8]/20"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-[#11112B]">
                Welcome, {currentUser.full_name.split(' ')[0]}!
              </h1>
              {currentUser.verification_status === 'verified' && <VerifiedBadge size="sm" />}
            </div>
            <p className="text-xs text-[#74738A]">
              {currentUser.department} · {currentUser.university_name || 'University of Ibadan'} ({currentUser.academic_level})
            </p>
            <div className="flex items-center gap-3 mt-2 text-xs font-semibold">
              <span className="text-[#6425E8]">Unified Account</span>
              <span className="text-[#74738A]">• Freelancer & Buyer</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href="/explore">
            <Button size="sm" variant="outline">
              Explore Gigs
            </Button>
          </Link>
          <Link href="/projects">
            <Button size="sm" variant="secondary">
              Post Project
            </Button>
          </Link>
          <Link href="/dashboard/gigs/create">
            <Button size="sm" variant="primary" disabled={!canCreateGig()} className="shadow-brand">
              <PlusCircle size={15} /> Create a Gig
            </Button>
          </Link>
        </div>
      </div>

      {/* 2. THE THREE-GIG USAGE INDICATOR (CORE FEATURE REQUIREMENT) */}
      <div className="bg-[#FAF8FE] rounded-3xl border-2 border-[#6425E8]/20 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-[#6425E8]" />
              <h3 className="font-extrabold text-sm text-[#11112B]">
                Freelancer Gig Slots: {gigCount} / {maxGigs} Gigs Created
              </h3>
            </div>
            <p className="text-xs text-[#74738A] mt-0.5">
              Every freelancer account has a strict limit of 3 non-deleted gigs to maintain curated quality.
            </p>
          </div>

          <div>
            {gigCount >= 3 ? (
              <span className="px-3 py-1.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                Creation Limit Reached
              </span>
            ) : (
              <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                {maxGigs - gigCount} Slot{maxGigs - gigCount > 1 ? 's' : ''} Available
              </span>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-[#E8E5F3] mb-3">
          <div
            className={`h-full transition-all duration-500 ${
              gigCount >= 3 ? 'bg-rose-500' : 'bg-[#6425E8]'
            }`}
            style={{ width: `${(gigCount / maxGigs) * 100}%` }}
          />
        </div>

        {gigCount >= 3 && (
          <p className="text-xs font-semibold text-rose-600">
            You have reached your gig creation limit. Manage or delete an existing gig to release a slot and create another.
          </p>
        )}
      </div>

      {/* 3. KEY METRICS STATS GRID */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
          <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
            Active Orders
          </span>
          <div className="text-2xl font-black text-[#11112B]">
            {myOrders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled').length}
          </div>
          <Link href="/dashboard/orders" className="text-[11px] font-bold text-[#6425E8] hover:underline mt-1 block">
            View orders →
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
          <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
            My Gigs
          </span>
          <div className="text-2xl font-black text-[#11112B]">{userGigs.length}</div>
          <Link href="/dashboard/gigs" className="text-[11px] font-bold text-[#6425E8] hover:underline mt-1 block">
            Manage gigs →
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
          <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
            Submitted Proposals
          </span>
          <div className="text-2xl font-black text-[#11112B]">{myProposals.length}</div>
          <Link href="/dashboard/proposals" className="text-[11px] font-bold text-[#6425E8] hover:underline mt-1 block">
            View proposals →
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
          <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
            Completed Jobs
          </span>
          <div className="text-2xl font-black text-[#11112B]">
            {currentUser.completed_orders_count}
          </div>
          <div className="text-[11px] text-emerald-600 font-bold mt-1">
            ★ {currentUser.rating.toFixed(1)} rating
          </div>
        </div>
      </div>

      {/* 4. ACTIVE ORDERS & RECENT GIGS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Orders */}
        <div className="bg-white rounded-3xl border border-[#E8E5F3] p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-[#F0EAFF] pb-3">
            <h3 className="font-bold text-sm text-[#11112B]">Recent Orders</h3>
            <Link href="/dashboard/orders" className="text-xs font-bold text-[#6425E8] hover:underline">
              View All
            </Link>
          </div>

          {myOrders.length === 0 ? (
            <p className="text-xs text-[#74738A] py-8 text-center italic">
              No orders placed or received yet.
            </p>
          ) : (
            <div className="divide-y divide-[#F0EAFF]">
              {myOrders.slice(0, 3).map((ord) => (
                <Link
                  key={ord.id}
                  href={`/dashboard/orders/${ord.id}`}
                  className="py-3 flex items-center justify-between hover:bg-[#FAF8FE] px-2 rounded-xl transition-colors block"
                >
                  <div>
                    <span className="text-[10px] font-bold text-[#6425E8] uppercase">
                      {ord.order_number}
                    </span>
                    <h4 className="text-xs font-bold text-[#11112B] truncate max-w-xs">{ord.title}</h4>
                    <span className="text-[10px] text-[#74738A] capitalize">Status: {ord.status}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-[#11112B] block">
                      {formatPrice(ord.price)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* My Gigs Preview */}
        <div className="bg-white rounded-3xl border border-[#E8E5F3] p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-[#F0EAFF] pb-3">
            <h3 className="font-bold text-sm text-[#11112B]">My Published Gigs</h3>
            <Link href="/dashboard/gigs" className="text-xs font-bold text-[#6425E8] hover:underline">
              Manage
            </Link>
          </div>

          {userGigs.length === 0 ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-xs text-[#74738A]">You haven't published any gigs yet.</p>
              <Link href="/dashboard/gigs/create">
                <Button size="sm" variant="primary">
                  Create Your First Gig
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#F0EAFF]">
              {userGigs.map((g) => (
                <div key={g.id} className="py-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={g.cover_image_url}
                      alt={g.title}
                      className="w-12 h-9 rounded-lg object-cover"
                    />
                    <div>
                      <h4 className="text-xs font-bold text-[#11112B] line-clamp-1">{g.title}</h4>
                      <span className="text-[10px] text-[#74738A]">{formatPrice(g.starting_price)}</span>
                    </div>
                  </div>
                  <Link href={`/gig/${g.id}`}>
                    <Button size="sm" variant="ghost" className="text-xs">
                      View
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
