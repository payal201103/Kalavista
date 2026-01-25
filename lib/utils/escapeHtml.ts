/**
 * Escapes HTML entities in a string to prevent XSS attacks
 * @param text - The text to escape (can be string, null, or undefined)
 * @returns The escaped HTML string (empty string if input is null/undefined)
 */
export function escapeHtml(text: string | null | undefined): string {
  if (!text) return '';
  
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  
  return String(text).replace(/[&<>"']/g, (m) => map[m]);
}

