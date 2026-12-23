// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";
import { SENTRY_ENABLED } from "@/config/sentry";
import { scrubOptions } from "@/config/sentry-scrub";

// Visitors to a shared group aren't users of the app: don't record them.
const isPublicPage = window.location.pathname.startsWith("/p/");

Sentry.init({
  // Off when running locally; see src/config/sentry.ts.
  enabled: SENTRY_ENABLED,

  // Keep public group links out of reports; see src/config/sentry-scrub.ts.
  ...scrubOptions,

  // An expired or missing login session is expected, not a bug; the app sends
  // the user to log in. See NoSessionError in get-current-user.ts.
  ignoreErrors: ["No session found for current user"],

  dsn: "https://1f0cbaed963eb1c3aaa9f6cdc04810df@o348873.ingest.us.sentry.io/4512127734448128",

  // Add optional integrations for additional features
  integrations: isPublicPage ? [] : [Sentry.replayIntegration()],

  // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
  tracesSampleRate: 1,

  // Define how likely Replay events are sampled.
  // This sets the sample rate to be 10%. You may want this to be 100% while
  // in development and sample at a lower rate in production
  replaysSessionSampleRate: 0.1,

  // Define how likely Replay events are sampled when an error occurs.
  replaysOnErrorSampleRate: 1.0,

  dataCollection: {
    // To disable sending user data and HTTP bodies, uncomment the lines below. For more info visit:
    // https://docs.sentry.io/platforms/javascript/guides/nextjs/configuration/options/#dataCollection
    // userInfo: false,
    // httpBodies: [],
  },
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
