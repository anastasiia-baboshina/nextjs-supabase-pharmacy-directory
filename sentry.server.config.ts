import * as Sentry from "@sentry/nextjs";

// No DSN => the SDK stays disabled. Nothing is sent and nothing breaks.
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  enabled: Boolean(process.env.SENTRY_DSN),
  environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});
