/** Demo content is opt-in and limited to the local preview environment. */
export function isLocalDemoEnabled(
  appEnv: string | undefined,
  enabled: string | undefined,
): boolean {
  return appEnv === "local" && enabled === "true";
}
