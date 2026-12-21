import {
  createHmac,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const PASSWORD_KEY_LENGTH = 64;
const PASSWORD_SALT_LENGTH = 16;
const PASSWORD_SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 };
const TOKEN_LIFETIME_SECONDS = 60 * 60 * 24 * 7;

export function getAuthConfigurationError() {
  if (!process.env.MONGODB_URI) {
    return "MONGODB_URI is not configured";
  }
  if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
    return "JWT_SECRET must contain at least 32 bytes";
  }
  return null;
}

export async function hashPassword(password) {
  const salt = randomBytes(PASSWORD_SALT_LENGTH);
  const key = await scrypt(password, salt, PASSWORD_KEY_LENGTH, PASSWORD_SCRYPT_OPTIONS);
  return `scrypt$${salt.toString("base64url")}$${Buffer.from(key).toString("base64url")}`;
}

export async function verifyPassword(password, encodedHash) {
  const [algorithm, saltValue, keyValue] = String(encodedHash).split("$");
  if (algorithm !== "scrypt" || !saltValue || !keyValue) {
    return false;
  }

  const salt = Buffer.from(saltValue, "base64url");
  const expectedKey = Buffer.from(keyValue, "base64url");
  if (salt.length !== PASSWORD_SALT_LENGTH || expectedKey.length !== PASSWORD_KEY_LENGTH) {
    return false;
  }

  const actualKey = await scrypt(
    password,
    salt,
    PASSWORD_KEY_LENGTH,
    PASSWORD_SCRYPT_OPTIONS,
  );
  return timingSafeEqual(Buffer.from(actualKey), expectedKey);
}

export function createAuthToken(userId) {
  const configurationError = getAuthConfigurationError();
  if (configurationError) {
    throw new Error(configurationError);
  }

  const issuedAt = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
    "base64url",
  );
  const payload = Buffer.from(
    JSON.stringify({
      sub: String(userId),
      iat: issuedAt,
      exp: issuedAt + TOKEN_LIFETIME_SECONDS,
    }),
  ).toString("base64url");
  const data = `${header}.${payload}`;
  const signature = createHmac("sha256", process.env.JWT_SECRET)
    .update(data)
    .digest("base64url");

  return `${data}.${signature}`;
}

export function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export function isValidEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
