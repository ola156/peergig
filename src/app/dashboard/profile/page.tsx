'use client';

import React, { useState } from 'react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ACADEMIC_LEVELS } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { uploadAvatar } from '@/lib/supabase/upload-avatar';

export default function EditProfilePage() {
  const { currentUser } = useMarketplace();
  if (!currentUser) return null;
  // Mount the form only once the user is loaded, so the fields aren't left empty
  return <EditProfileForm key={currentUser.id} />;
}

function EditProfileForm() {
  const { currentUser, setCurrentUser } = useMarketplace();

  const [fullName, setFullName] = useState(currentUser?.full_name || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [department, setDepartment] = useState(currentUser?.department || '');
  const [academicLevel, setAcademicLevel] = useState(currentUser?.academic_level || '300 Level');
  const [skillsStr, setSkillsStr] = useState(currentUser?.skills?.join(', ') || '');
  const [availability, setAvailability] = useState(currentUser?.availability || 'Available for work');
  const [avatarUrl, setAvatarUrl] = useState(currentUser?.avatar_url || '');
  const [saved, setSaved] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  if (!currentUser) return null;

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow picking the same file again
    if (!file) return;

    setError('');
    setIsUploading(true);
    try {
      let url: string;
      if (isSupabaseConfigured()) {
        url = await uploadAvatar(currentUser.id, file);
      } else {
        // Demo mode: temporary preview, lost on reload
        url = URL.createObjectURL(file);
      }
      setAvatarUrl(url);
      setCurrentUser({ ...currentUser, avatar_url: url });
    } catch (err: any) {
      setError(err.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    const skills = skillsStr
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (isSupabaseConfigured()) {
      setIsSaving(true);
      const { error: saveError } = await createClient()
        .from('profiles')
        .update({
          full_name: fullName,
          bio,
          department,
          academic_level: academicLevel,
          skills,
          availability,
        })
        .eq('id', currentUser.id)
        .select('id')
        .single();
      setIsSaving(false);
      if (saveError) {
        setError(`Could not save: ${saveError.message}`);
        return;
      }
    }

    setCurrentUser({
      ...currentUser,
      full_name: fullName,
      bio,
      department,
      academic_level: academicLevel as any,
      skills,
      availability,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-black text-[#11112B]">Edit Freelancer Profile</h1>
        <p className="text-xs sm:text-sm text-[#74738A] mt-1">
          Update your public profile details, bio, and skills for clients.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-[#E8E5F3] p-8 shadow-card space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-[#F0EAFF]">
          <img
            src={
              avatarUrl ||
              'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200'
            }
            alt={fullName}
            className="w-16 h-16 rounded-full object-cover ring-2 ring-[#6425E8]/20"
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[#11112B]">{fullName}</span>
              {currentUser.verification_status === 'verified' && <VerifiedBadge size="sm" />}
            </div>
            <p className="text-xs text-[#74738A]">@{currentUser.username}</p>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <Input
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />

          <div>
            <label
              htmlFor="photo"
              className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5"
            >
              Profile Photo
            </label>
            <input
              id="photo"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoChange}
              disabled={isUploading || isSaving}
              className="block w-full text-xs text-[#74738A] file:mr-3 file:px-4 file:py-2 file:rounded-xl file:border-0 file:bg-[#6425E8] file:text-white file:font-bold file:cursor-pointer disabled:opacity-60"
            />
            <p className="text-xs text-[#74738A] mt-1">
              {isUploading ? 'Uploading...' : 'JPG, PNG or WebP, up to 5 MB.'}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Biography & Experience
            </label>
            <textarea
              rows={4}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            />

            <div>
              <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
                Academic Level
              </label>
              <select
                className="w-full px-3 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
                value={academicLevel}
                onChange={(e) => setAcademicLevel(e.target.value as any)}
              >
                {ACADEMIC_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Input
            label="Skills (comma-separated)"
            placeholder="Figma, UI Design, Next.js, Python, Writing"
            value={skillsStr}
            onChange={(e) => setSkillsStr(e.target.value)}
          />

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Work Availability
            </label>
            <select
              className="w-full px-3 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
            >
              <option value="Available for work">Available for work</option>
              <option value="Part-time">Part-time</option>
              <option value="Busy with exams">Busy with exams</option>
              <option value="Hiring talent">Hiring talent</option>
            </select>
          </div>

          {saved && (
            <p className="text-xs text-emerald-600 font-bold">✓ Profile updated successfully!</p>
          )}

          {error && <p className="text-xs text-rose-500">{error}</p>}

          <div className="pt-2 flex justify-end">
            <Button type="submit" variant="primary" size="sm" isLoading={isSaving} disabled={isSaving || isUploading}>
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}