'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatRelativeTime } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';

export function ConversationList() {
  const pathname = usePathname();
  const { conversations, messages, currentUser, allUsers, getConversationUnreadCount } =
    useMarketplace();

  return (
    <div className="bg-white rounded-2xl border border-[#E8E5F3] overflow-hidden shadow-card">
      <div className="p-4 border-b border-[#F0EAFF] bg-[#FAF8FE]">
        <h3 className="font-bold text-sm text-[#11112B]">Conversations</h3>
        <p className="text-[11px] text-[#74738A]">Direct messages with campus clients & talent</p>
      </div>

      <div className="divide-y divide-[#F0EAFF]">
        {conversations.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#74738A]">
            No conversations yet. Discover gigs or post a project to start chatting.
          </div>
        ) : (
          conversations.map((conv) => {
            const unreadCount = getConversationUnreadCount(conv.id);
            const isSelected = pathname === `/dashboard/messages/${conv.id}`;

            // Find other participant
            const convMsgs = messages.filter((m) => m.conversation_id === conv.id);
            const otherMsg =
              convMsgs.find((m) => m.sender_id !== currentUser?.id) ||
              convMsgs.find((m) => m.recipient_id !== currentUser?.id);
            const otherId = otherMsg
              ? otherMsg.sender_id === currentUser?.id
                ? otherMsg.recipient_id
                : otherMsg.sender_id
              : undefined;
            const otherUser = allUsers.find((u) => u.id === otherId) || allUsers[0];

            return (
              <Link
                key={conv.id}
                href={`/dashboard/messages/${conv.id}`}
                className={`flex items-start gap-3 p-4 transition-colors hover:bg-[#F8F7FC] ${
                  isSelected ? 'bg-[#F0EAFF]/50 border-l-4 border-[#6425E8]' : ''
                }`}
              >
                <div className="relative flex-shrink-0">
                  <img
                    src={
                      otherUser?.avatar_url ||
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
                    }
                    alt={otherUser?.full_name}
                    className="w-11 h-11 rounded-full object-cover ring-2 ring-[#6425E8]/20"
                  />
                  {otherUser?.verification_status === 'verified' && (
                    <div className="absolute -bottom-1 -right-1">
                      <VerifiedBadge size="sm" showText={false} />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-xs truncate ${
                        unreadCount > 0 ? 'font-black text-[#11112B]' : 'font-semibold text-[#11112B]'
                      }`}
                    >
                      {otherUser?.full_name}
                    </span>
                    <span className="text-[10px] text-[#74738A] flex-shrink-0">
                      {conv.last_message_at ? formatRelativeTime(conv.last_message_at) : ''}
                    </span>
                  </div>

                  <p
                    className={`text-xs truncate leading-snug ${
                      unreadCount > 0 ? 'font-bold text-[#11112B]' : 'text-[#74738A]'
                    }`}
                  >
                    {conv.last_message_text || 'No messages yet'}
                  </p>
                </div>

                {unreadCount > 0 && (
                  <span className="min-w-[18px] h-4.5 px-1.5 rounded-full bg-[#6425E8] text-white text-[10px] font-bold flex items-center justify-center self-center flex-shrink-0">
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
