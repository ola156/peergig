'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, CheckCircle2, XCircle, Eye, AlertCircle } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export default function AdminVerificationsPage() {
  const { verifications, adminReviewVerification, currentUser } = useMarketplace();
  const [selectedReq, setSelectedReq] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'super_admin';
  if (!isAdmin) {
    return (
      <div className="p-16 text-center text-xs text-[#74738A]">
        Administrator privileges required.
      </div>
    );
  }

  const handleApprove = async (id: string) => {
    if (confirm('Approve this student verification? The student will immediately receive the purple verified badge.')) {
      await adminReviewVerification(id, 'verified');
    }
  };

  const handleReject = async () => {
    if (!selectedReq) return;
    await adminReviewVerification(
      selectedReq.id,
      'rejected',
      rejectionReason || 'Uploaded documentation was unreadable or incomplete'
    );
    setIsRejectModalOpen(false);
    setSelectedReq(null);
    setRejectionReason('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#74738A] hover:text-[#11112B] mb-2"
        >
          <ArrowLeft size={14} /> Back to Admin Overview
        </Link>
        <h1 className="text-3xl font-black text-[#11112B]">
          Student Verification Queue
        </h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Inspect student ID cards and official academic documents to award the verified student badge.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5F3] shadow-card overflow-hidden">
        <div className="divide-y divide-[#F0EAFF]">
          {verifications.map((req) => (
            <div
              key={req.id}
              className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:bg-[#FAF8FE] transition-colors"
            >
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      req.status === 'verified'
                        ? 'bg-emerald-100 text-emerald-800'
                        : req.status === 'pending'
                        ? 'bg-amber-100 text-amber-800 animate-pulse'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {req.status}
                  </span>
                  <span className="text-xs font-bold text-[#11112B]">
                    {req.user_full_name || 'Student Candidate'}
                  </span>
                  <span className="text-xs text-[#74738A]">({req.user_email})</span>
                </div>

                <div className="text-xs text-[#11112B] font-medium">
                  Method: <strong className="text-[#6425E8]">{req.verification_type.replace('_', ' ')}</strong>
                  {req.evidence_document_type && ` — ${req.evidence_document_type}`}
                </div>

                {req.evidence_notes && (
                  <p className="text-xs text-[#74738A] italic">"{req.evidence_notes}"</p>
                )}

                <div className="text-[10px] text-[#74738A]">
                  Submitted {formatDate(req.created_at)} · University: {req.user_university || 'University of Ibadan'}
                </div>
              </div>

              {/* Actions & Document preview */}
              <div className="flex items-center gap-3">
                {req.evidence_document_url && (
                  <a
                    href={req.evidence_document_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF8FE] border border-[#E8E5F3] text-xs font-bold text-[#11112B] hover:border-[#6425E8]"
                  >
                    <Eye size={14} /> View Document
                  </a>
                )}

                {req.status === 'pending' && (
                  <>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleApprove(req.id)}
                      className="text-xs font-bold"
                    >
                      <CheckCircle2 size={14} /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        setSelectedReq(req);
                        setIsRejectModalOpen(true);
                      }}
                      className="text-xs font-bold"
                    >
                      <XCircle size={14} /> Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reject Modal */}
      <Modal
        isOpen={isRejectModalOpen}
        onClose={() => setIsRejectModalOpen(false)}
        title="Reject Verification"
        description="Provide a reason explaining why the submission was rejected."
      >
        <div className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Rejection Reason
            </label>
            <textarea
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-rose-500"
              placeholder="e.g. Student ID was expired or department name was unreadable..."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsRejectModalOpen(false)}
            >
              Cancel
            </Button>
            <Button size="sm" variant="danger" onClick={handleReject}>
              Confirm Rejection
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
