import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { AdminRole } from "@prisma/client";
import { hasPermission, type AdminPermission } from "./rbac";

export const ADMIN_SESSION_COOKIE = "bapv_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 8; // 8 hours

export interface AdminSessionPayload {
  userId: string;
  email: string;
  fullName: string;
  role: AdminRole;
  mfaVerified: boolean;
}

function getSessionSecret(): Uint8Array {
  const secret = process.env.AUTH_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "AUTH_SESSION_SECRET environment variable must be configured (minimum 16 characters).",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(
  plain: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signAdminSession(
  payload: AdminSessionPayload,
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getSessionSecret());
}

export async function verifyAdminSessionToken(
  token: string,
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSessionSecret());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.fullName !== "string" ||
      typeof payload.role !== "string"
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      email: payload.email,
      fullName: payload.fullName,
      role: payload.role as AdminRole,
      mfaVerified: Boolean(payload.mfaVerified),
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyAdminSessionToken(token);
}

export async function requireAdminSession(
  requiredPermission?: AdminPermission,
): Promise<AdminSessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new AuthError("Authentication required", 401);
  }
  if (requiredPermission && !hasPermission(session.role, requiredPermission)) {
    throw new AuthError(
      `Access denied: role ${session.role} lacks ${requiredPermission}`,
      403,
    );
  }
  return session;
}

export class AuthError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}
