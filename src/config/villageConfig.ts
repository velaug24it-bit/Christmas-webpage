import { VillageAudience } from '../types/village';

export interface AudiencePreset {
  label: string;
  subtitle: string;
  greetingFooter: string;
}

const AUDIENCE_PRESETS: Record<VillageAudience, AudiencePreset> = {
  college: {
    label: 'Campus Winter Celebration',
    subtitle:
      'Explore the snowy quad, hang your semester wish on the tree, shake the magic snow globe, and send a card to friends.',
    greetingFooter: 'Wishing our entire campus community warmth, joy, and bright exams ahead.',
  },
  'friends-family': {
    label: 'Friends & Family Gathering',
    subtitle:
      'Stroll through our snowy village, hang a wish on our shared Christmas tree, shake the magic snow globe, and send a festive card.',
    greetingFooter: 'Made with love for friends and family near and far.',
  },
  business: {
    label: 'Holiday Team & Client Village',
    subtitle:
      'Celebrate a wonderful year together—leave a wish on the company tree, test your holiday trivia, and share seasonal greetings.',
    greetingFooter: 'Warmest season’s greetings to our team, partners, and clients.',
  },
};

function resolveAudience(): VillageAudience {
  const raw = import.meta.env.VITE_VILLAGE_AUDIENCE;
  if (raw === 'college' || raw === 'business' || raw === 'friends-family') {
    return raw;
  }
  return 'friends-family';
}

export const VILLAGE_AUDIENCE = resolveAudience();
export const AUDIENCE_INFO = AUDIENCE_PRESETS[VILLAGE_AUDIENCE];

export const VILLAGE_TITLE =
  (import.meta.env.VITE_VILLAGE_TITLE as string | undefined)?.trim() ||
  'Christmas Village & Wish Tree';

export const MAX_NAME_LENGTH = 30;
export const MAX_WISH_LENGTH = 120;
export const POST_COOLDOWN_SECONDS = 60;
export const MAX_WISHES_PER_SESSION = 10;
export const TREE_VISIBLE_ORNAMENT_LIMIT = 48;
