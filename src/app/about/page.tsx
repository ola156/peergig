import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, GraduationCap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Hero */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0EAFF] text-xs font-bold text-[#6425E8]">
          Our Mission & Vision
        </span>
        <h1 className="text-4xl sm:text-5xl font-black text-[#11112B] tracking-tight">
          Where Campus Talent Meets Opportunity.
        </h1>
        <p className="text-base text-[#74738A] leading-relaxed">
          PeerGig is a student-focused freelance marketplace connecting talented university students with individuals, businesses, and organizations that need professional services.
        </p>
      </div>

      {/* Origin Story */}
      <div className="p-8 sm:p-12 rounded-3xl bg-white border border-[#E8E5F3] shadow-card space-y-6">
        <h2 className="text-2xl font-bold text-[#11112B]">
          Starting at the University of Ibadan, Nigeria
        </h2>
        <div className="space-y-4 text-sm text-[#11112B]/80 leading-relaxed">
          <p>
            Nigerian university campuses are powerhouses of creativity, technical expertise, and raw talent. From self-taught software engineers building full-stack applications in their hostels to fine artists designing brand identities and writers producing sharp content, students have proven skills ready for commercial work.
          </p>
          <p>
            Yet traditional international freelancing platforms often pose high payment barriers, identity verification friction, and steep competition against established global agencies.
          </p>
          <p>
            <strong>PeerGig solves this:</strong> by providing an authentic, trusted student freelance ecosystem with institutional verification, local currency agreements in Nigerian Naira (₦), and a clean workflow combining the best of Fiverr and Upwork.
          </p>
        </div>
      </div>

      {/* Expansion Plan */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-[#E8E5F3] shadow-sm space-y-2">
          <div className="text-lg font-black text-[#6425E8]">Phase 1: UI Pilot</div>
          <p className="text-xs text-[#74738A] leading-relaxed">
            Controlled initial launch at the University of Ibadan with verified faculty domains (<code className="text-[#6425E8]">@stu.ui.edu.ng</code>).
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-white border border-[#E8E5F3] shadow-sm space-y-2">
          <div className="text-lg font-black text-[#6425E8]">Phase 2: Nigeria</div>
          <p className="text-xs text-[#74738A] leading-relaxed">
            Expansion to premier Nigerian institutions including OAU, UNILAG, UNIBEN, FUTA, and ABU.
          </p>
        </div>
        <div className="p-6 rounded-2xl bg-white border border-[#E8E5F3] shadow-sm space-y-2">
          <div className="text-lg font-black text-[#6425E8]">Phase 3: Pan-Africa</div>
          <p className="text-xs text-[#74738A] leading-relaxed">
            Uniting campus talent across African universities, connecting students directly to global businesses.
          </p>
        </div>
      </div>

      {/* CTA */}
      <div className="text-center pt-8">
        <Link href="/signup">
          <Button size="lg" variant="primary" className="shadow-brand">
            Join the PeerGig Pilot <ArrowRight size={18} />
          </Button>
        </Link>
      </div>
    </div>
  );
}
