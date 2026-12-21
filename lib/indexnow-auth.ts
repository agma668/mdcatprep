export type IndexNowCronAuthorization =
  | "authorized"
  | "unauthorized"
  | "missing_secret";

/** Cron submissions must never be authorized by an absent or blank secret. */
export function indexNowCronAuthorization(
  secret: string | undefined,
  authorization: string | null,
): IndexNowCronAuthorization {
  const configuredSecret = secret?.trim();
  if (!configuredSecret) return "missing_secret";
  return authorization === `Bearer ${configuredSecret}`
    ? "authorized"
    : "unauthorized";
}
