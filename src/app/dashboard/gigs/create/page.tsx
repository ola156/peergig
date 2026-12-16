'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, Sparkles, AlertCircle } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { StepOverview } from '@/components/gig-wizard/StepOverview';
import { StepPricing } from '@/components/gig-wizard/StepPricing';
import { StepDescription } from '@/components/gig-wizard/StepDescription';
import { StepRequirements } from '@/components/gig-wizard/StepRequirements';
import { StepGallery } from '@/components/gig-wizard/StepGallery';
import { StepPreview } from '@/components/gig-wizard/StepPreview';
import { Button } from '@/components/ui/Button';

const STEPS = [
  'Overview',
  'Pricing & Packages',
  'Description & FAQs',
  'Requirements',
  'Gallery',
  'Preview & Publish',
];

export default function CreateGigPage() {
  const router = useRouter();
  const { currentUser, canCreateGig, getUserGigCount, createGig } = useMarketplace();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Gig form state
  const [formData, setFormData] = useState({
    title: '',
    category_id: '',
    subcategory: '',
    search_tags: ['design', 'ui', 'creative'],
    description: '',
    packages: [
      {
        id: 'pkg-b',
        gig_id: '',
        package_tier: 'basic' as const,
        name: 'Basic Service',
        description: 'Starter deliverable with essential files and 2 revisions.',
        price: 5000,
        delivery_time_days: 2,
        revisions: 2,
        features: [
          { name: 'Initial Concepts', included: true },
          { name: 'High Resolution Files', included: true },
          { name: 'Source Files', included: false },
        ],
      },
      {
        id: 'pkg-s',
        gig_id: '',
        package_tier: 'standard' as const,
        name: 'Standard Package',
        description: 'Full deliverable with editable source files and priority revisions.',
        price: 12000,
        delivery_time_days: 3,
        revisions: 4,
        features: [
          { name: 'Initial Concepts', included: true },
          { name: 'High Resolution Files', included: true },
          { name: 'Source Files', included: true },
        ],
      },
      {
        id: 'pkg-p',
        gig_id: '',
        package_tier: 'premium' as const,
        name: 'Premium Suite',
        description: 'Comprehensive deliverable with VIP turnaround, complete assets, and unlimited revisions.',
        price: 25000,
        delivery_time_days: 5,
        revisions: -1,
        features: [
          { name: 'Initial Concepts', included: true },
          { name: 'High Resolution Files', included: true },
          { name: 'Source Files', included: true },
        ],
      },
    ],
    extras: [],
    faqs: [
      {
        question: 'What materials do you need to begin?',
        answer: 'Please provide your project brief, preferred design references, and any brand colors.',
      },
    ],
    requirements: [
      {
        question: 'Please describe your project scope and objectives.',
        question_type: 'textarea',
        is_required: true,
      },
    ],
    cover_image_url:
      'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800',
    gallery: [],
  });

  const updateFormData = (fields: any) => {
    setFormData((prev) => ({ ...prev, ...fields }));
  };

  // Check 3-Gig Limit
  if (!canCreateGig()) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle size={32} />
        </div>
        <h2 className="text-2xl font-black text-[#11112B]">
          Gig Creation Limit Reached (3/3)
        </h2>
        <p className="text-xs sm:text-sm text-[#74738A] leading-relaxed max-w-md mx-auto">
          You have reached your gig creation limit. Every student freelancer account can maintain a maximum of three non-deleted gigs. Manage or delete an existing gig to release a slot and create another.
        </p>
        <div className="pt-2">
          <Link href="/dashboard/gigs">
            <Button size="md" variant="primary">
              Manage Existing Gigs
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleNext = () => {
    setError('');
    if (currentStep === 1) {
      if (!formData.title || formData.title.length < 10) {
        setError('Please enter a descriptive gig title (minimum 10 characters).');
        return;
      }
      if (!formData.category_id) {
        setError('Please select a marketplace category.');
        return;
      }
    }

    if (currentStep === 3) {
      if (!formData.description || formData.description.length < 30) {
        setError('Please enter a detailed description for your gig.');
        return;
      }
    }

    if (currentStep === 5) {
      if (!formData.cover_image_url) {
        setError('Please provide a cover image for your gig.');
        return;
      }
    }

    if (currentStep < 6) {
      setCurrentStep((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setError('');
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePublish = async (status: 'active' | 'draft') => {
    setIsSubmitting(true);
    setError('');

    try {
      const faqs = (formData.faqs || []).map((f: any, idx: number) => ({
        id: `faq-${Date.now()}-${idx}`,
        gig_id: '',
        question: f.question,
        answer: f.answer,
        sort_order: idx + 1,
      }));

      const requirements = (formData.requirements || []).map((r: any, idx: number) => ({
        id: `req-${Date.now()}-${idx}`,
        gig_id: '',
        question: r.question,
        question_type: (r.question_type || 'text') as any,
        is_required: Boolean(r.is_required),
        sort_order: idx + 1,
      }));

      const res = await createGig({
        ...formData,
        faqs,
        requirements,
        status: status === 'draft' ? 'draft' : 'active',
      });

      if (res.success && res.gig) {
        router.push(`/gig/${res.gig.id}`);
      } else {
        setError(res.error || 'Failed to create gig');
      }
    } catch (err: any) {
      setError(err.message || 'Error creating gig');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[#11112B]">Create a New Gig</h1>
          <p className="text-xs text-[#74738A]">Step {currentStep} of 6: {STEPS[currentStep - 1]}</p>
        </div>

        <Link href="/dashboard/gigs" className="text-xs font-semibold text-[#74738A] hover:text-[#11112B]">
          Exit to My Gigs
        </Link>
      </div>

      {/* Wizard Step Indicator */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E5F3] shadow-sm overflow-x-auto">
        <div className="flex items-center justify-between min-w-[500px]">
          {STEPS.map((stepName, idx) => {
            const stepNum = idx + 1;
            const isCompleted = currentStep > stepNum;
            const isCurrent = currentStep === stepNum;

            return (
              <React.Fragment key={stepNum}>
                <div className="flex items-center gap-2">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isCurrent
                        ? 'bg-[#6425E8] text-white ring-4 ring-[#6425E8]/20'
                        : isCompleted
                        ? 'bg-emerald-500 text-white'
                        : 'bg-[#F0EAFF] text-[#74738A]'
                    }`}
                  >
                    {isCompleted ? <Check size={14} /> : stepNum}
                  </div>
                  <span
                    className={`text-xs whitespace-nowrap ${
                      isCurrent ? 'font-bold text-[#11112B]' : 'text-[#74738A]'
                    }`}
                  >
                    {stepName}
                  </span>
                </div>
                {stepNum < STEPS.length && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${
                      currentStep > stepNum ? 'bg-emerald-500' : 'bg-[#E8E5F3]'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Step Content Card */}
      <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card">
        {currentStep === 1 && <StepOverview data={formData} onChange={updateFormData} />}
        {currentStep === 2 && <StepPricing data={formData} onChange={updateFormData} />}
        {currentStep === 3 && <StepDescription data={formData} onChange={updateFormData} />}
        {currentStep === 4 && <StepRequirements data={formData} onChange={updateFormData} />}
        {currentStep === 5 && <StepGallery data={formData} onChange={updateFormData} />}
        {currentStep === 6 && <StepPreview data={formData} />}

        {error && (
          <div className="mt-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Wizard Footer Navigation Controls */}
        <div className="mt-8 pt-6 border-t border-[#F0EAFF] flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleBack}
            disabled={currentStep === 1 || isSubmitting}
          >
            <ArrowLeft size={14} /> Back
          </Button>

          <div className="flex items-center gap-3">
            {currentStep < 6 ? (
              <Button type="button" variant="primary" size="sm" onClick={handleNext}>
                Continue <ArrowRight size={14} />
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handlePublish('draft')}
                  isLoading={isSubmitting}
                >
                  Save as Draft
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handlePublish('active')}
                  isLoading={isSubmitting}
                  className="shadow-brand"
                >
                  Publish Gig Now
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
