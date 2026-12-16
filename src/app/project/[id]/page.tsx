'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Calendar,
  Users,
  ShieldCheck,
  Star,
  CheckCircle2,
  Clock,
  ArrowRight,
  MessageSquare,
  AlertCircle,
  FileText,
} from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatPrice, formatRelativeTime, formatDate } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const {
    projects,
    proposals,
    currentUser,
    submitProposal,
    acceptProposal,
    getOrCreateConversation,
    allUsers,
  } = useMarketplace();

  const project = projects.find((p) => p.id === projectId);

  const [isProposalModalOpen, setIsProposalModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [proposedPrice, setProposedPrice] = useState<number>(project?.min_budget || 20000);
  const [deliveryDays, setDeliveryDays] = useState<number>(5);
  const [portfolioLink, setPortfolioLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [proposalError, setProposalError] = useState('');

  if (!project) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-[#11112B] mb-2">Project Not Found</h2>
        <p className="text-xs text-[#74738A] mb-6">
          This project may have been closed or removed.
        </p>
        <Link href="/projects">
          <Button variant="primary" size="sm">
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const client = allUsers.find((u) => u.id === project.client_id) || project.client;
  const isOwner = currentUser?.id === project.client_id;
  const projectProposals = proposals.filter((p) => p.project_id === project.id);
  const myProposal = proposals.find(
    (p) => p.project_id === project.id && p.freelancer_id === currentUser?.id
  );

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      router.push('/login');
      return;
    }

    setProposalError('');
    setIsSubmitting(true);

    try {
      const res = await submitProposal({
        project_id: project.id,
        cover_letter: coverLetter,
        proposed_price: proposedPrice,
        delivery_days: deliveryDays,
        portfolio_links: portfolioLink ? [portfolioLink] : [],
      });

      if (res.success) {
        setIsProposalModalOpen(false);
        setCoverLetter('');
      } else {
        setProposalError(res.error || 'Failed to submit proposal');
      }
    } catch (err: any) {
      setProposalError(err.message || 'Error submitting proposal');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcceptProposal = async (proposalId: string) => {
    if (!confirm('Are you sure you want to accept this proposal? This will create an active order agreement and close other proposals.')) {
      return;
    }

    const res = await acceptProposal(proposalId);
    if (res.success && res.order) {
      router.push(`/dashboard/orders/${res.order.id}`);
    } else {
      alert(res.error || 'Failed to accept proposal');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Top Header */}
      <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-[#F0EAFF] text-xs font-semibold text-[#6425E8]">
              {project.category_name || 'Project'}
            </span>
            <span className="text-xs text-[#74738A]">
              Posted {formatRelativeTime(project.created_at)}
            </span>
          </div>

          <div className="text-right">
            <span className="text-xs text-[#74738A] block">Estimated Budget</span>
            <span className="text-2xl font-black text-[#6425E8]">
              {formatPrice(project.min_budget)} – {formatPrice(project.max_budget)}
            </span>
          </div>
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-[#11112B] leading-tight">
          {project.title}
        </h1>

        {/* Client Row */}
        <div className="flex items-center gap-3 py-3 border-y border-[#F0EAFF]">
          <img
            src={
              client?.avatar_url ||
              'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100'
            }
            alt={client?.full_name}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-[#6425E8]/20"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[#11112B]">{client?.full_name}</span>
              {client?.verification_status === 'verified' && <VerifiedBadge size="sm" />}
            </div>
            <p className="text-[10px] text-[#74738A]">
              {client?.department} · {client?.university_name || 'University of Ibadan'}
            </p>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#11112B] uppercase tracking-wider">
            Project Description
          </h3>
          <p className="text-xs sm:text-sm text-[#11112B]/80 whitespace-pre-line leading-relaxed">
            {project.description}
          </p>
        </div>

        {/* Skills */}
        {project.required_skills && project.required_skills.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-[#11112B] uppercase tracking-wider">
              Required Skills
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.required_skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 rounded-full bg-[#FAF8FE] border border-[#E8E5F3] text-xs font-medium text-[#11112B]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions for Non-owners */}
        {!isOwner && (
          <div className="pt-4 border-t border-[#F0EAFF] flex items-center justify-between">
            {myProposal ? (
              <div className="p-3 bg-[#F0EAFF] text-[#6425E8] rounded-xl text-xs font-bold flex items-center gap-2">
                <CheckCircle2 size={16} />
                You submitted a proposal for {formatPrice(myProposal.proposed_price)} (Status: {myProposal.status})
              </div>
            ) : project.status === 'open' ? (
              <Button
                size="md"
                variant="primary"
                onClick={() => {
                  if (!currentUser) router.push('/login');
                  else setIsProposalModalOpen(true);
                }}
                className="shadow-brand text-xs font-bold"
              >
                Submit Proposal
              </Button>
            ) : (
              <div className="text-xs font-semibold text-[#74738A]">
                This project is currently {project.status}. No longer accepting proposals.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Owner Proposal Management Section */}
      {isOwner && (
        <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-6">
          <div className="flex items-center justify-between border-b border-[#F0EAFF] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#11112B]">
                Received Proposals ({projectProposals.length})
              </h2>
              <p className="text-xs text-[#74738A]">
                Review campus freelancers, compare terms, and accept the winning proposal.
              </p>
            </div>
          </div>

          {projectProposals.length === 0 ? (
            <p className="text-xs text-[#74738A] italic">
              No proposals submitted yet. Student freelancers are reviewing your project.
            </p>
          ) : (
            <div className="space-y-4">
              {projectProposals.map((prop) => {
                const freelancer = allUsers.find((u) => u.id === prop.freelancer_id) || prop.freelancer;
                const isAccepted = prop.status === 'accepted';
                const isRejected = prop.status === 'rejected';

                return (
                  <div
                    key={prop.id}
                    className={`p-6 rounded-2xl border transition-all ${
                      isAccepted
                        ? 'border-emerald-300 bg-emerald-50/50'
                        : isRejected
                        ? 'border-slate-200 bg-slate-50 opacity-60'
                        : 'border-[#E8E5F3] bg-[#FAF8FE]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                      {/* Freelancer Header */}
                      <div className="flex items-center gap-3">
                        <Link href={`/profile/${freelancer?.username || 'user'}`}>
                          <img
                            src={
                              freelancer?.avatar_url ||
                              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'
                            }
                            alt={freelancer?.full_name}
                            className="w-11 h-11 rounded-full object-cover ring-2 ring-[#6425E8]/20"
                          />
                        </Link>
                        <div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/profile/${freelancer?.username || 'user'}`}
                              className="font-bold text-sm text-[#11112B] hover:text-[#6425E8]"
                            >
                              {freelancer?.full_name}
                            </Link>
                            {freelancer?.verification_status === 'verified' && (
                              <VerifiedBadge size="sm" />
                            )}
                          </div>
                          <p className="text-[11px] text-[#74738A]">
                            {freelancer?.department} · {freelancer?.university_name || 'University of Ibadan'}
                          </p>
                        </div>
                      </div>

                      {/* Pricing & Duration */}
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <span className="text-[10px] text-[#74738A] block">Proposed Price</span>
                          <span className="text-lg font-black text-[#6425E8]">
                            {formatPrice(prop.proposed_price)}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-[#74738A] block">Duration</span>
                          <span className="text-sm font-bold text-[#11112B]">
                            {prop.delivery_days} Days
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Proposal Cover Letter */}
                    <p className="text-xs text-[#11112B] whitespace-pre-line leading-relaxed mb-4">
                      {prop.cover_letter}
                    </p>

                    {/* Actions */}
                    <div className="pt-3 border-t border-[#E8E5F3] flex items-center justify-between">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const conv = getOrCreateConversation(prop.freelancer_id);
                          router.push(`/dashboard/messages/${conv.id}`);
                        }}
                        className="text-xs"
                      >
                        <MessageSquare size={14} /> Message Student
                      </Button>

                      {project.status === 'open' && prop.status === 'pending' && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => handleAcceptProposal(prop.id)}
                          className="text-xs shadow-brand"
                        >
                          Accept Proposal & Start Order
                        </Button>
                      )}

                      {isAccepted && (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                          ✓ Accepted Proposal (Active Order)
                        </span>
                      )}

                      {isRejected && (
                        <span className="text-xs font-medium text-slate-500">
                          Declined
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Submit Proposal Modal */}
      <Modal
        isOpen={isProposalModalOpen}
        onClose={() => setIsProposalModalOpen(false)}
        title="Submit Project Proposal"
        description={`Applying to "${project.title}"`}
        maxWidth="lg"
      >
        <form onSubmit={handleApply} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Cover Letter & Proposal Details <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={5}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              placeholder="Introduce your relevant experience, approach to solving this project, and why you are the best campus talent for the job..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Proposed Price in NGN (₦)"
              type="number"
              min={1000}
              step={1000}
              value={proposedPrice}
              onChange={(e) => setProposedPrice(Number(e.target.value))}
              required
            />
            <Input
              label="Delivery Timeline (Days)"
              type="number"
              min={1}
              max={60}
              value={deliveryDays}
              onChange={(e) => setDeliveryDays(Number(e.target.value))}
              required
            />
          </div>

          <Input
            label="Portfolio Link (Optional)"
            placeholder="https://github.com/... or Figma link"
            value={portfolioLink}
            onChange={(e) => setPortfolioLink(e.target.value)}
          />

          {proposalError && <p className="text-xs text-rose-500">{proposalError}</p>}

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsProposalModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Submit Proposal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
