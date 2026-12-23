import { MAX_NAME_LENGTH, MAX_WISH_LENGTH } from '../config/villageConfig';

// Normalized offensive terms checked with word boundaries and basic leetspeak normalization.
const BLOCKED_WORDS = [
  'fuck',
  'shit',
  'bitch',
  'asshole',
  'bastard',
  'dick',
  'pussy',
  'cunt',
  'whore',
  'slut',
  'faggot',
  'nigger',
  'nigga',
  'retard',
  'kike',
  'chink',
  'spic',
  'twat',
  'cock',
  'motherfucker',
  'bullshit',
  'porn',
  'kill yourself',
  'kys',
];

function normalizeForModeration(input: string): string {
  return input
    .toLowerCase()
    .replace(/[@4]/g, 'a')
    .replace(/[!1|]/g, 'i')
    .replace(/[3]/g, 'e')
    .replace(/[0]/g, 'o')
    .replace(/[$5]/g, 's')
    .replace(/[7]/g, 't')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function containsOffensiveLanguage(text: string): boolean {
  const normalized = normalizeForModeration(text);
  const collapsed = normalized.replace(/(.)\1{2,}/g, '$1$1');

  for (const word of BLOCKED_WORDS) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(normalized) || regex.test(collapsed)) {
      return true;
    }
  }
  return false;
}

export function containsUrlOrSpam(text: string): boolean {
  return /(https?:\/\/|www\.|\.[a-z]{2,}\/)/i.test(text);
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
  cleanName: string;
  cleanWish: string;
}

export function validateWishInput(name: string, wish: string): ValidationResult {
  const cleanName = name.replace(/\s+/g, ' ').trim();
  const cleanWish = wish.replace(/\s+/g, ' ').trim();

  if (!cleanName) {
    return {
      valid: false,
      error: 'Please enter your name or nickname before hanging an ornament.',
      cleanName,
      cleanWish,
    };
  }

  if (cleanName.length > MAX_NAME_LENGTH) {
    return {
      valid: false,
      error: `Name must be ${MAX_NAME_LENGTH} characters or fewer.`,
      cleanName,
      cleanWish,
    };
  }

  if (!cleanWish) {
    return {
      valid: false,
      error: 'Please write a short holiday wish before hanging it on the tree.',
      cleanName,
      cleanWish,
    };
  }

  if (cleanWish.length > MAX_WISH_LENGTH) {
    return {
      valid: false,
      error: `Wish must be ${MAX_WISH_LENGTH} characters or fewer.`,
      cleanName,
      cleanWish,
    };
  }

  if (containsUrlOrSpam(cleanName) || containsUrlOrSpam(cleanWish)) {
    return {
      valid: false,
      error: 'Links are not allowed in wishes—keep it heartfelt and simple!',
      cleanName,
      cleanWish,
    };
  }

  if (containsOffensiveLanguage(cleanName) || containsOffensiveLanguage(cleanWish)) {
    return {
      valid: false,
      error: 'Please keep names and wishes kind and family-friendly.',
      cleanName,
      cleanWish,
    };
  }

  return { valid: true, cleanName, cleanWish };
}
