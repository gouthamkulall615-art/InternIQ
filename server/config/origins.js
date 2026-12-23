const DEFAULT_PRODUCTION_CLIENT_URL = 'https://intern-iq-omega.vercel.app';
const DEFAULT_LOCAL_CLIENT_URL = 'http://localhost:5173';

function normalizeOrigin(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export function getConfiguredClientUrls() {
  const raw = process.env.CLIENT_URL || '';
  return raw
    .split(',')
    .map((entry) => normalizeOrigin(entry))
    .filter(Boolean);
}

export function getAllowedOrigins() {
  return [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
    DEFAULT_PRODUCTION_CLIENT_URL,
    ...getConfiguredClientUrls(),
  ];
}

export function isAllowedOrigin(origin) {
  const normalized = normalizeOrigin(origin);
  if (!normalized) return false;

  if (getAllowedOrigins().includes(normalized)) {
    return true;
  }

  return (
    /^http:\/\/localhost:\d+$/.test(normalized) ||
    /^http:\/\/127\.0\.0\.1:\d+$/.test(normalized)
  );
}

export function getDefaultClientUrl() {
  const configured = getConfiguredClientUrls();
  if (configured.length > 0) return configured[0];

  if (process.env.NODE_ENV === 'production' || process.env.RENDER) {
    return DEFAULT_PRODUCTION_CLIENT_URL;
  }
  return DEFAULT_LOCAL_CLIENT_URL;
}

export function resolveSafeClientOrigin(candidate) {
  const normalized = normalizeOrigin(candidate);
  if (normalized && isAllowedOrigin(normalized)) {
    return normalized;
  }
  return getDefaultClientUrl();
}
