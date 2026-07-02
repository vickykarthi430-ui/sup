import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const SECRET = process.env.SESSION_SECRET || 'dev_secret_change_me';
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

/**
 * Creates a compact, signed, base64url token of the shape:
 *   base64url(payloadJson).base64url(hmacSignature)
 * This avoids adding a JWT dependency while still giving the backend a way
 * to verify that a request actually came from a successful /login call and
 * has not expired or been tampered with.
 */
export function signToken(payload) {
  const body = { ...payload, exp: Date.now() + TOKEN_TTL_MS };
  const payloadB64 = Buffer.from(JSON.stringify(body)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${signature}`;
}

export function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [payloadB64, signature] = token.split('.');
  const expectedSignature = crypto
    .createHmac('sha256', SECRET)
    .update(payloadB64)
    .digest('base64url');

  const sigBuffer = Buffer.from(signature || '');
  const expectedBuffer = Buffer.from(expectedSignature);
  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) {
      return null; // expired
    }
    return payload;
  } catch {
    return null;
  }
}
