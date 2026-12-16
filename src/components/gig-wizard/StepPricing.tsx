'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { GigPackage, GigExtra } from '@/lib/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

interface StepPricingProps {
  data: any;
  onChange: (fields: any) => void;
}

export function StepPricing({ data, onChange }: StepPricingProps) {
  const [activeTier, setActiveTier] = useState<'basic' | 'standard' | 'premium'>('basic');

  const packages: GigPackage[] = data.packages || [
    {
      id: 'pkg-basic',
      gig_id: '',
      package_tier: 'basic',
      name: 'Basic Package',
      description: 'Essential deliverables for standard requirements.',
      price: 5000,
      delivery_time_days: 2,
      revisions: 2,
      features: [
        { name: 'Core Deliverable', included: true },
        { name: 'High Resolution Files', included: true },
        { name: 'Source Files', included: false },
        { name: 'Commercial Use', included: false },
      ],
    },
    {
      id: 'pkg-standard',
      gig_id: '',
      package_tier: 'standard',
      name: 'Standard Package',
      description: 'Complete deliverables with source files and extra revisions.',
      price: 12000,
      delivery_time_days: 3,
      revisions: 4,
      features: [
        { name: 'Core Deliverable', included: true },
        { name: 'High Resolution Files', included: true },
        { name: 'Source Files', included: true },
        { name: 'Commercial Use', included: true },
      ],
    },
    {
      id: 'pkg-premium',
      gig_id: '',
      package_tier: 'premium',
      name: 'Premium Suite',
      description: 'Comprehensive VIP service with priority support and unlimited revisions.',
      price: 25000,
      delivery_time_days: 5,
      revisions: -1,
      features: [
        { name: 'Core Deliverable', included: true },
        { name: 'High Resolution Files', included: true },
        { name: 'Source Files', included: true },
        { name: 'Commercial Use', included: true },
      ],
    },
  ];

  const currentPkg = packages.find((p) => p.package_tier === activeTier) || packages[0];

  const updatePackage = (tier: string, fields: Partial<GigPackage>) => {
    const updated = packages.map((p) => (p.package_tier === tier ? { ...p, ...fields } : p));
    onChange({ packages: updated });
  };

  const toggleFeature = (tier: string, featIndex: number) => {
    const pkg = packages.find((p) => p.package_tier === tier);
    if (!pkg) return;
    const newFeats = [...pkg.features];
    newFeats[featIndex] = {
      ...newFeats[featIndex],
      included: !newFeats[featIndex].included,
    };
    updatePackage(tier, { features: newFeats });
  };

  const addCustomFeature = (tier: string, featName: string) => {
    if (!featName.trim()) return;
    const pkg = packages.find((p) => p.package_tier === tier);
    if (!pkg) return;
    updatePackage(tier, {
      features: [...pkg.features, { name: featName.trim(), included: true }],
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-[#11112B]">Pricing & 3-Tier Packages</h3>
        <p className="text-xs text-[#74738A]">
          Set clear deliverables for Basic, Standard, and Premium packages in Nigerian Naira (₦).
        </p>
      </div>

      {/* Package Tier Navigation */}
      <div className="grid grid-cols-3 bg-[#F0EAFF] p-1.5 rounded-2xl">
        {(['basic', 'standard', 'premium'] as const).map((tier) => (
          <button
            key={tier}
            type="button"
            onClick={() => setActiveTier(tier)}
            className={`py-3 rounded-xl text-xs font-bold capitalize transition-all ${
              activeTier === tier
                ? 'bg-[#6425E8] text-white shadow-brand'
                : 'text-[#74738A] hover:text-[#11112B]'
            }`}
          >
            {tier} Tier
          </button>
        ))}
      </div>

      {/* Current Package Form */}
      <div className="bg-[#FAF8FE] border border-[#E8E5F3] p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-[#E8E5F3] pb-3">
          <h4 className="font-bold text-sm text-[#11112B] uppercase tracking-wider">
            Configuring {activeTier.toUpperCase()} Package
          </h4>
          <span className="text-xs font-semibold text-[#6425E8]">
            Currency: NGN (₦)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Package Name"
            placeholder="e.g. Starter Logo / Single Landing Page"
            value={currentPkg.name}
            onChange={(e) => updatePackage(activeTier, { name: e.target.value })}
            required
          />

          <Input
            label="Price in NGN (₦)"
            type="number"
            min={1000}
            step={500}
            value={currentPkg.price}
            onChange={(e) => updatePackage(activeTier, { price: Number(e.target.value) })}
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
            Package Description
          </label>
          <textarea
            rows={2}
            className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
            placeholder="Explain what is included in this package tier..."
            value={currentPkg.description}
            onChange={(e) => updatePackage(activeTier, { description: e.target.value })}
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Delivery Time (Days)
            </label>
            <select
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              value={currentPkg.delivery_time_days}
              onChange={(e) =>
                updatePackage(activeTier, { delivery_time_days: Number(e.target.value) })
              }
            >
              {[1, 2, 3, 4, 5, 7, 10, 14, 21, 30].map((d) => (
                <option key={d} value={d}>
                  {d} {d === 1 ? 'Day' : 'Days'} Delivery
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Revisions
            </label>
            <select
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              value={currentPkg.revisions}
              onChange={(e) => updatePackage(activeTier, { revisions: Number(e.target.value) })}
            >
              <option value="0">0 Revisions</option>
              <option value="1">1 Revision</option>
              <option value="2">2 Revisions</option>
              <option value="3">3 Revisions</option>
              <option value="5">5 Revisions</option>
              <option value="-1">Unlimited Revisions</option>
            </select>
          </div>
        </div>

        {/* Deliverable Features */}
        <div>
          <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-2">
            Included Deliverables & Features
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {currentPkg.features.map((feat, idx) => (
              <label
                key={idx}
                className="flex items-center gap-2.5 p-3 rounded-xl bg-white border border-[#E8E5F3] cursor-pointer hover:border-[#6425E8] transition-colors"
              >
                <input
                  type="checkbox"
                  checked={feat.included}
                  onChange={() => toggleFeature(activeTier, idx)}
                  className="rounded text-[#6425E8] focus:ring-[#6425E8]"
                />
                <span className="text-xs font-medium text-[#11112B]">{feat.name}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
