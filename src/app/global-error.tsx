'use client';

// globals.css MUST be imported here so Tailwind utility classes work.
// global-error.tsx renders its own <html><body> tree outside of any
// layout — without this import, no CSS is loaded at all.
import '@/app/globals.css';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-ink text-text-primary flex items-center justify-center min-h-screen p-6">
        <div className="bg-ink-3 border-l-4 border-error p-8 max-w-2xl w-full shadow-lg">
          <h2 className="font-display text-3xl text-text-primary mb-4">Something went wrong</h2>
          <p className="text-sm text-text-secondary mb-4">
            A critical error occurred. Please try to recover or reload the page.
          </p>
          <div className="bg-ink-4 p-4 text-error font-mono text-xs rounded mb-6 overflow-auto">
            {error.message || 'Unknown fatal error occurred.'}
          </div>
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={() => reset()}
              className="px-5 py-3 bg-gold text-ink text-xs font-bold uppercase tracking-wider hover:bg-gold-light transition-colors"
            >
              Try to Recover
            </button>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-3 bg-transparent border border-gold-dark text-gold text-xs font-bold uppercase tracking-wider hover:border-gold transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
