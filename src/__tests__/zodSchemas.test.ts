/**
 * Tests for Zod validation schemas.
 * Run with: npm test
 */
import { describe, it, expect } from 'vitest';
import { contactFormSchema, inquiryFormSchema } from '@/lib/zodSchemas';

// ─── contactFormSchema ────────────────────────────────────────────────────────

describe('contactFormSchema', () => {
  const valid = {
    name: 'Maria Müller',
    email: 'maria@example.com',
    subject: 'general' as const,
    message: 'Guten Tag, ich habe eine Frage zu Ihren Dienstleistungen.',
    privacyConsent: true as const,
  };

  it('accepts a valid payload', () => {
    expect(contactFormSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects names shorter than 2 chars', () => {
    const r = contactFormSchema.safeParse({ ...valid, name: 'A' });
    expect(r.success).toBe(false);
  });

  it('rejects invalid email', () => {
    const r = contactFormSchema.safeParse({ ...valid, email: 'not-an-email' });
    expect(r.success).toBe(false);
  });

  it('rejects messages shorter than 10 chars', () => {
    const r = contactFormSchema.safeParse({ ...valid, message: 'Hi' });
    expect(r.success).toBe(false);
  });

  it('rejects invalid subject enum', () => {
    const r = contactFormSchema.safeParse({ ...valid, subject: 'hacking' });
    expect(r.success).toBe(false);
  });

  it('rejects when privacyConsent is false', () => {
    const r = contactFormSchema.safeParse({ ...valid, privacyConsent: false });
    expect(r.success).toBe(false);
  });

  it('silently ignores honeypot when empty', () => {
    const r = contactFormSchema.safeParse({ ...valid, honeypot: '' });
    expect(r.success).toBe(true);
  });

  it('fails when honeypot is non-empty (the API catches this before schema, but schema also validates max 0)', () => {
    const r = contactFormSchema.safeParse({ ...valid, honeypot: 'bot-fill' });
    expect(r.success).toBe(false);
  });

  it('accepts optional company field', () => {
    const r = contactFormSchema.safeParse({ ...valid, company: 'ACME Corp' });
    expect(r.success).toBe(true);
  });

  it('rejects company longer than 200 chars', () => {
    const r = contactFormSchema.safeParse({ ...valid, company: 'A'.repeat(201) });
    expect(r.success).toBe(false);
  });
});

// ─── inquiryFormSchema ────────────────────────────────────────────────────────

describe('inquiryFormSchema', () => {
  const valid = {
    name: 'Karl Schmidt',
    company: 'Rohstoff GmbH',
    email: 'karl@rohstoff.de',
    role: 'buyer' as const,
    commodityCategory: 'metals' as const,
    description: 'We are looking for 50 MT of copper cathode Grade A, CIF Hamburg, Q3 delivery.',
    ndaConsent: true as const,
    complianceConsent: true as const,
  };

  it('accepts a valid payload', () => {
    expect(inquiryFormSchema.safeParse(valid).success).toBe(true);
  });

  it('rejects missing company', () => {
    const r = inquiryFormSchema.safeParse({ ...valid, company: '' });
    expect(r.success).toBe(false);
  });

  it('rejects description shorter than 20 chars', () => {
    const r = inquiryFormSchema.safeParse({ ...valid, description: 'Short' });
    expect(r.success).toBe(false);
  });

  it('rejects invalid role enum', () => {
    const r = inquiryFormSchema.safeParse({ ...valid, role: 'admin' });
    expect(r.success).toBe(false);
  });

  it('rejects when ndaConsent is false', () => {
    const r = inquiryFormSchema.safeParse({ ...valid, ndaConsent: false });
    expect(r.success).toBe(false);
  });

  it('accepts optional phone', () => {
    const r = inquiryFormSchema.safeParse({ ...valid, phone: '+43 1 234 5678' });
    expect(r.success).toBe(true);
  });

  it('rejects phone longer than 50 chars', () => {
    const r = inquiryFormSchema.safeParse({ ...valid, phone: '0'.repeat(51) });
    expect(r.success).toBe(false);
  });
});
