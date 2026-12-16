'use client';

import React from 'react';
import { ConversationList } from '@/components/messaging/ConversationList';
import { MessageSquare } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';

export default function MessagesInboxPage() {
  const { conversations } = useMarketplace();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div>
        <h1 className="text-3xl font-black text-[#11112B]">Messages Inbox</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Chat directly with clients and student freelancers in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <ConversationList />
        </div>

        <div className="hidden lg:flex lg:col-span-7 h-[650px] bg-white rounded-2xl border border-[#E8E5F3] items-center justify-center text-center p-8 text-[#74738A]">
          <div className="space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center mx-auto">
              <MessageSquare size={28} />
            </div>
            <h3 className="font-bold text-base text-[#11112B]">Select a conversation</h3>
            <p className="text-xs max-w-xs mx-auto">
              Choose a thread from the left or discover a freelancer to begin chatting.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
