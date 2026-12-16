'use client';

import React, { useState } from 'react';
import { FileText, CheckCircle2, Upload, AlertCircle } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function EvidenceUploadForm() {
  const { submitManualEvidence, currentUser } = useMarketplace();
  const [evidenceType, setEvidenceType] = useState('University of Ibadan Student ID Card');
  const [docUrl, setDocUrl] = useState(
    'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=800'
  );
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docUrl) {
      setError('Please provide a document image or URL');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const res = await submitManualEvidence(evidenceType, docUrl, notes);
      if (res.success) {
        setSuccess(res.message);
      } else {
        setError(res.message);
      }
    } catch (err: any) {
      setError(err.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E5F3] p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-[#F0EAFF] flex items-center justify-center text-[#6425E8]">
          <FileText size={20} />
        </div>
        <div>
          <h4 className="font-bold text-sm text-[#11112B]">Method 2: Manual Student Evidence</h4>
          <p className="text-xs text-[#74738A]">For Gmail / Personal Email Accounts</p>
        </div>
      </div>

      <p className="text-xs text-[#74738A] mb-4 leading-relaxed">
        If you registered with Gmail or another personal email address, submit clear evidence of current enrollment at University of Ibadan (Student ID, Course Form, or Admission Letter). All documents are kept strictly private and reviewed by an administrator.
      </p>

      {success ? (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-start gap-2.5 text-xs font-semibold">
          <CheckCircle2 size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Document Type
            </label>
            <select
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-sm text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              value={evidenceType}
              onChange={(e) => setEvidenceType(e.target.value)}
            >
              <option value="University of Ibadan Student ID Card">
                University of Ibadan Student ID Card
              </option>
              <option value="Current Academic Session Course Registration Form">
                Current Session Course Registration Form
              </option>
              <option value="Faculty / Department Admission Letter">
                Faculty / Department Admission Letter
              </option>
              <option value="Hostel Allocation Slip / Library Card">
                Hostel Allocation Slip / Library Card
              </option>
            </select>
          </div>

          <Input
            label="Document Photo URL / Upload"
            placeholder="https://..."
            value={docUrl}
            onChange={(e) => setDocUrl(e.target.value)}
            helperText="Demo image preloaded. Stored securely in private Supabase Storage."
            required
          />

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Additional Notes (Optional)
            </label>
            <textarea
              rows={2}
              className="w-full px-4 py-2 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              placeholder="e.g. Matriculation faculty, department session..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {error && <p className="text-xs text-rose-500">{error}</p>}

          <Button type="submit" variant="primary" size="sm" className="w-full" isLoading={isSubmitting}>
            Submit Evidence for Admin Review
          </Button>
        </form>
      )}
    </div>
  );
}
