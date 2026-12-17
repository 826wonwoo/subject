import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextRequest } from 'next/server';

export const ADMIN_SESSION_COOKIE = 'mbti_admin_session';
export const ADMIN_SESSION_MAX_AGE_SECONDS = 8 * 60 * 60;

function adminSecret() {
  return process.env.ADMIN_PASSWORD ?? '';
}

function signature(expiresAt: string, secret: string) {
  return createHmac('sha256', secret).update(`mbti-admin:${expiresAt}`).digest('base64url');
}

export function verifyAdminPassword(candidate: string) {
  const configured = adminSecret();
  if (!configured) return false;

  const candidateBuffer = Buffer.from(candidate);
  const configuredBuffer = Buffer.from(configured);
  return candidateBuffer.length === configuredBuffer.length && timingSafeEqual(candidateBuffer, configuredBuffer);
}

export function createAdminSessionToken() {
  const secret = adminSecret();
  if (!secret) throw new Error('ADMIN_PASSWORD is not configured');

  const expiresAt = String(Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000);
  return `${expiresAt}.${signature(expiresAt, secret)}`;
}

export function isValidAdminSessionToken(token?: string | null) {
  const secret = adminSecret();
  if (!secret || !token) return false;

  const [expiresAt, suppliedSignature, extra] = token.split('.');
  if (!expiresAt || !suppliedSignature || extra !== undefined) return false;

  const expiry = Number(expiresAt);
  const now = Date.now();
  if (
    !Number.isSafeInteger(expiry) ||
    expiry <= now ||
    expiry > now + ADMIN_SESSION_MAX_AGE_SECONDS * 1000 + 60_000
  ) {
    return false;
  }

  const expected = Buffer.from(signature(expiresAt, secret), 'base64url');
  const supplied = Buffer.from(suppliedSignature, 'base64url');
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export function isAdminRequest(request: NextRequest) {
  return isValidAdminSessionToken(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
}
