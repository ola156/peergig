import type { SupabaseClient, User } from '@supabase/supabase-js';

export const AVATAR_URL =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400';

// Any Nigerian school address, e.g. name@stu.ui.edu.ng or name@unilag.edu.ng
export const isSchoolEmail = (email: string) => /\.edu\.ng$/i.test(email.trim());

/**
 * Loads the signed-in user's profile, creating it from the signup metadata if it
 * is missing (e.g. accounts that had to confirm their email first).
 * Returns the object shape the marketplace store expects.
 */
export async function loadOrCreateProfile(supabase: SupabaseClient, user: User) {
  const meta = user.user_metadata ?? {};
  const email = user.email ?? '';

  let { data: profile, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw new Error(`Could not load your profile: ${error.message}`);

  if (!profile) {
    const verified = Boolean(user.email_confirmed_at) && isSchoolEmail(email);
    const university = meta.university_name ?? '';
    const department = meta.department ?? '';

    const created = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        email,
        full_name: meta.full_name ?? '',
        username: meta.username ?? `user_${user.id.slice(0, 8)}`,
        avatar_url: AVATAR_URL,
        department,
        academic_level: meta.academic_level ?? null,
        university_name: university,
        bio: `${university} student studying ${department}.`,
        skills: ['Student Talent', 'PeerGig Freelancer'],
        availability: 'Available for work',
        role: 'user',
        verification_status: verified ? 'verified' : 'unverified',
        verified_at: verified ? new Date().toISOString() : null,
      })
      .select()
      .single();

    if (created.error) {
      throw new Error(`Could not create your profile: ${created.error.message}`);
    }
    profile = created.data;
  }

  return {
    university_id: meta.university_id ?? '',
    rating: 5.0,
    review_count: 0,
    completed_orders_count: 0,
    created_at: user.created_at,
    updated_at: user.created_at,
    ...profile,
  };
}