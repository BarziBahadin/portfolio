const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MEMBER_NUMBER = /^GYM-\d{6}$/i;

/**
 * True when the box holds a complete QR token or member number: a scanner
 * (or someone typing the full ID) should check in at once, without waiting
 * for search results.
 */
export function isScanCode(value: string) {
  const v = value.trim();
  return UUID.test(v) || MEMBER_NUMBER.test(v);
}

export function scanMethod(value: string): "QR" | "BARCODE" | "SEARCH" {
  const v = value.trim();
  if (UUID.test(v)) return "QR";
  if (MEMBER_NUMBER.test(v)) return "BARCODE";
  return "SEARCH";
}
