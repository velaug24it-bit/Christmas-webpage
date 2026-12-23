import { GreetingCardData } from '../types/village';

export function encodeCardToToken(data: GreetingCardData): string {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCardFromToken(token: string): GreetingCardData | null {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(
      new TextDecoder().decode(bytes)
    ) as Partial<GreetingCardData>;
    if (!parsed || typeof parsed.message !== 'string') return null;

    return {
      to: String(parsed.to ?? 'Friend').slice(0, 30),
      from: String(parsed.from ?? 'Someone Special').slice(0, 30),
      message: String(parsed.message ?? '').slice(0, 200),
      theme:
        parsed.theme === 'crimson' || parsed.theme === 'pine'
          ? parsed.theme
          : 'starlight',
      stamp:
        parsed.stamp === 'santa' ||
        parsed.stamp === 'star' ||
        parsed.stamp === 'gift'
          ? parsed.stamp
          : 'tree',
    };
  } catch {
    return null;
  }
}
