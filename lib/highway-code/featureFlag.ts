/**
 * Learner Highway Code switch.
 * Server env only. Unset, empty, or anything other than true/1/yes/on is OFF.
 * Turning it on does not publish rules or change stored cards.
 * Admin routes do not read this flag.
 */

export function isHighwayCodeEnabled(
  env: NodeJS.ProcessEnv | Record<string, string | undefined> = process.env
): boolean {
  const raw = (env.HIGHWAY_CODE_ENABLED || '').trim().toLowerCase();
  return raw === 'true' || raw === '1' || raw === 'yes' || raw === 'on';
}
