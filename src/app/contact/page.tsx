'use client';

import React, { useState } from 'react';
import { Mail, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-[#11112B]">Contact PeerGig</h1>
        <p className="text-xs sm:text-sm text-[#74738A]">
          Have questions or feedback regarding the University of Ibadan pilot? Reach out to us.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl bg-white border border-[#E8E5F3] shadow-card space-y-6">
          <h2 className="text-xl font-bold text-[#11112B]">Send a Message</h2>
          {submitted ? (
            <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={16} /> Thank you! Your message has been received.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <Input
                label="Your Name"
                placeholder="Full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Your Email"
                type="email"
                placeholder="name@stu.ui.edu.ng or email@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <div>
                <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
                  Message
                </label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
                  placeholder="How can we help?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" variant="primary" size="sm" className="w-full">
                <Send size={14} /> Send Inquiry
              </Button>
            </form>
          )}
        </div>

        <div className="p-8 rounded-3xl bg-[#FAF8FE] border border-[#E8E5F3] space-y-6">
          <h2 className="text-xl font-bold text-[#11112B]">Pilot Headquarters</h2>
          <div className="space-y-4 text-xs text-[#11112B]">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-[#6425E8] flex-shrink-0 mt-0.5" />
              <div>
                <strong>University of Ibadan Campus</strong>
                <p className="text-[#74738A] mt-0.5">Faculty of Technology, Ibadan, Oyo State, Nigeria</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail size={18} className="text-[#6425E8] flex-shrink-0 mt-0.5" />
              <div>
                <strong>Email Address</strong>
                <p className="text-[#74738A] mt-0.5">support@peergig.test / info@peergig.test</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
