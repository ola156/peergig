'use client';

import React, { useState } from 'react';
import { Check, X, Clock, RotateCcw } from 'lucide-react';
import { GigPackage } from '@/lib/types';
import { formatPrice } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

interface PackageComparisonProps {
  packages: GigPackage[];
  onSelectPackage: (pkg: GigPackage) => void;
}

export function PackageComparisonTable({ packages, onSelectPackage }: PackageComparisonProps) {
  const [selectedTab, setSelectedTab] = useState<'basic' | 'standard' | 'premium'>('standard');

  const basicPkg = packages.find((p) => p.package_tier === 'basic') || packages[0];
  const standardPkg = packages.find((p) => p.package_tier === 'standard') || packages[1] || basicPkg;
  const premiumPkg = packages.find((p) => p.package_tier === 'premium') || packages[2] || standardPkg;

  const currentPkg =
    selectedTab === 'basic' ? basicPkg : selectedTab === 'standard' ? standardPkg : premiumPkg;

  // Collect all unique feature names
  const allFeatureNames = Array.from(
    new Set(packages.flatMap((p) => p.features?.map((f) => f.name) || []))
  );

  return (
    <div className="w-full">
      {/* Mobile Package Selector Tabs */}
      <div className="md:hidden">
        <div className="grid grid-cols-3 bg-[#F0EAFF] p-1 rounded-xl mb-4 text-xs font-bold">
          {(['basic', 'standard', 'premium'] as const).map((tier) => (
            <button
              key={tier}
              onClick={() => setSelectedTab(tier)}
              className={`py-2 rounded-lg capitalize transition-all ${
                selectedTab === tier
                  ? 'bg-white text-[#6425E8] shadow-sm'
                  : 'text-[#74738A] hover:text-[#11112B]'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        {/* Mobile Single Package View */}
        {currentPkg && (
          <div className="bg-white rounded-2xl border-2 border-[#6425E8] p-5 shadow-sm">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-xs uppercase font-extrabold tracking-wider text-[#6425E8]">
                  {currentPkg.package_tier}
                </span>
                <h4 className="text-lg font-bold text-[#11112B]">{currentPkg.name}</h4>
              </div>
              <span className="text-xl font-black text-[#6425E8]">
                {formatPrice(currentPkg.price)}
              </span>
            </div>

            <p className="text-xs text-[#74738A] mb-4">{currentPkg.description}</p>

            <div className="flex items-center gap-4 text-xs font-semibold text-[#11112B] mb-5 py-2.5 px-3 bg-[#F8F7FC] rounded-xl">
              <span className="flex items-center gap-1.5">
                <Clock size={15} className="text-[#6425E8]" />
                {currentPkg.delivery_time_days} Days Delivery
              </span>
              <span className="flex items-center gap-1.5">
                <RotateCcw size={15} className="text-[#6425E8]" />
                {currentPkg.revisions === -1 ? 'Unlimited' : `${currentPkg.revisions} Revisions`}
              </span>
            </div>

            <div className="space-y-2 mb-6">
              {currentPkg.features?.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs">
                  {feat.included ? (
                    <Check size={16} className="text-[#6425E8] flex-shrink-0" />
                  ) : (
                    <X size={16} className="text-[#74738A]/40 flex-shrink-0" />
                  )}
                  <span className={feat.included ? 'text-[#11112B]' : 'text-[#74738A]/60 line-through'}>
                    {feat.name}
                  </span>
                </div>
              ))}
            </div>

            <Button
              onClick={() => onSelectPackage(currentPkg)}
              className="w-full"
              variant="primary"
            >
              Continue with {currentPkg.name} ({formatPrice(currentPkg.price)})
            </Button>
          </div>
        )}
      </div>

      {/* Desktop Comparison Table */}
      <div className="hidden md:block overflow-hidden bg-white rounded-2xl border border-[#E8E5F3] shadow-card">
        <div className="grid grid-cols-4 border-b border-[#F0EAFF] bg-[#FAF8FE]">
          <div className="p-5 font-bold text-sm text-[#11112B] flex items-center">
            Package Details
          </div>
          {[basicPkg, standardPkg, premiumPkg].map((pkg, idx) => (
            <div
              key={idx}
              className={`p-5 text-center border-l border-[#F0EAFF] ${
                pkg?.package_tier === 'standard' ? 'bg-[#F0EAFF]/40 relative' : ''
              }`}
            >
              {pkg?.package_tier === 'standard' && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#6425E8] text-white text-[10px] font-bold uppercase tracking-wider">
                  Popular
                </span>
              )}
              <span className="text-xs uppercase font-extrabold tracking-wider text-[#6425E8] block mb-1">
                {pkg?.package_tier}
              </span>
              <h4 className="font-bold text-[#11112B] text-sm mb-1">{pkg?.name}</h4>
              <p className="text-xs text-[#74738A] line-clamp-2 mb-2">{pkg?.description}</p>
              <div className="text-xl font-black text-[#6425E8]">{formatPrice(pkg?.price || 0)}</div>
            </div>
          ))}
        </div>

        {/* Row: Delivery Time */}
        <div className="grid grid-cols-4 border-b border-[#F0EAFF] text-xs">
          <div className="p-4 font-semibold text-[#11112B] flex items-center gap-1.5">
            <Clock size={15} className="text-[#6425E8]" />
            Delivery Duration
          </div>
          {[basicPkg, standardPkg, premiumPkg].map((pkg, idx) => (
            <div key={idx} className="p-4 text-center border-l border-[#F0EAFF] font-medium">
              {pkg?.delivery_time_days} Days
            </div>
          ))}
        </div>

        {/* Row: Revisions */}
        <div className="grid grid-cols-4 border-b border-[#F0EAFF] text-xs">
          <div className="p-4 font-semibold text-[#11112B] flex items-center gap-1.5">
            <RotateCcw size={15} className="text-[#6425E8]" />
            Revisions
          </div>
          {[basicPkg, standardPkg, premiumPkg].map((pkg, idx) => (
            <div key={idx} className="p-4 text-center border-l border-[#F0EAFF] font-medium">
              {pkg?.revisions === -1 ? 'Unlimited' : pkg?.revisions}
            </div>
          ))}
        </div>

        {/* Dynamic Feature Rows */}
        {allFeatureNames.map((featName, rIdx) => (
          <div key={rIdx} className="grid grid-cols-4 border-b border-[#F0EAFF] text-xs">
            <div className="p-4 text-[#11112B] font-medium">{featName}</div>
            {[basicPkg, standardPkg, premiumPkg].map((pkg, cIdx) => {
              const feat = pkg?.features?.find((f) => f.name === featName);
              const included = feat?.included ?? false;
              return (
                <div
                  key={cIdx}
                  className="p-4 flex items-center justify-center border-l border-[#F0EAFF]"
                >
                  {included ? (
                    <Check size={18} className="text-[#6425E8]" />
                  ) : (
                    <X size={16} className="text-[#74738A]/30" />
                  )}
                </div>
              );
            })}
          </div>
        ))}

        {/* Actions Row */}
        <div className="grid grid-cols-4 p-5 bg-[#FAF8FE]">
          <div />
          {[basicPkg, standardPkg, premiumPkg].map((pkg, idx) => (
            <div key={idx} className="px-3 flex justify-center">
              {pkg && (
                <Button
                  size="sm"
                  variant={pkg.package_tier === 'standard' ? 'primary' : 'outline'}
                  onClick={() => onSelectPackage(pkg)}
                  className="w-full text-xs font-bold"
                >
                  Select ({formatPrice(pkg.price)})
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
