'use client';

import React, { useState } from 'react';
import { Mail, CheckCircle2, ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function EmailVerificationForm() {
  const { verifyUniversityEmail, currentUser } = useMarketplace();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'enter_email' | 'enter_code'>('enter_email');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = email.trim().toLowerCase();

    if (!trimmed.endsWith('@ui.edu.ng') && !trimmed.endsWith('@stu.ui.edu.ng')) {
      setError('Please enter a valid University of Ibadan email ending in @stu.ui.edu.ng or @ui.edu.ng.');
      return;
    }

    setStep('enter_code');
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await verifyUniversityEmail(email, code);
      if (res.success) {
        setSuccess(res.message);
      } else {
        setError(res.message);
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E5F3] p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-[#F0EAFF] flex items-center justify-center text-[#6425E8]">
          <Mail size={20} />
        </div>
        <div>
          <h4 className="font-bold text-sm text-[#11112B]">Method 1: University Email</h4>
          <p className="text-xs text-[#74738A]">Instant automated verification</p>
        </div>
      </div>

      <p className="text-xs text-[#74738A] mb-4 leading-relaxed">
        If you have an official student email issued by the University of Ibadan (<code className="text-[#6425E8]">@stu.ui.edu.ng</code> or <code className="text-[#6425E8]">@ui.edu.ng</code>), verify immediately by confirming a 6-digit one-time code.
      </p>

      {success ? (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2.5 text-xs font-semibold">
          <CheckCircle2 size={18} className="text-emerald-600 flex-shrink-0" />
          <span>{success}</span>
        </div>
      ) : step === 'enter_email' ? (
        <form onSubmit={handleSendCode} className="space-y-3">
          <Input
            label="Official Student Email"
            type="email"
            placeholder="yourname@stu.ui.edu.ng"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error}
            required
          />
          <Button type="submit" variant="primary" size="sm" className="w-full">
            Send Verification Code <ArrowRight size={14} />
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerifyCode} className="space-y-3">
          <div className="p-2.5 rounded-lg bg-[#FAF8FE] border border-[#E8E5F3] text-xs text-[#11112B] flex justify-between items-center">
            <span>Sent code to: <strong>{email}</strong></span>
            <button
              type="button"
              onClick={() => setStep('enter_email')}
              className="text-[#6425E8] hover:underline text-[11px]"
            >
              Change
            </button>
          </div>

          <Input
            label="6-Digit Verification Code"
            type="text"
            placeholder="Enter 123456"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            helperText="Demo test code: 123456"
            error={error}
            required
          />

          <Button type="submit" variant="primary" size="sm" className="w-full" isLoading={isLoading}>
            Verify Code
          </Button>
        </form>
      )}
    </div>
  );
}
