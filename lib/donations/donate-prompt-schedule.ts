/** Minimum days between donation prompt presentations on the Today tab. */
export const DONATE_PROMPT_COOLDOWN_DAYS = 21;

const MS_PER_DAY = 86_400_000;

/**
 * Whether the donate bottom sheet may be shown.
 * First eligible Today-tab focus (when donations are configured) may show
 * immediately; after any presentation we wait {@link DONATE_PROMPT_COOLDOWN_DAYS}.
 */
export function shouldShowDonatePrompt(
  lastDonatePromptAt: string | null,
  nowMs: number = Date.now()
): boolean {
  if (lastDonatePromptAt === null) return true;
  const last = Date.parse(lastDonatePromptAt);
  if (Number.isNaN(last)) return true;
  const elapsedDays = (nowMs - last) / MS_PER_DAY;
  return elapsedDays >= DONATE_PROMPT_COOLDOWN_DAYS;
}