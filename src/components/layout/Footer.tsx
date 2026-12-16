import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#11112B] text-white pt-16 pb-24 md:pb-16 mt-20 border-t border-[#1F1F45]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-white/10">
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-[#6425E8] flex items-center justify-center text-white font-black text-xl">
                P
              </div>
              <span className="text-2xl font-black tracking-tight text-white">
                Peer<span className="text-[#6425E8]">Gig</span>
              </span>
            </Link>
            <p className="text-sm text-[#A09FB5] max-w-sm leading-relaxed">
              Where Campus Talent Meets Opportunity. Connecting talented university students with clients, businesses, and organizations for gigs and projects.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-[#C4B5FD]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Pilot Live at University of Ibadan (UI), Nigeria
            </div>
          </div>

          {/* Column 1: Marketplace */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Marketplace
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A09FB5]">
              <li>
                <Link href="/explore" className="hover:text-white transition-colors">
                  Explore Gigs
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-white transition-colors">
                  Browse Projects
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-white transition-colors">
                  Post a Project
                </Link>
              </li>
              <li>
                <Link href="/dashboard/gigs/create" className="hover:text-white transition-colors">
                  Become a Freelancer
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Trust & Community */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Trust & Campus
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A09FB5]">
              <li>
                <Link href="/verify" className="hover:text-white transition-colors">
                  Student Verification
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About PeerGig
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-white transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-white transition-colors">
                  Help & FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Legal & Payment Notice */}
          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Policies
            </h4>
            <ul className="space-y-2.5 text-sm text-[#A09FB5]">
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-xs text-[#6425E8] hover:underline">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Policy Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#74738A]">
          <p>
            © {new Date().getFullYear()} PeerGig. Built for students. PeerGig is a talent discovery and project workflow platform. Direct peer payments are settled between parties; PeerGig does not receive, hold, or escrow funds.
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-[#A09FB5]">
              UI Campus Initiative
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
