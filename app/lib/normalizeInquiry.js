export function normalizePriorities(priorities) {
  if (!priorities) return [];

  if (Array.isArray(priorities)) return priorities;

  if (typeof priorities === 'string') {
    try {
      const parsed = JSON.parse(priorities);
      return Array.isArray(parsed)
        ? parsed
        : parsed
        ? [parsed]
        : [];
    } catch {
      return priorities
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    }
  }

  if (typeof priorities === 'object') {
    return Object.values(priorities);
  }

  return [];
}

export function normalizeInquiry(raw) {
  if (!raw) return null;

  return {
    id: raw.objectID || raw.id || crypto.randomUUID(),

    weddingType: raw.weddingType || null,

    summary:
      raw.summary ||
      raw.aiSummary ||
      'No summary generated yet',

    guestCount:
      typeof raw.guestCount === 'number'
        ? raw.guestCount
        : parseInt(raw.guestCount, 10) || null,

    priorities: normalizePriorities(raw.priorities),

    budget: raw.budget?.tier || 'flexible',

    urgency: raw.timeline?.urgency || 'flexible',

    culture:
      raw.culture?.primary ||
      raw.raw?.culture ||
      'Not specified',

    email: raw.contact?.email || '—',

    isMultiDay: Boolean(raw.events?.isMultiDay),

    createdAt: raw.createdAt || raw.created_at || Date.now(),
  };
}

