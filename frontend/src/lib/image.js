/**
 * Downscale/re-encode a photo in the browser before upload: phone photos are
 * often 5–12MB, but ~2000px JPEG is plenty for the gallery and the event
 * slideshow, and it keeps uploads fast on mobile data.
 * Falls back to the original file if the browser can't decode it (e.g. HEIC
 * on non-Safari browsers) — the backend accepts those up to its size limit.
 */
export async function compressImage(file, maxDim = 2000, quality = 0.85) {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality)
    );
    if (!blob) return file;

    // Only use the re-encoded version if it actually saved space.
    return blob.size < file.size
      ? new File([blob], 'photo.jpg', { type: 'image/jpeg' })
      : file;
  } catch {
    return file;
  }
}
