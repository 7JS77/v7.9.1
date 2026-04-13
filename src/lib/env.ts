/**
 * Environment variable validation via Zod.
 *
 * CHANGES FROM v7.0:
 * - Added INQUIRY_EMAIL variable
 * - Removed silent cast-as-valid on validation failure — missing required vars
 *   now produce explicit undefined values that callers must handle.
 */
import { z } from 'zod';

const envSchema = z.object({
  TWELVE_DATA_API_KEY: z.string().optional().default(''),
  METALPRICE_API_KEY: z.string().optional().default(''),
  RECAPTCHA_SECRET_KEY: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  CONTACT_EMAIL: z.string().email().default('office@aurexon.at'),
  INQUIRY_EMAIL: z.string().email().default('office@aurexon.at'),
  NEXT_PUBLIC_APP_URL: z.string().url().default('https://aurexon.at'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

const rawEnv = {
  TWELVE_DATA_API_KEY: process.env.TWELVE_DATA_API_KEY,
  METALPRICE_API_KEY: process.env.METALPRICE_API_KEY,
  RECAPTCHA_SECRET_KEY: process.env.RECAPTCHA_SECRET_KEY,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  CONTACT_EMAIL: process.env.CONTACT_EMAIL,
  INQUIRY_EMAIL: process.env.INQUIRY_EMAIL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NODE_ENV: process.env.NODE_ENV,
};

const parsed = envSchema.safeParse(rawEnv);

if (!parsed.success) {
  const missing = parsed.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  console.warn(
    `⚠️  Environment variable issues:\n${missing}\n\nMarket data and email delivery will use fallback/demo values.`,
  );
}

export const env = parsed.success
  ? parsed.data
  : {
      TWELVE_DATA_API_KEY: '',
      METALPRICE_API_KEY: '',
      RECAPTCHA_SECRET_KEY: undefined,
      RESEND_API_KEY: undefined,
      CONTACT_EMAIL: 'office@aurexon.at',
      INQUIRY_EMAIL: 'office@aurexon.at',
      NEXT_PUBLIC_APP_URL: 'https://aurexon.at',
      NODE_ENV: (process.env.NODE_ENV ?? 'development') as 'development' | 'production' | 'test',
    };

export const isDev = env.NODE_ENV === 'development';
export const isProd = env.NODE_ENV === 'production';
