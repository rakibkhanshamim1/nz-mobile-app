/** The Google sign-in return link is read by the login screen itself, so the router ignores it. */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  if (!path.includes("google-auth")) return path;
  return initial ? "/" : null;
}
