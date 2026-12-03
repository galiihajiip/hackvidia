import type { Context, MiddlewareHandler } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { sign, verify } from 'hono/jwt';
import { HTTPException } from 'hono/http-exception';
import { env } from './env.js';

const COOKIE = 'aksa_session';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type AuthVars = { Variables: { userId: string } };

export async function startSession(c: Context, userId: string) {
  const token = await sign({ sub: userId, exp: Math.floor(Date.now() / 1000) + MAX_AGE }, env.JWT_SECRET);
  setCookie(c, COOKIE, token, { httpOnly: true, sameSite: 'Lax', secure: env.COOKIE_SECURE, path: '/', maxAge: MAX_AGE });
}

export function endSession(c: Context) {
  deleteCookie(c, COOKIE, { path: '/' });
}

export async function sessionUserId(c: Context): Promise<string | null> {
  const token = getCookie(c, COOKIE);
  if (!token) return null;
  try {
    const payload = await verify(token, env.JWT_SECRET, 'HS256');
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

export const requireAuth: MiddlewareHandler<AuthVars> = async (c, next) => {
  const uid = await sessionUserId(c);
  if (!uid) throw new HTTPException(401, { message: 'Not signed in' });
  c.set('userId', uid);
  await next();
};
