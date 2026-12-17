import type { Locale } from '@/core/types';
import { en } from './en';
import { es } from './es';
import { pt } from './pt';
import type { Messages } from './types';

export const messagesByLocale: Record<Locale, Messages> = { pt, en, es };

export const SUPPORTED_LOCALES: readonly Locale[] = ['pt', 'en', 'es'];

export function isLocale(value: string | null | undefined): value is Locale {
  return value === 'pt' || value === 'en' || value === 'es';
}

export type { Messages };
