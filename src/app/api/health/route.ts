/**
 * GET /api/health
 *
 * NEW: Standard health-check endpoint for load balancers, uptime monitors,
 * and Docker/Render health probes. Returns 200 with JSON while the app is up.
 */
export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';

interface HealthResponse {
  status: 'ok';
  timestamp: string;
  version: string;
  environment: string;
}

export async function GET(): Promise<NextResponse<HealthResponse>> {
  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version ?? '7.1.0',
    environment: process.env.NODE_ENV ?? 'production',
  });
}
