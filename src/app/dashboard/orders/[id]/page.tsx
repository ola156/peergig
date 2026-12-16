'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  RotateCcw,
  Upload,
  Star,
  AlertCircle,
  FileText,
  User,
  ArrowLeft,
} from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatDate, formatRelativeTime, getStatusBadgeVariant } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;

  const {
    getOrderById,
    currentUser,
    submitOrderWork,
    requestOrderRevision,
    approveOrderCompletion,
    createReview,
    orderActivities,
  } = useMarketplace();

  const order = getOrderById(orderId);

  // Modal states
  const [isSubmitWorkOpen, setIsSubmitWorkOpen] = useState(false);
  const [deliveryNote, setDeliveryNote] = useState('');
  const [deliveryAttachment, setDeliveryAttachment] = useState(
    'https://peergig.test/storage/deliveries/project-files.zip'
  );

  const [isRevisionOpen, setIsRevisionOpen] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');

  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [qualityRating, setQualityRating] = useState(5);
  const [commRating, setCommRating] = useState(5);
  const [timelinessRating, setTimelinessRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-[#11112B]">Order Not Found</h2>
        <Link href="/dashboard/orders" className="text-xs text-[#6425E8] mt-2 block">
          Back to Orders
        </Link>
      </div>
    );
  }

  const isBuyer = currentUser?.id === order.buyer_id;
  const isFreelancer = currentUser?.id === order.freelancer_id;
  const badge = getStatusBadgeVariant(order.status);
  const activities = orderActivities.filter((a) => a.order_id === order.id);

  // Freelancer submits delivery
  const handleSubmitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryNote) return;
    setIsLoading(true);
    setActionError('');

    try {
      const res = await submitOrderWork(order.id, deliveryNote, [deliveryAttachment]);
      if (res.success) {
        setIsSubmitWorkOpen(false);
        setDeliveryNote('');
      } else {
        setActionError(res.error || 'Failed to submit work');
      }
    } catch (err: any) {
      setActionError(err.message || 'Error submitting work');
    } finally {
      setIsLoading(false);
    }
  };

  // Buyer requests revision
  const handleRequestRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisionNote) return;
    setIsLoading(true);
    setActionError('');

    try {
      const res = await requestOrderRevision(order.id, revisionNote);
      if (res.success) {
        setIsRevisionOpen(false);
        setRevisionNote('');
      } else {
        setActionError(res.error || 'Failed to request revision');
      }
    } catch (err: any) {
      setActionError(err.message || 'Error requesting revision');
    } finally {
      setIsLoading(false);
    }
  };

  // Buyer approves completion
  const handleApprove = async () => {
    if (!confirm('Are you sure you want to approve this delivery and mark the order as completed?')) {
      return;
    }
    setIsLoading(true);
    try {
      const res = await approveOrderCompletion(order.id);
      if (res.success) {
        setIsReviewOpen(true); // Open review modal right after
      } else {
        alert(res.error || 'Failed to approve');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Buyer submits review
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment) return;
    setIsLoading(true);

    try {
      const res = await createReview({
        order_id: order.id,
        freelancer_id: order.freelancer_id,
        gig_id: order.gig_id || undefined,
        quality_rating: qualityRating,
        communication_rating: commRating,
        timeliness_rating: timelinessRating,
        comment: reviewComment,
      });

      if (res.success) {
        setIsReviewOpen(false);
      } else {
        alert(res.error || 'Failed to submit review');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <div>
        <Link
          href="/dashboard/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#74738A] hover:text-[#11112B]"
        >
          <ArrowLeft size={14} /> Back to My Orders
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Order Overview, Deliveries, Actions */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-extrabold text-[#6425E8] bg-[#F0EAFF] px-2.5 py-1 rounded-md uppercase">
                  {order.order_number}
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-[#11112B] mt-2">
                  {order.title}
                </h1>
              </div>

              <div className="text-right">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border}`}
                >
                  {order.status.replace('_', ' ')}
                </span>
                <span className="text-2xl font-black text-[#6425E8] block mt-1">
                  {formatPrice(order.price)}
                </span>
              </div>
            </div>

            {/* Parties info */}
            <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#F0EAFF] text-xs">
              <div>
                <span className="text-[10px] text-[#74738A] block uppercase font-bold">
                  Client / Buyer
                </span>
                <span className="font-bold text-[#11112B]">{order.buyer?.full_name}</span>
                <p className="text-[10px] text-[#74738A]">{order.buyer?.email}</p>
              </div>

              <div>
                <span className="text-[10px] text-[#74738A] block uppercase font-bold">
                  Student Freelancer
                </span>
                <span className="font-bold text-[#11112B]">{order.freelancer?.full_name}</span>
                <p className="text-[10px] text-[#74738A]">{order.freelancer?.university_name || 'University of Ibadan'}</p>
              </div>
            </div>

            {/* Agreed Terms */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#11112B] uppercase tracking-wider">
                Agreed Terms & Scope
              </span>
              <p className="text-xs text-[#74738A] leading-relaxed">
                {order.agreed_terms || 'Direct peer agreement.'}
              </p>
            </div>

            {/* Submitted Work Area */}
            {order.delivery_note && (
              <div className="p-5 rounded-2xl bg-[#FAF8FE] border border-[#E8E5F3] space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-[#11112B] uppercase tracking-wider">
                    Delivered Work & Files
                  </h4>
                  <span className="text-[10px] text-[#74738A]">
                    Delivered {formatDate(order.delivered_at || order.updated_at)}
                  </span>
                </div>
                <p className="text-xs text-[#11112B] leading-relaxed whitespace-pre-line">
                  {order.delivery_note}
                </p>
                {order.delivery_attachments && order.delivery_attachments.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[10px] font-bold text-[#74738A] uppercase block mb-1">
                      Attachments:
                    </span>
                    {order.delivery_attachments.map((att, idx) => (
                      <a
                        key={idx}
                        href={att}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E8E5F3] text-xs font-semibold text-[#6425E8] hover:underline"
                      >
                        <FileText size={14} /> Download Delivery Package
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ACTION CONTROLS */}
            <div className="pt-4 border-t border-[#F0EAFF] flex flex-wrap items-center justify-between gap-3">
              {/* Freelancer Action: Submit Work */}
              {isFreelancer && order.status !== 'completed' && order.status !== 'cancelled' && (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setIsSubmitWorkOpen(true)}
                  className="shadow-brand text-xs font-bold"
                >
                  <Upload size={14} /> {order.status === 'submitted' ? 'Resubmit Work' : 'Submit Completed Work'}
                </Button>
              )}

              {/* Buyer Actions: Revision & Approve */}
              {isBuyer && order.status === 'submitted' && (
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsRevisionOpen(true)}
                    className="text-xs"
                  >
                    <RotateCcw size={14} /> Request Revision
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={handleApprove}
                    isLoading={isLoading}
                    className="shadow-brand text-xs font-bold"
                  >
                    <CheckCircle2 size={14} /> Approve Final Delivery
                  </Button>
                </div>
              )}

              {/* Buyer Review Action if completed and not reviewed */}
              {isBuyer && order.status === 'completed' && !order.review && (
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => setIsReviewOpen(true)}
                  className="text-xs font-bold"
                >
                  <Star size={14} /> Leave Freelancer Review
                </Button>
              )}

              {order.status === 'completed' && (
                <div className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <CheckCircle2 size={16} /> Completed & Approved by Buyer
                </div>
              )}
            </div>
          </div>

          {/* Activity Log Timeline */}
          <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-4">
            <h3 className="font-bold text-sm text-[#11112B] uppercase tracking-wider">
              Order Activity & Timeline
            </h3>

            <div className="divide-y divide-[#F0EAFF]">
              {activities.map((act) => (
                <div key={act.id} className="py-3 flex items-start gap-3 text-xs">
                  <div className="w-2 h-2 rounded-full bg-[#6425E8] mt-1.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold text-[#11112B]">{act.message}</p>
                    <span className="text-[10px] text-[#74738A]">{formatRelativeTime(act.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Payment Disclaimer & Summary */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl border border-[#E8E5F3] p-6 shadow-card space-y-4">
            <h3 className="font-bold text-sm text-[#11112B] uppercase tracking-wider">
              Order Summary
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#74738A]">Agreed Price</span>
                <span className="font-bold text-[#11112B]">{formatPrice(order.price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#74738A]">Delivery Duration</span>
                <span className="font-bold text-[#11112B]">{order.delivery_days} Days</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#74738A]">Revisions Used</span>
                <span className="font-bold text-[#11112B]">{order.revisions_used}</span>
              </div>
            </div>

            {/* Direct Peer Payment Box */}
            <div className="p-4 rounded-2xl bg-[#FAF8FE] border border-[#E8E5F3] text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-bold text-[#11112B]">
                <ShieldCheck size={16} className="text-[#6425E8]" />
                Direct Settlement Notice
              </div>
              <p className="text-[11px] text-[#74738A] leading-relaxed">
                PeerGig is a project workflow platform. PeerGig does NOT process, hold, or escrow funds. Clients and freelancers coordinate and settle agreed compensation directly upon approved completion.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Submit Completed Work Modal */}
      <Modal
        isOpen={isSubmitWorkOpen}
        onClose={() => setIsSubmitWorkOpen(false)}
        title="Submit Completed Work"
        description="Provide delivery notes and files for buyer approval."
      >
        <form onSubmit={handleSubmitWork} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Delivery Notes <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              placeholder="Describe the completed work, link to live demo, or provide download instructions..."
              value={deliveryNote}
              onChange={(e) => setDeliveryNote(e.target.value)}
              required
            />
          </div>

          <Input
            label="Delivery File URL / Cloud Link"
            value={deliveryAttachment}
            onChange={(e) => setDeliveryAttachment(e.target.value)}
            helperText="Google Drive, Dropbox, or storage link"
            required
          />

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsSubmitWorkOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
              Submit to Buyer
            </Button>
          </div>
        </form>
      </Modal>

      {/* Request Revision Modal */}
      <Modal
        isOpen={isRevisionOpen}
        onClose={() => setIsRevisionOpen(false)}
        title="Request Work Revision"
        description="Explain what changes are needed."
      >
        <form onSubmit={handleRequestRevision} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Revision Feedback <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              placeholder="Detail the specific modifications needed..."
              value={revisionNote}
              onChange={(e) => setRevisionNote(e.target.value)}
              required
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsRevisionOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
              Send Revision Request
            </Button>
          </div>
        </form>
      </Modal>

      {/* Leave Review Modal */}
      <Modal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        title="Rate & Review Freelancer"
        description="Share authentic feedback on this completed order."
      >
        <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#11112B] mb-1">
                Quality of Work (1-5)
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={qualityRating}
                onChange={(e) => setQualityRating(Number(e.target.value))}
                className="w-full accent-[#6425E8]"
              />
              <span className="text-xs font-bold text-[#6425E8]">{qualityRating} / 5 Stars</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#11112B] mb-1">
                Communication (1-5)
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={commRating}
                onChange={(e) => setCommRating(Number(e.target.value))}
                className="w-full accent-[#6425E8]"
              />
              <span className="text-xs font-bold text-[#6425E8]">{commRating} / 5 Stars</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#11112B] mb-1">
                Timeliness (1-5)
              </label>
              <input
                type="range"
                min={1}
                max={5}
                value={timelinessRating}
                onChange={(e) => setTimelinessRating(Number(e.target.value))}
                className="w-full accent-[#6425E8]"
              />
              <span className="text-xs font-bold text-[#6425E8]">{timelinessRating} / 5 Stars</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Written Review <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              className="w-full px-4 py-2 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              placeholder="How was your experience working with this campus freelancer?"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              required
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsReviewOpen(false)}
            >
              Skip
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isLoading}>
              Publish Review
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
