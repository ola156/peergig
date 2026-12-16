'use client';

import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  Sparkles,
  FolderKanban,
  FileText,
  Briefcase,
  AlertTriangle,
  Building,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export default function AdminDashboardPage() {
  const {
    currentUser,
    allUsers,
    gigs,
    projects,
    proposals,
    orders,
    verifications,
    reports,
    universities,
    categories,
    switchUser,
  } = useMarketplace();

  // Enforce admin permission check
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-2xl font-black text-[#11112B]">Administrator Access Restricted</h2>
        <p className="text-xs text-[#74738A]">
          You are currently signed in as a regular user ({currentUser?.full_name || 'Guest'}). Only accounts with administrative role permissions can access the moderation panel.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link href="/dashboard">
            <Button size="sm" variant="outline">
              User Dashboard
            </Button>
          </Link>
          <Link href="/login">
            <Button size="sm" variant="primary">
              Log in as Administrator
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Real database metrics calculations
  const totalUsers = allUsers.length;
  const verifiedUsers = allUsers.filter((u) => u.verification_status === 'verified').length;
  const pendingVerifications = verifications.filter((v) => v.status === 'pending').length;
  const activeGigsCount = gigs.filter((g) => g.status === 'active' && !g.is_deleted).length;
  const publishedProjectsCount = projects.filter((p) => p.status === 'open').length;
  const totalProposalsCount = proposals.length;
  const activeOrdersCount = orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'completed').length;
  const pendingReportsCount = reports.filter((r) => r.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0EAFF] text-xs font-bold text-[#6425E8] mb-2">
            <ShieldCheck size={16} /> Campus Administrator Portal
          </div>
          <h1 className="text-3xl font-black text-[#11112B]">
            Platform Administration & Moderation
          </h1>
          <p className="text-xs sm:text-sm text-[#74738A] mt-1">
            Oversee user accounts, student verifications, gig approvals, and institutional pilot settings.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[#74738A]">
            Signed in as: <strong className="text-[#11112B]">{currentUser.full_name}</strong>
          </span>
        </div>
      </div>

      {/* Real Database Statistics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
          <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
            Total Users
          </span>
          <div className="text-2xl font-black text-[#11112B]">{totalUsers}</div>
          <span className="text-[11px] text-emerald-600 font-semibold">
            {verifiedUsers} Verified
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
          <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
            Pending Verifications
          </span>
          <div className="text-2xl font-black text-[#6425E8]">{pendingVerifications}</div>
          <Link href="/admin/verifications" className="text-[11px] text-[#6425E8] font-bold hover:underline block">
            Review queue →
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
          <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
            Active Gigs
          </span>
          <div className="text-2xl font-black text-[#11112B]">{activeGigsCount}</div>
          <Link href="/admin/gigs" className="text-[11px] text-[#6425E8] font-bold hover:underline block">
            Moderate gigs →
          </Link>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
          <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
            Open Projects
          </span>
          <div className="text-2xl font-black text-[#11112B]">{publishedProjectsCount}</div>
          <span className="text-[11px] text-[#74738A]">{totalProposalsCount} Proposals</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
          <span className="text-[10px] font-bold text-[#74738A] uppercase tracking-wider block mb-1">
            Active Orders
          </span>
          <div className="text-2xl font-black text-[#11112B]">{activeOrdersCount}</div>
          <span className="text-[11px] text-emerald-600 font-semibold">
            {completedOrdersCount} Completed
          </span>
        </div>
      </div>

      {/* Admin Modules Navigation Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <Link
          href="/admin/verifications"
          className="group p-6 rounded-3xl bg-white border border-[#E8E5F3] hover:border-[#6425E8] shadow-card hover:shadow-card-hover transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <ShieldCheck size={24} />
          </div>
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-base text-[#11112B]">Verification Management</h3>
            {pendingVerifications > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                {pendingVerifications} Pending
              </span>
            )}
          </div>
          <p className="text-xs text-[#74738A] leading-relaxed">
            Review student ID cards, registration documents, approve university statuses, or reject with reason.
          </p>
        </Link>

        <Link
          href="/admin/users"
          className="group p-6 rounded-3xl bg-white border border-[#E8E5F3] hover:border-[#6425E8] shadow-card hover:shadow-card-hover transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <Users size={24} />
          </div>
          <h3 className="font-bold text-base text-[#11112B] mb-1">User Management</h3>
          <p className="text-xs text-[#74738A] leading-relaxed">
            Inspect all student and client profiles, verify academic levels, and suspend or reactivate accounts.
          </p>
        </Link>

        <Link
          href="/admin/gigs"
          className="group p-6 rounded-3xl bg-white border border-[#E8E5F3] hover:border-[#6425E8] shadow-card hover:shadow-card-hover transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <Sparkles size={24} />
          </div>
          <h3 className="font-bold text-base text-[#11112B] mb-1">Gig Moderation</h3>
          <p className="text-xs text-[#74738A] leading-relaxed">
            Ensure freelance services follow quality standards, check package pricing, and enforce 3-gig account caps.
          </p>
        </Link>

        <Link
          href="/admin/projects"
          className="group p-6 rounded-3xl bg-white border border-[#E8E5F3] hover:border-[#6425E8] shadow-card hover:shadow-card-hover transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <FolderKanban size={24} />
          </div>
          <h3 className="font-bold text-base text-[#11112B] mb-1">Project Moderation</h3>
          <p className="text-xs text-[#74738A] leading-relaxed">
            Moderate job postings, review budget bounds, and verify proposal compliance.
          </p>
        </Link>

        <Link
          href="/admin/universities"
          className="group p-6 rounded-3xl bg-white border border-[#E8E5F3] hover:border-[#6425E8] shadow-card hover:shadow-card-hover transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <Building size={24} />
          </div>
          <h3 className="font-bold text-base text-[#11112B] mb-1">University Management</h3>
          <p className="text-xs text-[#74738A] leading-relaxed">
            Configure approved student email domains (<code className="text-[#6425E8]">@stu.ui.edu.ng</code>) and expansion institutions.
          </p>
        </Link>

        <Link
          href="/admin/categories"
          className="group p-6 rounded-3xl bg-white border border-[#E8E5F3] hover:border-[#6425E8] shadow-card hover:shadow-card-hover transition-all"
        >
          <div className="w-12 h-12 rounded-2xl bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
            <FileText size={24} />
          </div>
          <h3 className="font-bold text-base text-[#11112B] mb-1">Category Management</h3>
          <p className="text-xs text-[#74738A] leading-relaxed">
            Manage the 12 core service categories, icons, and subcategories.
          </p>
        </Link>
      </div>
    </div>
  );
}
