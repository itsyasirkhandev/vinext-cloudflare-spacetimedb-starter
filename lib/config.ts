import { Schema } from "effect";

/**
 * Public, build-time configuration. vinext inlines `process.env.NEXT_PUBLIC_*`
 * into both the browser and Worker bundles, so every key must be read with a
 * literal `process.env.NEXT_PUBLIC_...` expression. Never put secrets here.
 */
const PublicConfig = Schema.Struct({
  siteUrl: Schema.String,
  spacetimedbUri: Schema.String,
  spacetimedbDatabase: Schema.NonEmptyString,
  firebaseApiKey: Schema.String,
  firebaseAuthDomain: Schema.String,
  firebaseProjectId: Schema.String,
  firebaseAppId: Schema.String,
});

export type PublicConfig = typeof PublicConfig.Type;

export const publicConfig: PublicConfig = Schema.decodeSync(PublicConfig)({
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:5173",
  spacetimedbUri: process.env.NEXT_PUBLIC_SPACETIMEDB_URI ?? "ws://localhost:3000",
  spacetimedbDatabase: process.env.NEXT_PUBLIC_SPACETIMEDB_DB_NAME ?? "vinext-starter",
  firebaseApiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  firebaseAuthDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  firebaseProjectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  firebaseAppId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
});

export const isAuthConfigured =
  publicConfig.firebaseApiKey.length > 0 &&
  publicConfig.firebaseAuthDomain.length > 0 &&
  publicConfig.firebaseProjectId.length > 0;
