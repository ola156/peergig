'use client';

import React, { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { GigCard } from '@/components/marketplace/GigCard';
import { Button } from '@/components/ui/Button';

function ExploreContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || '';
  const initialQuery = searchParams.get('q') || '';

  const { categories, gigs } = useMarketplace();

  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [sortBy, setSortBy] = useState<'latest' | 'price_low' | 'price_high' | 'rating'>('latest');
  const [maxPrice, setMaxPrice] = useState<number>(100000);

  // Filter only active, non-deleted gigs
  const filteredGigs = useMemo(() => {
    return gigs
      .filter((gig) => {
        if (gig.is_deleted || gig.status !== 'active') return false;

        if (selectedCategory && gig.category_id !== selectedCategory) {
          return false;
        }

        if (gig.starting_price > maxPrice) {
          return false;
        }

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesTitle = gig.title.toLowerCase().includes(q);
          const matchesDesc = gig.description.toLowerCase().includes(q);
          const matchesTags = gig.search_tags?.some((t) => t.toLowerCase().includes(q));
          const matchesFreelancer = gig.freelancer?.full_name?.toLowerCase().includes(q);

          if (!matchesTitle && !matchesDesc && !matchesTags && !matchesFreelancer) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_low') return a.starting_price - b.starting_price;
        if (sortBy === 'price_high') return b.starting_price - a.starting_price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  }, [gigs, selectedCategory, searchQuery, sortBy, maxPrice]);

  return (
    <div className="space-y-8">
      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E5F3] shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-3 text-[#74738A]" size={18} />
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E8E5F3] bg-[#F8F7FC] text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8] focus:bg-white transition-all"
            placeholder="Search gigs, skills, or students..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end text-xs">
          <select
            className="px-3 py-2 rounded-xl border border-[#E8E5F3] bg-white text-[#11112B] focus:outline-none focus:border-[#6425E8]"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            className="px-3 py-2 rounded-xl border border-[#E8E5F3] bg-white text-[#11112B] focus:outline-none focus:border-[#6425E8]"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
          >
            <option value="latest">Sort: Latest</option>
            <option value="rating">Sort: Top Rated</option>
            <option value="price_low">Sort: Price (Low to High)</option>
            <option value="price_high">Sort: Price (High to Low)</option>
          </select>

          {(selectedCategory || searchQuery) && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setSelectedCategory('');
                setSearchQuery('');
              }}
              className="text-xs"
            >
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {/* Category Pills Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
            selectedCategory === ''
              ? 'bg-[#6425E8] text-white shadow-brand'
              : 'bg-white text-[#74738A] border border-[#E8E5F3] hover:text-[#11112B]'
          }`}
        >
          All Gigs ({gigs.filter((g) => g.status === 'active' && !g.is_deleted).length})
        </button>
        {categories.map((cat) => {
          const count = gigs.filter(
            (g) => g.category_id === cat.id && g.status === 'active' && !g.is_deleted
          ).length;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#6425E8] text-white shadow-brand'
                  : 'bg-white text-[#74738A] border border-[#E8E5F3] hover:text-[#11112B]'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Gigs Grid */}
      {filteredGigs.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#E8E5F3] shadow-card">
          <p className="text-base font-bold text-[#11112B] mb-2">No matching gigs found</p>
          <p className="text-xs text-[#74738A] max-w-sm mx-auto mb-6">
            Try adjusting your search terms or clearing your category filters.
          </p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setSelectedCategory('');
              setSearchQuery('');
            }}
          >
            Show All Gigs
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGigs.map((gig) => (
            <GigCard key={gig.id} gig={gig} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-[#11112B]">Explore Gigs Marketplace</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Hire talented University of Ibadan students for design, coding, writing, tutoring, and more.
        </p>
      </div>

      <Suspense fallback={<div className="p-12 text-center text-xs text-[#74738A]">Loading gigs...</div>}>
        <ExploreContent />
      </Suspense>
    </div>
  );
}
