'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, Check, ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatRelativeTime } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export default function NotificationsPage() {
  const { currentUser, notifications, markNotificationAsRead } = useMarketplace();
  if (!currentUser) return null;

  const userNotifs = notifications.filter((n) => n.user_id === currentUser.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-[#11112B]">Notifications</h1>
          <p className="text-xs sm:text-sm text-[#74738A] mt-1">
            Real-time updates regarding your gigs, proposals, orders, and student verification.
          </p>
        </div>
      </div>

      {userNotifs.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#E8E5F3] shadow-card space-y-2">
          <Bell className="mx-auto text-[#74738A]" size={32} />
          <p className="text-sm font-bold text-[#11112B]">No notifications right now</p>
          <p className="text-xs text-[#74738A]">We will alert you when orders, messages, or verifications update.</p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card overflow-hidden">
          <div className="divide-y divide-[#F0EAFF]">
            {userNotifs.map((notif) => (
              <div
                key={notif.id}
                onClick={() => markNotificationAsRead(notif.id)}
                className={`p-5 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                  !notif.is_read ? 'bg-[#F0EAFF]/40 border-l-4 border-[#6425E8]' : 'hover:bg-[#FAF8FE]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm text-[#11112B]">{notif.title}</h3>
                    {!notif.is_read && (
                      <span className="w-2 h-2 rounded-full bg-[#6425E8]" />
                    )}
                  </div>
                  <p className="text-xs text-[#11112B]/80 leading-relaxed">{notif.message}</p>
                  <span className="text-[10px] text-[#74738A] block pt-1">
                    {formatRelativeTime(notif.created_at)}
                  </span>
                </div>

                {notif.link && (
                  <Link href={notif.link} className="self-center flex-shrink-0">
                    <Button size="sm" variant="ghost" className="text-xs">
                      View <ArrowRight size={14} />
                    </Button>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
