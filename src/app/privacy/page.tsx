import React from 'react';

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-[#11112B]">Privacy Policy</h1>
        <p className="text-xs text-[#74738A] mt-1">Last updated: November 2026</p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-6 text-xs text-[#11112B]/80 leading-relaxed">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#11112B]">1. Information We Collect</h2>
          <p>
            We collect profile information provided during registration (full name, email, department, university, and academic level) and records necessary for service fulfillment (gigs, proposals, orders, and messages).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#11112B]">2. Protection of Verification Documents</h2>
          <div className="p-4 rounded-xl bg-[#F0EAFF] border border-[#6425E8]/20 text-[#11112B] font-medium">
            Student verification evidence (such as Student ID Cards or Course Registration forms) is classified as strictly private data. These files are stored in private Supabase Storage buckets protected by Row Level Security (RLS) and are never exposed publicly.
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#11112B]">3. Private Messaging</h2>
          <p>
            Private messages and attachments between clients and freelancers are confidential and restricted strictly to conversation participants.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-[#11112B]">4. Data Retention and Rights</h2>
          <p>
            Users may update their public profile details or delete their portfolio items at any time through the authenticated dashboard.
          </p>
        </section>
      </div>
    </div>
  );
}
