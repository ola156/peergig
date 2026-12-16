'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function EditGigPage() {
  const params = useParams();
  const router = useRouter();
  const gigId = params.id as string;

  const { getGigById, updateGig, categories } = useMarketplace();
  const gig = getGigById(gigId);

  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [basicPrice, setBasicPrice] = useState<number>(5000);
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (gig) {
      setTitle(gig.title);
      setCategoryId(gig.category_id || '');
      setDescription(gig.description);
      setBasicPrice(gig.starting_price || 5000);
      setCoverImageUrl(gig.cover_image_url);
    }
  }, [gig]);

  if (!gig) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-[#11112B]">Gig Not Found</h2>
        <Link href="/dashboard/gigs" className="mt-4 inline-block text-xs text-[#6425E8]">
          Return to My Gigs
        </Link>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const updatedPackages = (gig.packages || []).map((p) =>
        p.package_tier === 'basic' ? { ...p, price: basicPrice } : p
      );

      const res = await updateGig(gig.id, {
        title,
        category_id: categoryId,
        description,
        starting_price: basicPrice,
        cover_image_url: coverImageUrl,
        packages: updatedPackages,
      });

      if (res.success) {
        router.push('/dashboard/gigs');
      } else {
        setError(res.error || 'Failed to update gig');
      }
    } catch (err: any) {
      setError(err.message || 'Error updating gig');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/dashboard/gigs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#74738A] hover:text-[#11112B]"
        >
          <ArrowLeft size={14} /> Back to My Gigs
        </Link>
        <span className="text-xs font-semibold text-[#6425E8] bg-[#F0EAFF] px-2.5 py-1 rounded-full">
          Editing slot preserved
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-6">
        <div>
          <h1 className="text-2xl font-black text-[#11112B]">Edit Gig Details</h1>
          <p className="text-xs text-[#74738A]">
            Editing does not consume an additional creation slot.
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <Input
            label="Gig Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Starting Price in NGN (₦)"
            type="number"
            min={1000}
            step={500}
            value={basicPrice}
            onChange={(e) => setBasicPrice(Number(e.target.value))}
            required
          />

          <Input
            label="Cover Image URL"
            value={coverImageUrl}
            onChange={(e) => setCoverImageUrl(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              rows={6}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-xs text-rose-500">{error}</p>}

          <div className="pt-2 flex justify-end gap-3">
            <Link href="/dashboard/gigs">
              <Button type="button" variant="outline" size="sm">
                Cancel
              </Button>
            </Link>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              <Save size={14} /> Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
