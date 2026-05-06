const DEFAULT_API_BASE_URL = 'http://localhost:5000';
const configuredApiBaseUrl = process.env.PARCEL_BACKEND_URL ?? DEFAULT_API_BASE_URL;
const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !configuredApiBaseUrl.startsWith('https://')) {
  throw new Error('PARCEL_BACKEND_URL must use HTTPS in production');
}

export const env = {
  apiBaseUrl: configuredApiBaseUrl,
} as const;
