'use client';

import React, { useState } from 'react';
import { Upload, Image as ImageIcon, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface StepGalleryProps {
  data: any;
  onChange: (fields: any) => void;
}

const SAMPLE_PRESETS = [
  {
    name: 'Modern Branding',
    url: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800',
  },
  {
    name: 'UI/UX Mobile Design',
    url: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&q=80&w=800',
  },
  {
    name: 'Web Code & Tech',
    url: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800',
  },
  {
    name: 'Copywriting & Content',
    url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800',
  },
];

export function StepGallery({ data, onChange }: StepGalleryProps) {
  const [coverUrl, setCoverUrl] = useState(data.cover_image_url || '');

  const handleSetCover = (url: string) => {
    setCoverUrl(url);
    onChange({
      cover_image_url: url,
      gallery: [{ id: 'gal-cover', image_url: url, is_cover: true, sort_order: 1 }],
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-[#11112B]">Gig Gallery & Showcase</h3>
        <p className="text-xs text-[#74738A]">
          Add a high-quality cover image to attract clients on the Explore Gigs marketplace.
        </p>
      </div>

      {/* Main Cover Preview */}
      <div>
        <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-2">
          Cover Image <span className="text-rose-500">*</span>
        </label>

        {coverUrl ? (
          <div className="relative aspect-[16/9] max-w-md rounded-2xl overflow-hidden border-2 border-[#6425E8] shadow-md group">
            <img src={coverUrl} alt="Gig cover" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-[#11112B]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  setCoverUrl('');
                  onChange({ cover_image_url: '' });
                }}
              >
                <Trash2 size={14} /> Remove Image
              </Button>
            </div>
          </div>
        ) : (
          <div className="p-8 border-2 border-dashed border-[#C4B5FD] rounded-2xl text-center bg-[#FAF8FE] max-w-md">
            <ImageIcon className="mx-auto text-[#6425E8] mb-2" size={36} />
            <p className="text-xs font-bold text-[#11112B] mb-1">
              Select or paste a cover image URL
            </p>
            <p className="text-[11px] text-[#74738A] mb-4">
              JPG, PNG, or WebP. 16:9 ratio recommended.
            </p>
          </div>
        )}
      </div>

      {/* Image URL input */}
      <div className="max-w-md">
        <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
          Or paste image URL directly
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            className="flex-1 px-4 py-2 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
            placeholder="https://example.com/image.jpg"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
          />
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => handleSetCover(coverUrl)}
          >
            Apply
          </Button>
        </div>
      </div>

      {/* Quick Presets */}
      <div>
        <label className="block text-xs font-semibold text-[#74738A] uppercase tracking-wider mb-2">
          Choose from curated portfolio samples:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
          {SAMPLE_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSetCover(preset.url)}
              className={`group relative rounded-xl overflow-hidden aspect-[4/3] border-2 transition-all ${
                coverUrl === preset.url ? 'border-[#6425E8] ring-2 ring-[#6425E8]/20' : 'border-[#E8E5F3] hover:border-[#6425E8]/50'
              }`}
            >
              <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-2 text-[10px] font-bold text-white text-left">
                {preset.name}
              </div>
              {coverUrl === preset.url && (
                <div className="absolute top-1 right-1 bg-[#6425E8] text-white rounded-full p-0.5">
                  <CheckCircle2 size={12} />
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
