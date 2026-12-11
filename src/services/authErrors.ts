const msgMap: Record<string, string> = {
  "auth/invalid-email": "Enter a valid email address.",
  "auth/missing-email": "Enter a valid email address.",
  "auth/missing-password": "Enter a password.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/email-already-in-use": "An account already exists for that email.",
  "auth/invalid-credential": "That email and password don't match an account.",
  "auth/wrong-password": "That email and password don't match an account.",
  "auth/user-not-found": "That email and password don't match an account.",
  "auth/user-disabled": "That account has been disabled.",
  "auth/too-many-requests": "Too many attempts. Wait a bit and try again.",
  "auth/network-request-failed": "Can't reach the server. Check your connection and try again.",
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/cancelled-popup-request": "Google sign-in was cancelled.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/unauthorized-domain": "This site isn't approved for Google sign-in yet. Add it under Authentication settings in Firebase.",
  "auth/operation-not-allowed": "That sign-in method isn't turned on in Firebase yet.",
  "auth/account-exists-with-different-credential": "An account already exists for that email. Sign in with your password instead.",
};

export function friendlyAuthError(err: unknown): string {
  const hasCode = typeof err === "object" && err !== null && "code" in err;
  const code = hasCode ? String((err as { code: unknown }).code) : "";
  return msgMap[code] ?? "Something went wrong. Try again.";
}
