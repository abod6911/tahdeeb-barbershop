const BASE_URL = import.meta.env.BASE_URL || '/';

/**
 * Resolves public asset paths so they work identically at `/` (dev/custom domain)
 * and under subpaths like `/tahdeeb-barbershop/` (GitHub Pages).
 */
export const resolveAssetUrl = (path: string): string => {
  if (!path) return path;
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  const normalizedBase = BASE_URL.endsWith('/') ? BASE_URL : `${BASE_URL}/`;
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${cleanPath}`;
};
