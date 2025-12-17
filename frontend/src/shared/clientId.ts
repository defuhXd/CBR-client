const KEY = 'cbr_client_id';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'cid_' + Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function getClientId(): string {
  const existing = localStorage.getItem(KEY);
  if (existing) return existing;

  return persistClientId(generateId());
}

export function persistClientId(id: string): string {
  localStorage.setItem(KEY, id);
  return id;
}
