import {
  DONATE_PROMPT_COOLDOWN_DAYS,
  shouldShowDonatePrompt,
} from '@/lib/donations/donate-prompt-schedule';

describe('shouldShowDonatePrompt', () => {
  const now = Date.parse('2026-06-01T12:00:00.000Z');

  it('allows first presentation when never shown', () => {
    expect(shouldShowDonatePrompt(null, now)).toBe(true);
  });

  it('blocks within the cooldown window', () => {
    const twoWeeksAgo = new Date(now - 14 * 86_400_000).toISOString();
    expect(shouldShowDonatePrompt(twoWeeksAgo, now)).toBe(false);
  });

  it('allows again after the full cooldown', () => {
    const exactlyCooldown = new Date(
      now - DONATE_PROMPT_COOLDOWN_DAYS * 86_400_000
    ).toISOString();
    expect(shouldShowDonatePrompt(exactlyCooldown, now)).toBe(true);
  });

  it('treats invalid timestamps as eligible', () => {
    expect(shouldShowDonatePrompt('not-a-date', now)).toBe(true);
  });
});