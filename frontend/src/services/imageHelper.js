/**
 * Helper to generate optimized image URLs using Supabase Image Transformation
 * Format: https://[project].supabase.co/storage/v1/render/image/public/[bucket]/[path]?width=X&quality=Y&format=webp
 */
export const getOptimizedImage = (url, { width, quality = 75, format = 'webp' } = {}) => {
  if (!url) return 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=' + width;
  
  // If it's a relative path from our Laravel backend (doesn't start with http)
  if (!url.startsWith('http')) {
    return `http://localhost:8000/storage/${url}`;
  }

  // If it's a Supabase URL
  if (url.includes('supabase.co/storage/v1/object/public/')) {
    const baseUrl = url.replace('/object/public/', '/render/image/public/');
    return `${baseUrl}?width=${width}&quality=${quality}&format=${format}`;
  }

  // Fallback for Unsplash
  if (url.includes('unsplash.com')) {
    return `${url}&w=${width}&q=${quality}&fm=${format}`;
  }

  return url;
};

export const getSrcSet = (url) => {
  return `
    ${getOptimizedImage(url, { width: 500, quality: 70 })} 500w,
    ${getOptimizedImage(url, { width: 1200, quality: 75 })} 1200w,
    ${getOptimizedImage(url, { width: 2000, quality: 80 })} 2000w
  `;
};
