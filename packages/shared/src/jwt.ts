import jwt from "jsonwebtoken";
import type { JwtPayload } from "./types.js";

function getSecret(): string {
  const secretKey = process.env.JWT_SECRET;
  if (!secretKey) throw new Error("JWT_SECRET is not set");
  return secretKey;
}

export function signAccessToken(payload: JwtPayload): string {
  const options: jwt.SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN ??
      "1d") as jwt.SignOptions["expiresIn"],
  };
  return jwt.sign(payload, getSecret(), options);
}

// Returns the payload, or null if missing/invalid/expired.
export function verifyAccessToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, getSecret());
    if (typeof decoded === "string") return null;
    const { sub, email, role } = decoded as Record<string, unknown>;
    if (
      typeof sub !== "string" ||
      typeof email !== "string" ||
      typeof role !== "string"
    ) {
      return null;
    }
    return { sub, email, role: role as JwtPayload["role"] };
  } catch {
    return null;
  }
}

// Pulls the token out of an "Authorization: Bearer <token>" header.
export function extractBearer(
  header: string | undefined | null,
): string | null {
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}
