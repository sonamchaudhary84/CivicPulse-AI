export function formatDate(isoString) {
  if (!isoString) return 'Pending';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function formatDateTime(isoString) {
  if (!isoString) return 'Pending';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export function formatCoordinates(lat, lng) {
  if (typeof lat !== 'number' || typeof lng !== 'number') return 'Not selected';
  return `${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`;
}

export function generateDemoComplaintId(existingCount = 0) {
  const base = 1043 + existingCount;
  const randomSuffix = Math.floor(10 + Math.random() * 89);
  return `CP-2026-${base}${randomSuffix}`;
}
