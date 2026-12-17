const GUEST_UUID_KEY = 'mbti_lab_guest_uuid';

export function getGuestUuid(): string {
  if (typeof window === 'undefined') return '';
  let uuid = localStorage.getItem(GUEST_UUID_KEY);
  if (!uuid) {
    uuid =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `guest-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(GUEST_UUID_KEY, uuid);
  }
  return uuid;
}
