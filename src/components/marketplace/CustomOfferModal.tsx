'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useMarketplace } from '@/lib/store/marketplace-store';

interface CustomOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversationId: string;
  recipientId: string;
}

export function CustomOfferModal({
  isOpen,
  onClose,
  conversationId,
  recipientId,
}: CustomOfferModalProps) {
  const { sendCustomOffer, currentUser } = useMarketplace();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<number>(10000);
  const [deliveryDays, setDeliveryDays] = useState<number>(3);
  const [revisions, setRevisions] = useState<number>(2);
  const [terms, setTerms] = useState(
    'Payment arranged directly between parties upon delivery approval. PeerGig does not process or hold payments.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || price <= 0) return;

    setIsSubmitting(true);
    try {
      await sendCustomOffer({
        conversation_id: conversationId,
        recipient_id: recipientId,
        title,
        description,
        price,
        delivery_days: deliveryDays,
        revisions,
        terms,
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Custom Offer"
      description="Define tailored scope, price (NGN), and terms to send directly in this conversation."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <Input
          label="Offer Title / Service Name"
          placeholder="e.g. 5-Page Responsive Web Design in Next.js"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div>
          <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
            Scope & Deliverables Description
          </label>
          <textarea
            rows={3}
            className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-sm text-[#11112B] focus:outline-none focus:border-[#6425E8] focus:ring-2 focus:ring-[#6425E8]/10"
            placeholder="Detailed deliverables, file formats, and expectations..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Price in NGN (₦)"
            type="number"
            min={1000}
            step={500}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            required
          />

          <Input
            label="Delivery (Days)"
            type="number"
            min={1}
            max={60}
            value={deliveryDays}
            onChange={(e) => setDeliveryDays(Number(e.target.value))}
            required
          />

          <Input
            label="Revisions Allowed"
            type="number"
            min={0}
            max={20}
            value={revisions}
            onChange={(e) => setRevisions(Number(e.target.value))}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
            Agreed Terms & Conditions
          </label>
          <textarea
            rows={2}
            className="w-full px-4 py-2 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#74738A] focus:outline-none focus:border-[#6425E8]"
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
          />
        </div>

        {/* Peer Payment Notice */}
        <div className="p-3 bg-[#FAF8FE] border border-[#E8E5F3] rounded-xl text-[11px] text-[#74738A] leading-relaxed">
          <strong className="text-[#6425E8]">PeerGig Payment Policy:</strong> PeerGig does not receive, hold, or process funds. When the client accepts this offer, an active order agreement will be generated and you will coordinate direct payment upon completion.
        </div>

        <div className="pt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            Send Custom Offer
          </Button>
        </div>
      </form>
    </Modal>
  );
}
