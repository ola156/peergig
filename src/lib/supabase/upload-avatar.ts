import { createClient } from '@/lib/supabase/client';

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB, same limit as the storage bucket

/** Uploads a photo, saves it on the user's profile and returns its public URL. */
export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const ext = EXTENSIONS[file.type];
  if (!ext) throw new Error('Please choose a JPG, PNG or WebP image.');
  if (file.size > MAX_BYTES) throw new Error('Image must be 5 MB or smaller.');

  const supabase = createClient();
  // A new name each time, so browsers don't keep showing the cached old photo
  const path = `${userId}/avatar-${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('avatars')
    .upload(path, file, { contentType: file.type });
  if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);

  // .select().single() makes a blocked update (0 rows) show up as an error
  const { error: saveError } = await supabase
    .from('profiles')
    .update({ avatar_url: data.publicUrl })
    .eq('id', userId)
    .select('id')
    .single();
  if (saveError) throw new Error(`Could not save your photo: ${saveError.message}`);

  return data.publicUrl;
}