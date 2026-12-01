/**
 * Firebase Auth settings for the module.
 *
 * SpacetimeDB accepts any correctly signed OIDC token, so the module must check
 * the issuer and audience itself. Modules cannot read environment variables;
 * edit this file and republish when you change your Firebase project.
 *
 * Your Firebase project ID is a public value (it is also shipped to the browser).
 * Never put a secret or service account key here.
 */
export const FIREBASE_PROJECT_ID = "vinextspacetimestarter";
