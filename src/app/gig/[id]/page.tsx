'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Star,
  Clock,
  RotateCcw,
  MessageSquare,
  ShieldCheck,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Share2,
} from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatDate } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { PackageComparisonTable } from '@/components/marketplace/PackageComparisonTable';
import { Button } from '@/components/ui/Button';
import { GigPackage } from '@/lib/types';

export default function GigDetailPage() {
  const params = useParams();
  const router = useRouter();
  const gigId = params.id as string;

  const { getGigById, currentUser, getOrCreateConversation, sendMessage, reviews } = useMarketplace();
  const gig = getGigById(gigId);

  const [activeImage, setActiveImage] = useState<string>(gig?.cover_image_url || '');
  const [isOrdering, setIsOrdering] = useState(false);

  if (!gig) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#11112B] mb-2">Gig Not Found</h2>
        <p className="text-xs text-[#74738A] mb-6">
          This service may have been paused, removed, or does not exist.
        </p>
        <Link href="/explore">
          <Button variant="primary" size="sm">
            Back to Explore
          </Button>
        </Link>
      </div>
    );
  }

  const freelancer = gig.freelancer;
  const packages = gig.packages || [];
  const gigReviews = reviews.filter((r) => r.gig_id === gig.id || r.freelancer_id === gig.user_id);

  // Handle direct contact
  const handleContactFreelancer = () => {
    if (!currentUser) {
      router.push('/login');
      return;
    }
    const conv = getOrCreateConversation(gig.user_id);
    router.push(`/dashboard/messages/${conv.id}`);
  };

  // Handle proceed with selected package
  const handleSelectPackage = async (pkg: GigPackage) => {
    if (!currentUser) {
      router.push('/login');
      return;
    }

    if (currentUser.id === gig.user_id) {
      alert('You cannot order your own gig.');
      return;
    }

    // Open conversation with predefined package enquiry
    const conv = getOrCreateConversation(gig.user_id);
    await sendMessage(
      conv.id,
      gig.user_id,
      `Hello ${freelancer?.full_name}, I am interested in ordering your "${gig.title}" with the ${pkg.name} (${formatPrice(pkg.price)}). Can we finalize details?`
    );
    router.push(`/dashboard/messages/${conv.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#74738A]">
        <Link href="/explore" className="hover:text-[#6425E8]">
          Explore
        </Link>
        <ChevronRight size={14} />
        <span>{gig.category_name || 'Design'}</span>
        <ChevronRight size={14} />
        <span className="text-[#11112B] font-semibold truncate max-w-xs">{gig.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Details, Media, Description, Reviews */}
        <div className="lg:col-span-8 space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#11112B] leading-tight mb-4">
              {gig.title}
            </h1>

            {/* Freelancer Profile Row */}
            <div className="flex flex-wrap items-center gap-4 py-3 border-y border-[#F0EAFF]">
              <Link href={`/profile/${freelancer?.username || 'user'}`} className="flex items-center gap-2.5">
                <img
                  src={
                    freelancer?.avatar_url ||
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
                  }
                  alt={freelancer?.full_name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-[#6425E8]/20"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-[#11112B] hover:text-[#6425E8]">
                      {freelancer?.full_name}
                    </span>
                    {freelancer?.verification_status === 'verified' && (
                      <VerifiedBadge size="sm" />
                    )}
                  </div>
                  <p className="text-[11px] text-[#74738A]">
                    {freelancer?.department} · {freelancer?.university_name || 'University of Ibadan'}
                  </p>
                </div>
              </Link>

              <div className="h-6 w-px bg-[#E8E5F3] hidden sm:block" />

              <div className="flex items-center gap-1 text-xs font-semibold text-[#11112B]">
                <Star size={16} className="text-amber-400 fill-amber-400" />
                <span>{gig.rating > 0 ? gig.rating.toFixed(1) : 'New'}</span>
                <span className="text-[#74738A]">({gig.review_count} reviews)</span>
              </div>

              <div className="ml-auto">
                <Button size="sm" variant="outline" onClick={handleContactFreelancer} className="text-xs">
                  <MessageSquare size={14} /> Contact Student
                </Button>
              </div>
            </div>
          </div>

          {/* Main Cover & Gallery */}
          <div className="space-y-3">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#F0EAFF] border border-[#E8E5F3] shadow-sm">
              <img
                src={activeImage || gig.cover_image_url}
                alt={gig.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Gallery thumbnails */}
            {gig.gallery && gig.gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {gig.gallery.map((img) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImage(img.image_url)}
                    className={`w-20 h-14 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                      activeImage === img.image_url ? 'border-[#6425E8]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.image_url} alt="thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="bg-white rounded-2xl border border-[#E8E5F3] p-6 shadow-card space-y-4">
            <h3 className="text-base font-bold text-[#11112B] uppercase tracking-wider">
              About This Gig
            </h3>
            <p className="text-xs sm:text-sm text-[#11112B]/80 whitespace-pre-line leading-relaxed">
              {gig.description}
            </p>

            {/* Search Tags */}
            {gig.search_tags && gig.search_tags.length > 0 && (
              <div className="pt-4 border-t border-[#F0EAFF] flex flex-wrap gap-2">
                {gig.search_tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full bg-[#F0EAFF] text-[#6425E8] text-xs font-semibold"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* FAQs */}
          {gig.faqs && gig.faqs.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#E8E5F3] p-6 shadow-card space-y-4">
              <h3 className="text-base font-bold text-[#11112B] uppercase tracking-wider">
                Frequently Asked Questions
              </h3>
              <div className="divide-y divide-[#F0EAFF]">
                {gig.faqs.map((faq) => (
                  <div key={faq.id} className="py-3.5 space-y-1">
                    <p className="text-xs font-bold text-[#11112B]">Q: {faq.question}</p>
                    <p className="text-xs text-[#74738A] leading-relaxed">A: {faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews & Ratings */}
          <div className="bg-white rounded-2xl border border-[#E8E5F3] p-6 shadow-card space-y-6">
            <div className="flex items-center justify-between border-b border-[#F0EAFF] pb-4">
              <div>
                <h3 className="text-base font-bold text-[#11112B] uppercase tracking-wider">
                  Verified Reviews ({gigReviews.length})
                </h3>
                <p className="text-xs text-[#74738A]">Reviews from completed orders on PeerGig</p>
              </div>
              <div className="flex items-center gap-1.5 text-base font-black text-[#11112B]">
                <Star size={18} className="text-amber-400 fill-amber-400" />
                <span>{gig.rating > 0 ? gig.rating.toFixed(1) : '5.0'}</span>
              </div>
            </div>

            {gigReviews.length === 0 ? (
              <p className="text-xs text-[#74738A] italic">
                No reviews yet. Be the first to order and review this campus freelancer!
              </p>
            ) : (
              <div className="space-y-4">
                {gigReviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl bg-[#FAF8FE] border border-[#F0EAFF] space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-[#11112B]">Verified Buyer</span>
                        <div className="flex items-center text-amber-400">
                          {Array.from({ length: Math.round(rev.overall_rating) }).map((_, i) => (
                            <Star key={i} size={12} className="fill-amber-400" />
                          ))}
                        </div>
                      </div>
                      <span className="text-[10px] text-[#74738A]">{formatDate(rev.created_at)}</span>
                    </div>
                    <p className="text-xs text-[#11112B] leading-relaxed italic">
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: 3 Packages Comparison Table & Order CTA */}
        <div className="lg:col-span-4 space-y-6">
          <div className="sticky top-28 space-y-6">
            <h3 className="text-base font-bold text-[#11112B] uppercase tracking-wider">
              Select Package
            </h3>

            <PackageComparisonTable packages={packages} onSelectPackage={handleSelectPackage} />

            {/* Payment Policy Disclaimer Box */}
            <div className="p-4 rounded-2xl bg-white border border-[#E8E5F3] shadow-card text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#11112B]">
                <ShieldCheck size={16} className="text-[#6425E8]" />
                PeerGig Direct Agreement
              </div>
              <p className="text-[11px] text-[#74738A] leading-relaxed">
                PeerGig connects clients directly with verified university students. Payments are arranged directly between parties upon delivery approval. PeerGig does not receive, hold, or escrow funds.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
