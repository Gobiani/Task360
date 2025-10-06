import * as crypto from 'crypto';

/**
 * Generate a hash for cache key from query parameters
 */
export function generateCacheKey(params: Record<string, any>): string {
  // Sort keys for consistent hashing
  const sortedKeys = Object.keys(params).sort();
  const normalized = sortedKeys.reduce((acc, key) => {
    acc[key] = params[key];
    return acc;
  }, {} as Record<string, any>);

  const str = JSON.stringify(normalized);
  return crypto.createHash('sha256').update(str).digest('hex');
}
