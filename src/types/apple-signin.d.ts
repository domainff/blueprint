// Minimal typings for Sign in with Apple JS (appleid.cdn-apple.com .../appleid.auth.js).
// Only the pieces AppleSignInButton uses.

interface AppleSignInConfig {
    clientId: string;
    scope?: string;
    redirectURI: string;
    state?: string;
    nonce?: string;
    usePopup?: boolean;
}

interface AppleSignInResponse {
    authorization: {
        code: string;
        id_token: string;
        state?: string;
    };
    /** Sent only the first time the person authorizes the site. */
    user?: {
        email?: string;
        name?: {firstName?: string; lastName?: string};
    };
}

interface Window {
    AppleID?: {
        auth: {
            init(config: AppleSignInConfig): void;
            /** Rejects with `{error: string}` when the person cancels or Apple refuses. */
            signIn(): Promise<AppleSignInResponse>;
        };
    };
}
