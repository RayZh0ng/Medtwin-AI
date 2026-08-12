import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { config } from 'dotenv';

const ENV_FILES: Record<string, string> = {
  development: '.env.development',
  production: '.env.production',
};

export function loadEnv() {
  const mode = process.env.NODE_ENV === 'production' ? 'production' : 'development';
  const envFile = ENV_FILES[mode];
  const envPath = resolve(process.cwd(), envFile);
  const fallbackPath = resolve(process.cwd(), '.env');

  if (existsSync(envPath)) {
    config({ path: envPath, quiet: true });
    return;
  }

  config({ path: fallbackPath, quiet: true });
}

loadEnv();

export function requireEnv(name: string, minLength = 1): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  if (value.length < minLength) {
    throw new Error(`${name} must contain at least ${minLength} characters`);
  }
  return value;
}

export function getBooleanEnv(name: string, fallback = false): boolean {
  const value = process.env[name]?.trim().toLowerCase();
  if (!value) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(value);
}
