'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  Users,
  Briefcase,
  GraduationCap,
  Layers,
  Palette,
  Layout,
  Code,
  PenTool,
  Video,
  Camera,
  TrendingUp,
  Share2,
} from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { GigCard } from '@/components/marketplace/GigCard';
import { Button } from '@/components/ui/Button';

// Category icon mapper
const CATEGORY_ICONS: Record<string, any> = {
  Palette,
  Layout,
  Code,
  PenTool,
  Video,
  Camera,
  TrendingUp,
  Share2,
  Briefcase,
  GraduationCap,
  Sparkles: Briefcase, // categories saved with this icon show a briefcase
  Layers,
};

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1720048169970-9c651cf17ccd?auto=format&fit=crop&q=80&w=1000';

const POPULAR_SEARCHES = ['Logo design', 'Figma', 'Python', 'SEO'];

export default function HomePage() {
  const router = useRouter();
  const { categories, gigs } = useMarketplace();
  const [searchQuery, setSearchQuery] = useState('');

  const activeGigs = gigs.filter((g) => g.status === 'active' && !g.is_deleted).slice(0, 6);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/explore');
    }
  };

  return (
    <div className="space-y-24 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#F8F7FC] pt-12 md:pt-24 pb-12">
        {/* Dot grid and soft background glows */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#6425E8_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.08]" />
        <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-[#6425E8]/15 blur-3xl" />
        <div className="pointer-events-none absolute top-20 -right-32 h-96 w-96 rounded-full bg-fuchsia-400/15 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div className="space-y-7 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/70 backdrop-blur border border-[#6425E8]/15 text-xs font-bold text-[#6425E8] shadow-sm">
              <GraduationCap size={14} />
              The student freelance marketplace
            </div>

            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black text-[#11112B] tracking-tight leading-[1.05]">
              Find skilled students.{' '}
              <span className="bg-gradient-to-r from-[#6425E8] to-fuchsia-500 bg-clip-text text-transparent">
                Get things done.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#74738A] max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Hire talented students for gigs and projects, from graphics and code to writing and more.
            </p>

            <form onSubmit={handleSearch} className="max-w-xl mx-auto lg:mx-0">
              <div className="flex items-center bg-white p-2 rounded-full shadow-xl shadow-[#6425E8]/10 border border-[#E8E5F3] focus-within:border-[#6425E8] focus-within:ring-4 focus-within:ring-[#6425E8]/10 transition-all">
                <Search className="text-[#74738A] ml-3 mr-2 shrink-0" size={20} />
                <input
                  type="text"
                  aria-label="Search services"
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#11112B] placeholder:text-[#74738A] focus:outline-none"
                  placeholder="What do you need done?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button type="submit" size="sm" variant="primary" className="rounded-full">
                  Search
                </Button>
              </div>
            </form>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 text-xs">
              <span className="font-semibold text-[#74738A]">Popular:</span>
              {POPULAR_SEARCHES.map((term) => (
                <Link
                  key={term}
                  href={`/explore?q=${encodeURIComponent(term)}`}
                  className="px-3 py-1 rounded-full bg-white border border-[#E8E5F3] font-medium text-[#11112B] hover:border-[#6425E8] hover:text-[#6425E8] transition-colors"
                >
                  {term}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <Link href="/explore">
                <Button size="lg" variant="primary" className="shadow-brand">
                  Explore Gigs <ArrowRight size={18} />
                </Button>
              </Link>
              <Link href="/projects">
                <Button size="lg" variant="outline">
                  Post a Project
                </Button>
              </Link>
            </div>
          </div>

          <div className="relative w-full max-w-md lg:max-w-none mx-auto pb-10">
            <div className="absolute inset-x-6 top-6 bottom-4 rounded-[2.5rem] bg-gradient-to-br from-[#6425E8] to-fuchsia-500 opacity-30 blur-2xl" />

            {/* Photo in a window frame */}
            <div className="relative rounded-3xl bg-white/80 backdrop-blur p-3 shadow-2xl border border-white">
              <div className="flex gap-1.5 px-2 pb-3 pt-1">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#F0EAFF]">
                <img src={HERO_IMAGE} alt="Laptop on a desk" className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="absolute bottom-0 left-4 sm:-left-6 flex items-center gap-3 p-4 rounded-2xl bg-white shadow-xl border border-[#E8E5F3]">
              <div className="w-10 h-10 rounded-xl bg-[#6425E8] text-white flex items-center justify-center shrink-0">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#11112B]">Verified student badge</p>
                <p className="text-xs text-[#74738A]">Spot verified freelancers at a glance</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: ShieldCheck, title: 'Verified students', text: 'Look for the purple badge' },
            { icon: Layers, title: 'Many services', text: 'From branding to programming' },
            { icon: Users, title: 'Direct agreements', text: 'Agree on terms peer to peer' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-[#E8E5F3] shadow-card">
              <div className="w-11 h-11 rounded-xl bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center shrink-0">
                <Icon size={22} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#11112B]">{title}</h3>
                <p className="text-xs text-[#74738A]">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. POPULAR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#11112B]">
              Browse Campus Services
            </h2>
            <p className="text-xs sm:text-sm text-[#74738A] mt-1">
              Explore skills offered by students ready to work on your next idea.
            </p>
          </div>
          <Link href="/explore" className="text-xs font-bold text-[#6425E8] hover:underline flex items-center gap-1">
            View All Services <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.icon] || Briefcase;
            return (
              <Link
                key={cat.id}
                href={`/explore?category=${cat.id}`}
                className="group p-5 bg-white rounded-2xl border border-[#E8E5F3] hover:border-[#6425E8] hover:shadow-card-hover hover:-translate-y-1 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-[#F0EAFF] text-[#6425E8] group-hover:bg-[#6425E8] group-hover:text-white transition-colors flex items-center justify-center mb-3">
                  <Icon size={20} />
                </div>
                <h3 className="font-bold text-sm text-[#11112B] group-hover:text-[#6425E8] transition-colors mb-1 truncate">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-[#74738A] line-clamp-1">{cat.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. POPULAR GIGS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F0EAFF] text-xs font-bold text-[#6425E8] mb-2">
              Featured Talent
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#11112B]">
              Trending Gigs on Campus
            </h2>
            <p className="text-xs sm:text-sm text-[#74738A] mt-1">
              Published gigs from student freelancers.
            </p>
          </div>
          <Link href="/explore" className="text-xs font-bold text-[#6425E8] hover:underline flex items-center gap-1">
            See More Gigs <ArrowRight size={14} />
          </Link>
        </div>

        {activeGigs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeGigs.map((gig) => (
              <GigCard key={gig.id} gig={gig} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 px-4 rounded-3xl bg-white border border-[#E8E5F3] p-8 space-y-3">
            <Briefcase className="mx-auto text-[#6425E8]" size={36} />
            <h3 className="text-base font-bold text-[#11112B]">No Gigs Published Yet</h3>
            <p className="text-xs text-[#74738A] max-w-md mx-auto">
              Be the first campus talent to offer your services! Create up to 3 gigs showcasing your skills.
            </p>
            <div className="pt-2">
              <Link href="/dashboard/gigs/create">
                <Button variant="primary" size="sm">
                  Publish Your First Gig
                </Button>
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* 5. HOW PEERGIG WORKS */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-white rounded-3xl border border-[#E8E5F3] shadow-card">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl sm:text-3xl font-black text-[#11112B]">
            How PeerGig Works
          </h2>
          <p className="text-xs sm:text-sm text-[#74738A] mt-2">
            A single student account lets you hire talent or offer your skills.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* For Clients */}
          <div className="space-y-6 p-6 rounded-2xl bg-[#FAF8FE] border border-[#F0EAFF]">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#6425E8] text-white font-black text-sm flex items-center justify-center">
                1
              </span>
              <h3 className="text-lg font-bold text-[#11112B]">For Clients & Employers</h3>
            </div>

            <ol className="space-y-4 text-xs text-[#11112B]">
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#F0EAFF] text-[#6425E8] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                <div>
                  <strong>Explore services or post a project:</strong> Browse pre-packaged gigs or post specific project requirements with budget and timeline.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#F0EAFF] text-[#6425E8] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                <div>
                  <strong>Connect with talented students:</strong> Review verified profiles, portfolios, and compare incoming proposals.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#F0EAFF] text-[#6425E8] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                <div>
                  <strong>Agree on terms & start order:</strong> Accept a proposal or custom offer to generate an order agreement.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#F0EAFF] text-[#6425E8] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
                <div>
                  <strong>Receive completed work:</strong> Review deliverables, request revisions if needed, approve, and review your student freelancer.
                </div>
              </li>
            </ol>
          </div>

          {/* For Freelancers */}
          <div className="space-y-6 p-6 rounded-2xl bg-[#FAF8FE] border border-[#F0EAFF]">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-full bg-[#11112B] text-white font-black text-sm flex items-center justify-center">
                2
              </span>
              <h3 className="text-lg font-bold text-[#11112B]">For Student Freelancers</h3>
            </div>

            <ol className="space-y-4 text-xs text-[#11112B]">
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#F0EAFF] text-[#6425E8] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">1</span>
                <div>
                  <strong>Create your free account:</strong> Register with your university or personal email.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#F0EAFF] text-[#6425E8] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">2</span>
                <div>
                  <strong>Verify student status:</strong> Complete university email verification or submit student ID evidence for the purple badge.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#F0EAFF] text-[#6425E8] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">3</span>
                <div>
                  <strong>Build your professional profile:</strong> Add your skills, bio, department, and portfolio items.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#F0EAFF] text-[#6425E8] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">4</span>
                <div>
                  <strong>Publish gigs or submit proposals:</strong> Create up to 3 specialized gigs with 3-tier pricing or apply for posted campus projects.
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-[#F0EAFF] text-[#6425E8] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">5</span>
                <div>
                  <strong>Complete work and build your reputation:</strong> Deliver great results, earn directly, and earn verified ratings.
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* 6. FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-br from-[#6425E8] to-[#11112B] text-white p-10 md:p-16 overflow-hidden text-center shadow-brand">
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Your Skills Deserve an Opportunity.
            </h2>
            <p className="text-sm sm:text-base text-[#F0EAFF]/90 leading-relaxed">
              Join PeerGig and connect with opportunities within and beyond your campus. Showcase your talent, complete jobs, and start earning today.
            </p>
            <div className="pt-2">
              <Link href="/signup">
                <Button size="lg" className="bg-white text-[#6425E8] hover:bg-[#F0EAFF] font-black shadow-lg">
                  Get Started Now
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}