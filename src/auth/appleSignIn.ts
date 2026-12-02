/** Sign in with Apple Services ID baked in at build time. Empty means the feature is off. */
export const APPLE_CLIENT_ID = import.meta.env.VITE_APPLE_CLIENT_ID ?? '';

/** True when the site was built with a Services ID, so the login modal should offer Apple. */
export const appleSignInEnabled = APPLE_CLIENT_ID.length > 0;

/**
 * Apple's own name for "the person closed the sheet". These are a choice, not a failure,
 * so the modal says nothing about them. `user_cancelled_authorize` is the one Apple
 * documents; `popup_closed_by_user` is not documented, and is what the script has been
 * seen to send when the window is closed instead.
 */
const CANCELLED = new Set(['user_cancelled_authorize', 'popup_closed_by_user']);

/** True when a rejected `AppleID.auth.signIn()` only means the person backed out. */
export function isAppleSignInCancelled(reason: unknown): boolean {
    if (typeof reason !== 'object' || reason === null) return false;
    const code = (reason as {error?: unknown}).error;
    return typeof code === 'string' && CANCELLED.has(code);
}
