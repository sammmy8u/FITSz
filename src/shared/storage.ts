import { supabase } from '../lib/supabase';

/**
 * Image uploads go to the public "brand-media" bucket, inside a folder named after the brand id.
 * The database only lets a brand's owner (or the admin) write into that brand's folder.
 */
export const MEDIA_BUCKET = 'brand-media';
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // matches the bucket limit
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

/** Shrink big phone photos before upload (saves storage + your shoppers' mobile data). */
async function compressImage(file: File, maxDim = 1600, quality = 0.84): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
    // keep the original if compression somehow made it bigger
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

export async function uploadBrandImage(brandId: string, file: File, kind: string): Promise<string> {
  if (!ALLOWED.includes(file.type)) {
    throw new Error('Please choose a JPG, PNG or WebP image.');
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error('That image is too large. Please choose one under 25MB.');
  }
  const blob = await compressImage(file);
  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image is still over 5MB after compression. Please choose a smaller one.');
  }
  const ext = blob.type === 'image/webp' ? 'webp' : blob.type === 'image/png' ? 'png' : 'jpg';
  const path = `${brandId}/${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, blob, {
    cacheControl: '31536000',
    upsert: false,
    contentType: blob.type,
  });
  if (error) {
    if (/bucket not found/i.test(error.message)) {
      throw new Error('The image bucket does not exist yet. Run the hardening SQL file in Supabase first.');
    }
    if (/row-level security|violates|not allowed|permission/i.test(error.message)) {
      throw new Error("You can't upload to this brand's folder.");
    }
    throw new Error(error.message);
  }
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}
