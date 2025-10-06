/**
 * Normalize hotel name for deduplication
 * - Convert to lowercase
 * - Trim whitespace
 * - Remove multiple spaces
 * - Remove special characters
 */
export function normalizeHotelName(name: string): string {
  if (!name) return '';
  
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9\s]/g, '');
}
