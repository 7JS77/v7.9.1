// Required: header-based IP rate limiting needs per-request dynamic rendering.
export const dynamic = 'force-dynamic';

/**
 * POST /api/inquiry
 *
 * CHANGED FROM v7.0:
 * - Added IP-based rate limiting (3 requests per hour per IP — stricter than contact)
 * - Added Content-Type header validation
 * - Implemented Resend email delivery with full submission details
 * - Returns 429 with Retry-After header when rate limited
 */
import { NextRequest, NextResponse } from 'next/server';
import { inquiryFormSchema } from '@/lib/zodSchemas';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { env } from '@/lib/env';
import type { FormResponse } from '@/types';

export async function POST(req: NextRequest): Promise<NextResponse<FormResponse>> {
  // ── Rate limiting (stricter: 3 per hour for VTD inquiries) ───────────────────
  const ip = getClientIp(req);
  const rl = checkRateLimit(`inquiry:${ip}`, { limit: 3, windowSeconds: 3600 });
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

    // Honeypot
    if (body.honeypot) {
      return NextResponse.json({ success: true, message: 'Submitted.' });
    }

    const result = inquiryFormSchema.safeParse(body);
    if (!result.success) {
      const errors = result.error.issues.map((i) => i.message).join(', ');
      return NextResponse.json(
        { success: false, message: `Validation error: ${errors}` },
        { status: 400 },
      );
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const timestamp = new Date().toISOString();

    // GDPR-aware log — only metadata, no full PII
    console.log(
      '[VTD Inquiry]',
      JSON.stringify({
        id,
        timestamp,
        type: 'vtd_inquiry',
        role: data.role,
        commodityCategory: data.commodityCategory,
        emailDomain: data.email.split('@')[1] ?? 'unknown',
        complianceConfirmed: data.complianceConsent,
        ndaConfirmed: data.ndaConsent,
      }),
    );

    // ── Email delivery via Resend ─────────────────────────────────────────────
    if (env.RESEND_API_KEY) {
      try {
        const { Resend } = await import('resend');
        const resend = new Resend(env.RESEND_API_KEY);
        await resend.emails.send({
          from: 'noreply@aurexon.at',
          to: env.INQUIRY_EMAIL,
          reply_to: data.email,
          subject: `[Aurexon VTD] ${data.commodityCategory.toUpperCase()} Inquiry — ${data.company}`,
          text: [
            `VTD Inquiry received (ID: ${id})`,
            `Submitted: ${timestamp}`,
            '',
            `Name:      ${data.name}`,
            `Company:   ${data.company}`,
            `Email:     ${data.email}`,
            `Phone:     ${data.phone ?? '—'}`,
            `Role:      ${data.role}`,
            `Category:  ${data.commodityCategory}`,
            `Quantity:  ${data.quantity ?? '—'}`,
            `Incoterm:  ${data.incoterm ?? '—'}`,
            '',
            'Description:',
            data.description,
            '',
            `NDA Consent:        ${data.ndaConsent}`,
            `Compliance Consent: ${data.complianceConsent}`,
          ].join('\n'),
        });

        // Auto-acknowledge to submitter
        await resend.emails.send({
          from: 'noreply@aurexon.at',
          to: data.email,
          subject: 'Aurexon GmbH — VTD Inquiry Received',
          text: [
            `Dear ${data.name},`,
            '',
            `Thank you for your VTD inquiry (Reference: ${id}).`,
            '',
            'We have received your submission. Our team will review the details and send',
            'the NDA to your email address within 24 business hours.',
            '',
            'If you have any questions, please contact us at office@aurexon.at.',
            '',
            'Aurexon GmbH',
            'Wien, Austria',
          ].join('\n'),
        });
      } catch (emailErr) {
        console.error('[VTD Inquiry] Resend delivery failed:', emailErr);
      }
    } else {
      console.warn('[VTD Inquiry] RESEND_API_KEY not set — email not sent.');
    }

    return NextResponse.json({
      success: true,
      message:
        'Ihre vertrauliche Anfrage wurde erfolgreich übermittelt. Das NDA wird innerhalb von 24 Geschäftsstunden an Ihre E-Mail-Adresse gesendet.',
      id,
    });
  } catch (err) {
    console.error('[VTD Inquiry Error]', err);
    return NextResponse.json(
      { success: false, message: 'Internal server error. Please try again.' },
      { status: 500 },
    );
  }
}
