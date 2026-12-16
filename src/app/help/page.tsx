import React from 'react';
import Link from 'next/link';
import { HelpCircle, ShieldCheck, CreditCard, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function HelpPage() {
  const faqs = [
    {
      q: 'How does student verification work?',
      a: 'We offer two methods: (1) Instant automated verification with your official student email (@stu.ui.edu.ng or @ui.edu.ng) with a 6-digit one-time code. (2) Manual document evidence submission (Student ID Card, Course Registration Form) reviewed privately by administrators.',
    },
    {
      q: 'What is the 3-gig limit for freelancers?',
      a: 'Every freelancer account on PeerGig can create a maximum of 3 non-deleted gigs. This encourages high-quality, focused service offerings. If you delete a gig, the slot is immediately released.',
    },
    {
      q: 'How does payment work on PeerGig?',
      a: 'PeerGig does not process, hold, or escrow payments in the initial pilot. Clients and freelancers arrange payment directly (such as direct bank transfer in NGN) upon approving the final delivered work.',
    },
    {
      q: 'Can a single account both hire and freelance?',
      a: 'Yes! Every PeerGig account is unified. You can post a project as a buyer and create gigs or apply for proposals as a freelancer with the same login.',
    },
    {
      q: 'Who can leave reviews?',
      a: 'Only eligible buyers who have an accepted, completed order can leave a review and rating for a freelancer. This ensures all ratings are 100% genuine.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl sm:text-4xl font-black text-[#11112B]">
          Help & Frequently Asked Questions
        </h1>
        <p className="text-xs sm:text-sm text-[#74738A]">
          Everything you need to know about navigating the PeerGig marketplace.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => (
          <div
            key={idx}
            className="p-6 rounded-2xl bg-white border border-[#E8E5F3] shadow-card space-y-2"
          >
            <h3 className="text-sm font-bold text-[#11112B] flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#F0EAFF] text-[#6425E8] flex items-center justify-center text-xs font-black">
                Q
              </span>
              {faq.q}
            </h3>
            <p className="text-xs text-[#11112B]/80 leading-relaxed pl-8">{faq.a}</p>
          </div>
        ))}
      </div>

      <div className="p-8 rounded-3xl bg-[#FAF8FE] border border-[#E8E5F3] text-center space-y-3">
        <h3 className="text-base font-bold text-[#11112B]">Still need assistance?</h3>
        <p className="text-xs text-[#74738A]">
          Our campus support team at University of Ibadan is here to assist.
        </p>
        <Link href="/contact">
          <Button size="sm" variant="primary">
            Contact Support
          </Button>
        </Link>
      </div>
    </div>
  );
}
