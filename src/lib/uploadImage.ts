import { supabase, isSupabaseConfigured } from './supabase';

const MAX_SIDE = 1600; // longest edge in pixels
const BUCKET = 'brand-media';

// Phone photos are 3-10 MB. Shrinking them in the browser keeps pages fast and the free 1 GB storage lasting.
async function shrink(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Could not read that image. Please use a JPG, PNG or WebP photo.');
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not process the image.');
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.86));
  if (!blob) throw new Error('Could not process that image.');
  return blob;
}

/**
 * Uploads one photo to  brand-media/<brandId>/<random>.webp  and returns its public web address.
 * The database only lets a brand's owner (or the admin) write into that brand's folder.
 */
export async function uploadBrandImage(brandId: string, file: File): Promise<string> {
  if (!isSupabaseConfigured) throw new Error('Image upload needs Supabase to be connected.');
  if (!file.type.startsWith('image/')) throw new Error('Please choose an image file (JPG, PNG or WebP).');
  if (file.size > 30 * 1024 * 1024) throw new Error('That file is too large. Please choose a photo under 30 MB.');

  const blob = await shrink(file);
  const path = `${brandId}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: 'image/webp',
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) {
    if (/bucket not found/i.test(error.message)) {
      throw new Error('Image storage is not set up yet. Run the FITSz SQL file in Supabase first.');
    }
    if (/row-level security|not authorized|permission/i.test(error.message)) {
      throw new Error('You do not have permission to upload images for this brand.');
    }
    throw new Error(error.message);
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
