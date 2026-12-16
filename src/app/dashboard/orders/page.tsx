'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Briefcase, Clock, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatDate, getStatusBadgeVariant } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export default function OrdersListPage() {
  const { currentUser, orders, allUsers } = useMarketplace();
  const [filterRole, setFilterRole] = useState<'all' | 'selling' | 'buying'>('all');

  if (!currentUser) return null;

  const userOrders = orders.filter((o) => {
    if (filterRole === 'buying') return o.buyer_id === currentUser.id;
    if (filterRole === 'selling') return o.freelancer_id === currentUser.id;
    return o.buyer_id === currentUser.id || o.freelancer_id === currentUser.id;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#11112B]">My Orders</h1>
          <p className="text-xs sm:text-sm text-[#74738A] mt-1">
            Track active project deliverables, submit work, and review completed orders.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex bg-[#F0EAFF] p-1 rounded-xl text-xs font-bold self-start sm:self-auto">
          {(['all', 'selling', 'buying'] as const).map((role) => (
            <button
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-3 py-1.5 rounded-lg capitalize transition-all ${
                filterRole === role
                  ? 'bg-white text-[#6425E8] shadow-sm'
                  : 'text-[#74738A] hover:text-[#11112B]'
              }`}
            >
              {role === 'selling' ? 'As Freelancer' : role === 'buying' ? 'As Client' : 'All Orders'}
            </button>
          ))}
        </div>
      </div>

      {userOrders.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#E8E5F3] shadow-card space-y-3">
          <p className="text-base font-bold text-[#11112B]">No orders found</p>
          <p className="text-xs text-[#74738A] max-w-sm mx-auto">
            When you accept a project proposal or agree to a custom offer in chat, your active orders will appear here.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <Link href="/explore">
              <Button size="sm" variant="primary">
                Explore Gigs
              </Button>
            </Link>
            <Link href="/projects">
              <Button size="sm" variant="outline">
                Browse Projects
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card overflow-hidden">
          <div className="divide-y divide-[#F0EAFF]">
            {userOrders.map((ord) => {
              const badge = getStatusBadgeVariant(ord.status);
              const isBuyer = ord.buyer_id === currentUser.id;
              const otherUser = allUsers.find(
                (u) => u.id === (isBuyer ? ord.freelancer_id : ord.buyer_id)
              );

              return (
                <div
                  key={ord.id}
                  className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-[#FAF8FE] transition-colors"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[10px] font-extrabold text-[#6425E8] bg-[#F0EAFF] px-2 py-0.5 rounded-md">
                        {ord.order_number}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border}`}
                      >
                        {ord.status.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-[#74738A]">
                        {isBuyer ? 'Hired: ' : 'Client: '}
                        <strong>{otherUser?.full_name || 'User'}</strong>
                      </span>
                    </div>

                    <h3 className="font-bold text-sm text-[#11112B] line-clamp-1">
                      {ord.title}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-[#74738A]">
                      <span>Agreed: {formatDate(ord.created_at)}</span>
                      <span>•</span>
                      <span>{ord.delivery_days} Days Delivery</span>
                      <span>•</span>
                      <span className="font-black text-[#6425E8]">
                        {formatPrice(ord.price)}
                      </span>
                    </div>
                  </div>

                  <Link href={`/dashboard/orders/${ord.id}`} className="self-end md:self-center">
                    <Button size="sm" variant="outline" className="text-xs font-bold">
                      View Order Details <ArrowRight size={14} />
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
