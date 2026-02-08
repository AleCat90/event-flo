export function normalizeGuestCount(guestCount) {
  if (!guestCount) return null;

  if (typeof guestCount === 'number') return guestCount;

  if (typeof guestCount === 'string') {
    const num = parseInt(guestCount.replace(/\D/g, ''), 10);
    return Number.isNaN(num) ? null : num;
  }

  return null;
}
