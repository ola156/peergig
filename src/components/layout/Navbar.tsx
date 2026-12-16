'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  MessageSquare,
  Bell,
  User,
  ChevronDown,
  PlusCircle,
  Briefcase,
  Layers,
  Shield,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { Button } from '@/components/ui/Button';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout, totalUnreadMessages, totalUnreadNotifications } =
    useMarketplace();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const handleSignOut = async () => {
    setIsProfileOpen(false);
    await logout();
    router.push('/login');
  };

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Explore Gigs', href: '/explore' },
    { label: 'Projects', href: '/projects' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'About', href: '/about' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 rounded-xl bg-[#6425E8] flex items-center justify-center text-white font-black text-xl shadow-brand group-hover:scale-105 transition-transform">
              P
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight text-[#11112B]">
                Peer<span className="text-[#6425E8]">Gig</span>
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#6425E8] bg-[#F0EAFF]'
                      : 'text-[#11112B] hover:text-[#6425E8] hover:bg-[#F8F7FC]'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Action Icons & Auth Profile */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              {/* Messages with Real-time Unread Badge */}
              <Link
                href="/dashboard/messages"
                className="relative p-2.5 rounded-full text-[#11112B] hover:text-[#6425E8] hover:bg-[#F0EAFF] transition-colors"
                title="Messages"
              >
                <MessageSquare size={20} />
                {totalUnreadMessages > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-[#6425E8] text-white text-[11px] font-bold flex items-center justify-center animate-pulse">
                    {totalUnreadMessages > 99 ? '99+' : totalUnreadMessages}
                  </span>
                )}
              </Link>

              {/* Notifications with Unread Badge */}
              <Link
                href="/dashboard/notifications"
                className="relative p-2.5 rounded-full text-[#11112B] hover:text-[#6425E8] hover:bg-[#F0EAFF] transition-colors"
                title="Notifications"
              >
                <Bell size={20} />
                {totalUnreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center">
                    {totalUnreadNotifications}
                  </span>
                )}
              </Link>

              {/* User Avatar & Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-full hover:bg-[#F8F7FC] border border-transparent hover:border-[#E8E5F3] transition-all"
                >
                  <img
                    src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'}
                    alt={currentUser.full_name}
                    className="w-9 h-9 rounded-full object-cover ring-2 ring-[#6425E8]/20"
                  />
                  <ChevronDown size={14} className="text-[#74738A] hidden sm:block" />
                </button>

                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#E8E5F3] p-2 z-50 animate-in fade-in zoom-in-95">
                    {/* User Info Header */}
                    <div className="p-3 border-b border-[#F0EAFF]">
                      <div className="font-bold text-sm text-[#11112B] truncate">{currentUser.full_name}</div>
                      <div className="text-xs text-[#74738A] truncate">@{currentUser.username}</div>
                      {currentUser.verification_status === 'verified' && (
                        <div className="mt-2">
                          <VerifiedBadge size="sm" />
                        </div>
                      )}
                    </div>

                    {/* Nav Actions */}
                    <div className="py-2 text-sm text-[#11112B]">
                      <Link
                        href="/dashboard"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F0EAFF] hover:text-[#6425E8] transition-colors"
                      >
                        <Layers size={16} />
                        <span>User Dashboard</span>
                      </Link>

                      <Link
                        href={`/profile/${currentUser.username}`}
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F0EAFF] hover:text-[#6425E8] transition-colors"
                      >
                        <User size={16} />
                        <span>Public Profile</span>
                      </Link>

                      <Link
                        href="/dashboard/gigs"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F0EAFF] hover:text-[#6425E8] transition-colors"
                      >
                        <Sparkles size={16} />
                        <span>My Gigs</span>
                      </Link>

                      <Link
                        href="/dashboard/orders"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F0EAFF] hover:text-[#6425E8] transition-colors"
                      >
                        <Briefcase size={16} />
                        <span>My Orders</span>
                      </Link>

                      <Link
                        href="/verify"
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#F0EAFF] hover:text-[#6425E8] transition-colors"
                      >
                        <Shield size={16} />
                        <span>Student Verification</span>
                      </Link>

                      {/* Admin Link if role is admin */}
                      {currentUser.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#F0EAFF] text-[#6425E8] font-semibold hover:bg-[#E4D7FF] transition-colors mt-1"
                        >
                          <Shield size={16} />
                          <span>Admin Control Center</span>
                        </Link>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#F0EAFF]">
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <LogOut size={16} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/signup">
                <Button variant="primary" size="sm">
                  Join PeerGig
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
