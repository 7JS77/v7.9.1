// Required: header-based IP rate limiting needs per-request dynamic rendering.
export const dynamic = 'force-dynamic';

/**
 * POST /api/contact
 *
 * CHANGED FROM v7.0:
 * - Added IP-based rate limiting (5 requests per 15 minutes per IP)
 * - Added Content-Type header validation (returns 415 on mismatch)
 * - Implemented Resend email delivery (gracefully skipped when key absent)
 * - Returns 429 with Retry-After header when rate limited
 */
import { NextRequest, NextResponse } from 'next/server';
import { contactFormSchema } from '@/lib/zodSchemas';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { env } from '@/lib/env';
import type { FormResponse } from '@/types';

export async function POST(req: NextRequest): Promise<NextResponse<FormResponse>> {
  // ── Rate limiting ────────────────────────────────────────────────────────────
  const ip = getClientIp(req);
  const rl = checkRateLimit(ip, { limit: 5, windowSeconds: 900 }); // 5 req / 15 min
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, message: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSeconds) } },
    );
  }

  // ── Content-Type guard ────────────────────────────────────────────────────────
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    return NextResponse.json(
      { success: false, message: 'Content-Type must be application/json.' },
      { status: 415 },
    );
  }

  try {
    const body = await req.json();

    // Honeypot check — silently accept so bots think they succeeded
    if (body.honeypot) {
      return NextResponse.json({ success: true, message: 'Submitted.' });
    }

    // Zod validation
    const result = contactFormSchema.safeParse(body);
    if (!result.success) {
      const errors = result.error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { success: false, message: `Validation error: ${errors}` },
        { status: 400 },
      );
    }

    const data = result.data;
    const id = crypto.randomUUID();

    // Structured audit log — no full PII, only domain + subject for GDPR compliance
    console.log(
      '[Contact Form]',
      JSON.stringify({
        id,
        timestamp: new Date().toISOString(),
        subject: data.subject,
        emailDomain: data.email.split('@')[1] ?? 'unknown',
        privacyConsent: data.privacyConsent,
      }),
    );

    // ── Email delivery via Resend ─────────────────────────────────────────────
    if (env.RESEND_API_KEY) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(env.RESEND_API_KEY);
        await resend.emails.send({
          from: 'noreply@aurexon.at',
          to: env.CONTACT_EMAIL,
          reply_to: data.email,
          subject: `[Aurexon Contact] ${data.subject} — ${data.name}`,
          text: [
            `Contact form submission (ID: ${id})`,
            `Submitted: ${new Date().toISOString()}`,
            '',
            `Name:     ${data.name}`,
            `Email:    ${data.email}`,
            `Company:  ${data.company ?? '—'}`,
            `Subject:  ${data.subject}`,
            '',
            'Message:',
            data.message,
          ].join('\n'),
        });
      } catch (emailErr) {
        // Log but do not fail the response — the submission is logged and recoverable
        console.error('[Contact Form] Resend delivery failed:', emailErr);
      }
    } else {
      console.warn(
        '[Contact Form] RESEND_API_KEY not set — email not sent. Set it in .env.local.',
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Vielen Dank für Ihre Nachricht! Wir melden uns innerhalb eines Werktages.',
      id,
    });
  } catch (err) {
    console.error('[Contact Form Error]', err);
    return NextResponse.json(
      { success: false, message: 'Internal server error. Please try again.' },
      { status: 500 },
    );
  }
}
