import {useEffect, useState} from 'react';
import AppleIcon from '@mui/icons-material/Apple';
import {
    APPLE_CLIENT_ID as CLIENT_ID,
    isAppleSignInCancelled,
} from '../auth/appleSignIn';

const APPLE_JS_SRC =
    'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js';

let appleLoader: Promise<void> | null = null;

/** Loads Sign in with Apple JS once per page and points it at our Services ID. */
function loadAppleJs(): Promise<void> {
    if (!appleLoader) {
        appleLoader = new Promise<void>((resolve, reject) => {
            const script = document.createElement('script');
            script.src = APPLE_JS_SRC;
            script.async = true;
            script.defer = true;
            script.onload = () => {
                if (!window.AppleID) {
                    appleLoader = null;
                    reject(new Error('Sign in with Apple did not load'));
                    return;
                }
                window.AppleID.auth.init({
                    clientId: CLIENT_ID,
                    scope: 'email',
                    // This has to be one of the Return URLs registered on the Services
                    // ID, even though the popup never navigates to it. The origin has no
                    // trailing slash, which is how the site's address is registered.
                    redirectURI: window.location.origin,
                    usePopup: true,
                });
                resolve();
            };
            script.onerror = () => {
                appleLoader = null;
                reject(new Error('Failed to load Sign in with Apple'));
            };
            document.head.appendChild(script);
        });
    }
    return appleLoader;
}

type Props = {
    /** Receives Apple's identity token. Send it to the Domain API to verify. */
    onCredential: (idToken: string) => void;
    disabled?: boolean;
    width?: number;
};

/**
 * "Continue with Apple". Hidden entirely when VITE_APPLE_CLIENT_ID is not configured, so
 * the modal degrades to the other sign-in options.
 *
 * Apple's script can draw its own button, but only into one element with a fixed id. This
 * one is ours, drawn to Apple's rules for a dark page (white, their logo, their wording)
 * and sized to sit under the Google button.
 */
export default function AppleSignInButton({onCredential, disabled, width = 360}: Props) {
    const [ready, setReady] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!CLIENT_ID) {
            console.warn('VITE_APPLE_CLIENT_ID is not set; Apple sign-in is hidden.');
            return;
        }
        let cancelled = false;
        // The script is loaded up front, not on click: browsers only allow the popup when
        // signIn() runs directly inside the click.
        loadAppleJs()
            .then(() => {
                if (!cancelled) setReady(true);
            })
            .catch(() => {
                if (!cancelled) setError('Apple sign-in failed to load.');
            });
        return () => {
            cancelled = true;
        };
    }, []);

    if (!CLIENT_ID) return null;

    function signIn() {
        const apple = window.AppleID;
        if (!apple) return;
        setError('');
        apple.auth
            .signIn()
            .then(response => onCredential(response.authorization.id_token))
            .catch((reason: unknown) => {
                if (isAppleSignInCancelled(reason)) return;
                console.warn('Sign in with Apple failed', reason);
                setError('Apple sign-in did not finish. Please try again.');
            });
    }

    return (
        <>
            <button
                type="button"
                onClick={signIn}
                disabled={disabled || !ready}
                style={{
                    width: Math.min(width, 400),
                    height: 40,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: 0,
                    border: 'none',
                    borderRadius: 20,
                    background: '#FFFFFF',
                    color: '#000000',
                    fontFamily:
                        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: disabled || !ready ? 'default' : 'pointer',
                    opacity: disabled || !ready ? 0.5 : 1,
                }}
            >
                <AppleIcon sx={{fontSize: 20, marginTop: '-3px'}} />
                Continue with Apple
            </button>
            {error && <div style={{color: '#E84D57'}}>{error}</div>}
        </>
    );
}
