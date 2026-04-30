const DEFAULT_API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://api.seatswap.app';
const DEFAULT_POLL_INTERVAL_MS = 4000;
const DEFAULT_REQUEST_TIMEOUT_MS = 3500;

const parseNumberEnv = (value: string | undefined, fallback: number) => {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return parsed;
};

const baseUrlFromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
const sanitizedBaseUrl = baseUrlFromEnv
  ? baseUrlFromEnv.replace(/\/+$/, '')
  : DEFAULT_API_BASE_URL;

export const API_BASE_URL = sanitizedBaseUrl;
export const SEATS_ENDPOINT = `${API_BASE_URL}/seats`;
export const POLL_INTERVAL_MS = parseNumberEnv(
  process.env.EXPO_PUBLIC_POLL_INTERVAL_MS,
  DEFAULT_POLL_INTERVAL_MS
);
export const REQUEST_TIMEOUT_MS = parseNumberEnv(
  process.env.EXPO_PUBLIC_REQUEST_TIMEOUT_MS,
  DEFAULT_REQUEST_TIMEOUT_MS
);
