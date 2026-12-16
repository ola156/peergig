'use client';

import React from 'react';
import Link from 'next/link';
import {
  Sparkles,
  PlusCircle,
  Eye,
  Edit3,
  Trash2,
  PauseCircle,
  PlayCircle,
  AlertCircle,
} from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatDate, getStatusBadgeVariant } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export default function MyGigsPage() {
  const { currentUser, gigs, getUserGigCount, canCreateGig, deleteGig, updateGig } =
    useMarketplace();

  if (!currentUser) return null;

  const gigCount = getUserGigCount();
  const maxGigs = 3;
  const userGigs = gigs.filter((g) => g.user_id === currentUser.id && !g.is_deleted);

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"? This will release 1 gig slot.`)) {
      await deleteGig(id);
    }
  };

  const handleTogglePause = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'paused' ? 'active' : 'paused';
    await updateGig(id, { status: nextStatus as any });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title & Create Gig Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#11112B]">My Gigs Management</h1>
          <p className="text-xs sm:text-sm text-[#74738A] mt-1">
            Manage your service offerings, edit packages, or delete gigs to release slots.
          </p>
        </div>

        <div>
          {canCreateGig() ? (
            <Link href="/dashboard/gigs/create">
              <Button size="md" variant="primary" className="shadow-brand text-xs font-bold">
                <PlusCircle size={16} /> Create New Gig
              </Button>
            </Link>
          ) : (
            <Button size="md" variant="primary" disabled className="text-xs font-bold opacity-50">
              <PlusCircle size={16} /> Gig Limit Reached (3/3)
            </Button>
          )}
        </div>
      </div>

      {/* Gig Usage Tracker Bar */}
      <div className="p-6 rounded-3xl bg-white border border-[#E8E5F3] shadow-card space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-[#6425E8]" />
            <h3 className="font-extrabold text-sm text-[#11112B]">
              Gig Limit: {gigCount} / {maxGigs} Gigs Created
            </h3>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full ${
              gigCount >= 3 ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {maxGigs - gigCount} Slot{maxGigs - gigCount === 1 ? '' : 's'} Remaining
          </span>
        </div>

        <div className="w-full h-3 bg-[#F0EAFF] rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              gigCount >= 3 ? 'bg-rose-500' : 'bg-[#6425E8]'
            }`}
            style={{ width: `${(gigCount / maxGigs) * 100}%` }}
          />
        </div>

        {gigCount >= 3 ? (
          <p className="text-xs text-rose-600 font-semibold">
            You have reached your gig creation limit. Manage or delete an existing gig to release a slot and create another.
          </p>
        ) : (
          <p className="text-xs text-[#74738A]">
            Each freelancer can showcase up to 3 specialized gigs. Deleting a gig releases its slot immediately.
          </p>
        )}
      </div>

      {/* Gigs List */}
      {userGigs.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#E8E5F3] shadow-card space-y-3">
          <p className="text-base font-bold text-[#11112B]">No gigs published yet</p>
          <p className="text-xs text-[#74738A] max-w-sm mx-auto">
            Turn your skills into earnings. Create your first service gig using our guided wizard.
          </p>
          <Link href="/dashboard/gigs/create">
            <Button size="sm" variant="primary">
              Create Your First Gig
            </Button>
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card overflow-hidden">
          <div className="divide-y divide-[#F0EAFF]">
            {userGigs.map((gig) => {
              const badge = getStatusBadgeVariant(gig.status);
              return (
                <div
                  key={gig.id}
                  className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-[#FAF8FE] transition-colors"
                >
                  {/* Gig Preview */}
                  <div className="flex items-start gap-4 flex-1">
                    <img
                      src={gig.cover_image_url}
                      alt={gig.title}
                      className="w-24 h-16 rounded-xl object-cover border border-[#E8E5F3] flex-shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border}`}
                        >
                          {gig.status}
                        </span>
                        <span className="text-xs text-[#74738A]">
                          Created {formatDate(gig.created_at)}
                        </span>
                      </div>
                      <h3 className="font-bold text-sm text-[#11112B] line-clamp-1">
                        {gig.title}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-[#74738A]">
                        <span>Category: {gig.category_name}</span>
                        <span>•</span>
                        <span className="font-bold text-[#6425E8]">
                          From {formatPrice(gig.starting_price)}
                        </span>
                        <span>•</span>
                        <span>{gig.orders_count} orders completed</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end md:self-center">
                    <Link href={`/gig/${gig.id}`}>
                      <Button size="sm" variant="outline" className="text-xs" title="Preview Gig">
                        <Eye size={14} /> View
                      </Button>
                    </Link>

                    <Link href={`/dashboard/gigs/${gig.id}/edit`}>
                      <Button size="sm" variant="outline" className="text-xs" title="Edit Gig">
                        <Edit3 size={14} /> Edit
                      </Button>
                    </Link>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleTogglePause(gig.id, gig.status)}
                      className="text-xs"
                      title={gig.status === 'paused' ? 'Reactivate Gig' : 'Pause Gig'}
                    >
                      {gig.status === 'paused' ? (
                        <PlayCircle size={14} className="text-emerald-600" />
                      ) : (
                        <PauseCircle size={14} className="text-amber-600" />
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(gig.id, gig.title)}
                      className="text-xs"
                      title="Delete Gig (Releases 1 slot)"
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
