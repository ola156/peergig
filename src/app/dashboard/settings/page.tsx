'use client';

import React, { useState } from 'react';
import { Shield, Bell, Key, LogOut } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export default function SettingsPage() {
  const { currentUser, logout } = useMarketplace();
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [inAppNotifs, setInAppNotifs] = useState(true);
  const [msgNotice, setMsgNotice] = useState(false);

  if (!currentUser) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-[#11112B]">Account Settings</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Manage your notification preferences and account security.
        </p>
      </div>

      <div className="space-y-6">
        {/* Security & Password */}
        <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-4">
          <div className="flex items-center gap-2">
            <Key size={18} className="text-[#6425E8]" />
            <h3 className="font-bold text-sm text-[#11112B]">Security & Credentials</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <Input label="Current Email" value={currentUser.email} disabled />
            <Input label="Account Role" value={currentUser.role} disabled />
          </div>

          <div className="pt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setMsgNotice(true);
                setTimeout(() => setMsgNotice(false), 3000);
              }}
            >
              Change Password
            </Button>
            {msgNotice && (
              <p className="text-xs text-[#6425E8] mt-2 font-semibold">
                Password reset instructions sent to {currentUser.email}.
              </p>
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-4">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-[#6425E8]" />
            <h3 className="font-bold text-sm text-[#11112B]">Notification Preferences</h3>
          </div>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8FE] border border-[#E8E5F3] cursor-pointer">
              <span>Real-time in-app order & message updates</span>
              <input
                type="checkbox"
                checked={inAppNotifs}
                onChange={(e) => setInAppNotifs(e.target.checked)}
                className="rounded text-[#6425E8]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8FE] border border-[#E8E5F3] cursor-pointer">
              <span>Email summaries for custom offers and proposals</span>
              <input
                type="checkbox"
                checked={emailNotifs}
                onChange={(e) => setEmailNotifs(e.target.checked)}
                className="rounded text-[#6425E8]"
              />
            </label>
          </div>
        </div>

        {/* Session Switcher / Logout */}
        <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card flex items-center justify-between">
          <div>
            <h4 className="font-bold text-sm text-[#11112B]">Sign Out</h4>
            <p className="text-xs text-[#74738A]">End your current session on this device</p>
          </div>
          <Button
            size="sm"
            variant="danger"
            onClick={async () => {
              await logout();
              window.location.href = '/login';
            }}
          >
            <LogOut size={14} /> Log Out
          </Button>
        </div>
      </div>
    </div>
  );
}
