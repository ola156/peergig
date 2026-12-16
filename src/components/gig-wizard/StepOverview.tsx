'use client';

import React from 'react';
import { Input } from '@/components/ui/Input';
import { useMarketplace } from '@/lib/store/marketplace-store';

interface StepOverviewProps {
  data: any;
  onChange: (fields: any) => void;
}

export function StepOverview({ data, onChange }: StepOverviewProps) {
  const { categories } = useMarketplace();

  const selectedCategory = categories.find((c) => c.id === data.category_id);

  const handleAddTag = (tag: string) => {
    const trimmed = tag.trim().toLowerCase();
    if (trimmed && !data.search_tags?.includes(trimmed) && (data.search_tags?.length || 0) < 5) {
      onChange({ search_tags: [...(data.search_tags || []), trimmed] });
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onChange({
      search_tags: data.search_tags?.filter((t: string) => t !== tagToRemove) || [],
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-[#11112B]">Gig Overview</h3>
        <p className="text-xs text-[#74738A]">
          Choose a clear, catchy title and accurate category so campus clients can easily discover your gig.
        </p>
      </div>

      {/* Gig Title */}
      <div>
        <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
          Gig Title <span className="text-rose-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-4 top-3 text-sm font-medium text-[#74738A]">
            I will
          </span>
          <input
            type="text"
            className="w-full pl-16 pr-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-sm text-[#11112B] focus:outline-none focus:border-[#6425E8] focus:ring-2 focus:ring-[#6425E8]/10"
            placeholder="design a modern logo for your campus brand or startup"
            value={data.title ? data.title.replace(/^I will\s*/i, '') : ''}
            onChange={(e) => onChange({ title: `I will ${e.target.value}` })}
            maxLength={100}
            required
          />
        </div>
        <p className="mt-1 text-xs text-[#74738A] flex justify-between">
          <span>Example: I will build a mobile-responsive landing page for your startup</span>
          <span>{(data.title?.length || 0)}/100 max</span>
        </p>
      </div>

      {/* Category & Subcategory */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
            Category <span className="text-rose-500">*</span>
          </label>
          <select
            className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-sm text-[#11112B] focus:outline-none focus:border-[#6425E8]"
            value={data.category_id || ''}
            onChange={(e) => onChange({ category_id: e.target.value, subcategory: '' })}
            required
          >
            <option value="">Select a Category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
            Subcategory
          </label>
          <select
            className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-sm text-[#11112B] focus:outline-none focus:border-[#6425E8] disabled:bg-[#F8F7FC] disabled:opacity-50"
            value={data.subcategory || ''}
            onChange={(e) => onChange({ subcategory: e.target.value })}
            disabled={!selectedCategory}
          >
            <option value="">Select a Subcategory</option>
            {selectedCategory?.subcategories.map((sc, idx) => (
              <option key={idx} value={sc}>
                {sc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Search Tags */}
      <div>
        <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
          Search Tags (Up to 5)
        </label>
        <input
          type="text"
          className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-sm text-[#11112B] focus:outline-none focus:border-[#6425E8]"
          placeholder="Type a tag and press Enter (e.g. logo, figma, python)"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddTag((e.target as HTMLInputElement).value);
              (e.target as HTMLInputElement).value = '';
            }
          }}
        />
        <div className="flex flex-wrap gap-2 mt-2.5">
          {data.search_tags?.map((tag: string, idx: number) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0EAFF] text-[#6425E8] text-xs font-semibold"
            >
              #{tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="hover:text-rose-600 font-bold ml-1"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
