'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Send, Paperclip, ShieldCheck, Tag, CheckCheck, Clock } from 'lucide-react';
import { Conversation, Message, CustomOffer } from '@/lib/types';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatRelativeTime, formatPrice } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { Button } from '@/components/ui/Button';
import { CustomOfferModal } from '@/components/marketplace/CustomOfferModal';

interface ChatWindowProps {
  conversationId: string;
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const {
    currentUser,
    allUsers,
    messages,
    sendMessage,
    markConversationAsRead,
    customOffers,
    respondToOffer,
  } = useMarketplace();

  const [inputMessage, setInputMessage] = useState('');
  const [isOfferModalOpen, setIsOfferModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mark conversation as read on open
  useEffect(() => {
    markConversationAsRead(conversationId);
  }, [conversationId, messages.length]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // Messages in this conversation
  const convMessages = messages.filter((m) => m.conversation_id === conversationId);

  // Identify recipient
  const otherMsg = convMessages.find((m) => m.sender_id !== currentUser?.id) ||
    convMessages.find((m) => m.recipient_id !== currentUser?.id);
  const otherUserId = otherMsg
    ? otherMsg.sender_id === currentUser?.id
      ? otherMsg.recipient_id
      : otherMsg.sender_id
    : undefined;
  const otherUser = allUsers.find((u) => u.id === otherUserId) || allUsers[0];

  // Custom offers in this conversation
  const convOffers = customOffers.filter((o) => o.conversation_id === conversationId);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !otherUserId) return;

    const content = inputMessage.trim();
    setInputMessage('');
    await sendMessage(conversationId, otherUserId, content);
  };

  return (
    <div className="flex flex-col h-[750px] bg-white rounded-2xl border border-[#E8E5F3] overflow-hidden shadow-card">
      {/* Header */}
      <div className="p-4 border-b border-[#F0EAFF] bg-[#FAF8FE] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href={`/profile/${otherUser?.username || 'user'}`}>
            <img
              src={
                otherUser?.avatar_url ||
                'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
              }
              alt={otherUser?.full_name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-[#6425E8]/20"
            />
          </Link>
          <div>
            <div className="flex items-center gap-1.5">
              <Link
                href={`/profile/${otherUser?.username || 'user'}`}
                className="font-bold text-sm text-[#11112B] hover:text-[#6425E8] transition-colors"
              >
                {otherUser?.full_name}
              </Link>
              {otherUser?.verification_status === 'verified' && (
                <VerifiedBadge size="sm" showText={false} />
              )}
            </div>
            <p className="text-[11px] text-[#74738A]">
              {otherUser?.department} · {otherUser?.university_name || 'University of Ibadan'}
            </p>
          </div>
        </div>

        {/* Create Custom Offer button */}
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setIsOfferModalOpen(true)}
          className="text-xs"
        >
          <Tag size={14} /> Create Custom Offer
        </Button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-[#F8F7FC]">
        {convMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#74738A]">
            <p className="text-sm font-semibold text-[#11112B] mb-1">Start of your conversation</p>
            <p className="text-xs">Send a message or negotiate custom terms for your project.</p>
          </div>
        ) : (
          convMessages.map((msg) => {
            const isMe = msg.sender_id === currentUser?.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[75%] p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                    isMe
                      ? 'bg-[#6425E8] text-white rounded-br-xs'
                      : 'bg-white text-[#11112B] border border-[#E8E5F3] rounded-bl-xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
                <div className="flex items-center gap-1 mt-1 px-1 text-[10px] text-[#74738A]">
                  <span>{formatRelativeTime(msg.created_at)}</span>
                  {isMe && (
                    <CheckCheck
                      size={12}
                      className={msg.is_read ? 'text-[#6425E8]' : 'text-[#74738A]'}
                    />
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Custom Offers Cards inside Chat */}
        {convOffers.map((offer) => {
          const isSender = offer.sender_id === currentUser?.id;
          return (
            <div
              key={offer.id}
              className="p-5 rounded-2xl bg-white border-2 border-[#6425E8]/30 shadow-md max-w-md mx-auto space-y-3"
            >
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F0EAFF] text-[#6425E8] text-[10px] font-extrabold uppercase tracking-wider">
                  Custom Offer ({offer.status})
                </span>
                <span className="text-lg font-black text-[#6425E8]">
                  {formatPrice(offer.price)}
                </span>
              </div>

              <div>
                <h4 className="font-bold text-sm text-[#11112B] mb-1">{offer.title}</h4>
                <p className="text-xs text-[#74738A] leading-relaxed">{offer.description}</p>
              </div>

              <div className="flex items-center gap-3 py-2 px-3 bg-[#FAF8FE] rounded-xl text-xs font-semibold text-[#11112B]">
                <span className="flex items-center gap-1">
                  <Clock size={14} className="text-[#6425E8]" /> {offer.delivery_days} Days Delivery
                </span>
                <span>• {offer.revisions} Revisions</span>
              </div>

              {/* Action for Recipient */}
              {!isSender && offer.status === 'pending' && (
                <div className="pt-2 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1 text-xs"
                    onClick={() => respondToOffer(offer.id, 'reject')}
                  >
                    Decline
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    className="flex-1 text-xs"
                    onClick={() => respondToOffer(offer.id, 'accept')}
                  >
                    Accept & Create Order
                  </Button>
                </div>
              )}

              {offer.status === 'accepted' && (
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold text-center">
                  ✓ Offer Accepted — Order Active
                </div>
              )}
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Input bar */}
      <form onSubmit={handleSend} className="p-3 border-t border-[#F0EAFF] bg-white flex items-center gap-2">
        <input
          type="text"
          className="flex-1 px-4 py-2.5 rounded-full border border-[#E8E5F3] bg-[#F8F7FC] text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8] focus:bg-white transition-all"
          placeholder="Type your message..."
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
        />
        <Button type="submit" size="sm" variant="primary" className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
          <Send size={16} />
        </Button>
      </form>

      {/* Custom Offer Modal */}
      {otherUserId && (
        <CustomOfferModal
          isOpen={isOfferModalOpen}
          onClose={() => setIsOfferModalOpen(false)}
          conversationId={conversationId}
          recipientId={otherUserId}
        />
      )}
    </div>
  );
}
