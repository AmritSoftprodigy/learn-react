const DEFAULT_DEV_API_BASE_URL = 'http://localhost:5000';
const DEFAULT_PROD_API_BASE_URL = 'https://rag-backend-gxvx.onrender.com';
const isProduction = process.env.NODE_ENV === 'production';
const configuredApiBaseUrl = process.env.PARCEL_BACKEND_URL ?? (
  isProduction ? DEFAULT_PROD_API_BASE_URL : DEFAULT_DEV_API_BASE_URL
);

if (isProduction && !configuredApiBaseUrl.startsWith('https://')) {
  throw new Error('PARCEL_BACKEND_URL must use HTTPS in production');
}

export const env = {
  apiBaseUrl: configuredApiBaseUrl,
} as const;
