'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ConversationList } from '@/components/messaging/ConversationList';
import { ChatWindow } from '@/components/messaging/ChatWindow';

export default function ConversationDetailPage() {
  const params = useParams();
  const conversationId = params.id as string;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center gap-2">
        <Link
          href="/dashboard/messages"
          className="lg:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#74738A] hover:text-[#11112B]"
        >
          <ArrowLeft size={14} /> Back to Inbox
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="hidden lg:block lg:col-span-5">
          <ConversationList />
        </div>

        <div className="lg:col-span-7">
          <ChatWindow conversationId={conversationId} />
        </div>
      </div>
    </div>
  );
}
