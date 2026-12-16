import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-[#11112B]">Terms and Conditions</h1>
        <p className="text-xs text-[#74738A] mt-1">Last updated: November 2026</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-6 text-xs text-[#11112B]/80 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#11112B]">1. Overview and Purpose</h2>
          <p>
            PeerGig is a student-focused talent discovery and project workflow platform. PeerGig connects clients with verified university students for freelance services and project collaboration.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#11112B]">2. Payment Policy and Financial Disclaimer</h2>
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium">
            <strong>CRITICAL PAYMENT DISCLAIMER:</strong> PeerGig does NOT process, hold, manage, or escrow payments between users. Clients and student freelancers coordinate and settle all financial payments directly (e.g., via direct peer-to-peer bank transfer in NGN). PeerGig does not receive or hold funds and is not a financial intermediary.
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#11112B]">3. Student Verification</h2>
          <p>
            Verification badges are granted to university students upon verification of institutional emails or approval of manual documentation. Document submissions are kept confidential and accessed exclusively by authorized administrators.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#11112B]">4. Freelancer Gig Limit</h2>
          <p>
            To maintain high quality across the platform, each student freelancer is limited to creating a maximum of 3 non-deleted gigs. Deleting a gig releases a creation slot.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#11112B]">5. Authentic Reviews</h2>
          <p>
            Reviews may only be submitted by clients who have completed an order with the freelancer on PeerGig. Manipulation of ratings or false claims results in immediate account suspension.
          </p>
        </section>
      </div>
    </div>
  );
}
