import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// Load server/.env regardless of the current working directory (e.g. repo root vs server/).
// Existing environment variables (such as those set on Render) are never overridden.
const envPath = fileURLToPath(new URL('../.env', import.meta.url));
dotenv.config({ path: envPath });

let warnedMissingSecret = false;

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) return secret;

  if (!warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn(
      '⚠️ JWT_SECRET is not set. Using insecure fallback secret — set JWT_SECRET in your environment before deploying.'
    );
  }
  return 'secret';
}
