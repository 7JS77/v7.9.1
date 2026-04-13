/**
 * src/app/layout.tsx — Minimal Root Pass-Through Layout
 *
 * Required by Next.js when src/app/page.tsx exists at the app root.
 * Uses the pass-through fragment pattern so that src/app/[locale]/layout.tsx
 * remains the true Root Layout and retains full control of <html lang> and
 * <body> — preventing duplicate html/body nesting.
 *
 * The root page.tsx immediately issues a server-side redirect('/de'), so this
 * layout is only invoked for that redirect path and never renders HTML.
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
