'use client';

// CHANGED: Replaced debug red/white page with branded production error UI.
// Raw error.message is only shown in development — never to production end-users.

import Link from 'next/link';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-20">
      <div className="bg-ink-3 border border-border-default border-l-4 border-l-error p-10 max-w-xl w-full">
        <div className="text-xs font-bold tracking-ultra uppercase text-error mb-3">
          — Fehler / Error
        </div>
        <h1 className="font-display text-3xl font-light text-text-primary mb-4">
          Something went wrong
        </h1>
        <p className="text-sm text-text-secondary leading-relaxed mb-6">
          An unexpected error occurred on this page. Please try again or return to the homepage.
          {error.digest && (
            <span className="block mt-2 font-mono text-xs text-text-tertiary">
              Reference: {error.digest}
            </span>
          )}
        </p>

        {/* Show raw message only in development */}
        {isDev && error?.message && (
          <pre className="bg-ink-4 border border-border-subtle text-error font-mono text-xs p-4 mb-6 overflow-auto whitespace-pre-wrap">
            {error.message}
          </pre>
        )}

        <div className="flex gap-3 flex-wrap">
          <button
            onClick={reset}
            className="btn-primary"
          >
            Try Again
          </button>
          <Link href="/" className="btn-outline">
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
