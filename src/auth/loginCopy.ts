import {appleSignInEnabled} from './appleSignIn';
import {googleSignInEnabled} from './googleSignIn';

/** True when the login modal shows at least one "Continue with" button above the form. */
export const socialSignInEnabled = googleSignInEnabled || appleSignInEnabled;

const PASSWORD_HINT =
    'sign in with the same email and password you use on the Flock Fantasy website.';

// We find an Apple customer's account by the email Apple passes on. With Hide My Email it
// passes a made-up address instead, so the modal asks for the real one before they choose.
const SHARE_EMAIL_HINT = 'choose Share My Email so we can find your account';

/**
 * The line under the login modal's title: which button or form a customer should use.
 * The flags default to how the site was built; they are parameters so the wording can be
 * checked for every combination.
 */
export function loginDescription(
    google: boolean = googleSignInEnabled,
    apple: boolean = appleSignInEnabled
): string {
    if (google && apple) {
        return `Signed up for Flock with Google or Apple? Use the same button here. With Apple, ${SHARE_EMAIL_HINT}. Otherwise, ${PASSWORD_HINT}`;
    }
    if (apple) {
        return `Signed up for Flock with Apple? Use the Apple button, and ${SHARE_EMAIL_HINT}. Otherwise, ${PASSWORD_HINT}`;
    }
    if (google) {
        return `Signed up for Flock with Google? Use the Google button. Otherwise, ${PASSWORD_HINT}`;
    }
    return 'Login using the same email and password used on the Flock Fantasy website';
}
