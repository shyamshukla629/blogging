import test from "node:test";
import assert from "node:assert/strict";
import loginHandler from "../api/auth/login.js";
import registerHandler from "../api/auth/register.js";
import {
  createAuthToken,
  hashPassword,
  verifyPassword,
} from "../lib/auth.js";
import { getPostsFromResponse } from "../src/utils/postResponse.js";
import { readStoredUser } from "../src/utils/userStorage.js";

function createResponse() {
  return {
    headers: {},
    statusCode: 200,
    body: undefined,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("password hashes verify only the matching password", async () => {
  const hash = await hashPassword("correct horse battery staple");

  assert.notEqual(hash, "correct horse battery staple");
  assert.equal(await verifyPassword("correct horse battery staple", hash), true);
  assert.equal(await verifyPassword("incorrect password", hash), false);
});

test("password verification rejects malformed hashes", async () => {
  assert.equal(await verifyPassword("password", "not-a-password-hash"), false);
});

test("auth token includes the user ID and an expiration", () => {
  const previousUri = process.env.MONGODB_URI;
  const previousSecret = process.env.JWT_SECRET;
  process.env.MONGODB_URI = "mongodb://localhost/blogging";
  process.env.JWT_SECRET = "test-secret-with-at-least-32-bytes";

  try {
    const [header, payload, signature] = createAuthToken("user-id").split(".");
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));

    assert.equal(JSON.parse(Buffer.from(header, "base64url").toString("utf8")).alg, "HS256");
    assert.equal(claims.sub, "user-id");
    assert.ok(claims.exp > claims.iat);
    assert.ok(signature.length > 0);
  } finally {
    if (previousUri === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = previousUri;
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});

test("auth handlers reject non-POST requests", async () => {
  for (const handler of [loginHandler, registerHandler]) {
    const response = createResponse();
    await handler({ method: "GET" }, response);
    assert.equal(response.statusCode, 405);
    assert.equal(response.headers.Allow, "POST");
  }
});

test("auth handlers report missing production configuration", async () => {
  const previousUri = process.env.MONGODB_URI;
  const previousSecret = process.env.JWT_SECRET;
  delete process.env.MONGODB_URI;
  delete process.env.JWT_SECRET;

  try {
    for (const handler of [loginHandler, registerHandler]) {
      const response = createResponse();
      await handler({ method: "POST", body: {} }, response);
      assert.equal(response.statusCode, 503);
      assert.equal(response.body.message, "Authentication service is not configured");
    }
  } finally {
    if (previousUri === undefined) delete process.env.MONGODB_URI;
    else process.env.MONGODB_URI = previousUri;
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});

test("malformed stored user data is cleared rather than crashing the app", () => {
  const values = new Map([
    ["user", "{invalid json"],
    ["token", "stale-token"],
  ]);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    removeItem: (key) => values.delete(key),
  };

  assert.equal(readStoredUser(storage), null);
  assert.equal(values.has("user"), false);
  assert.equal(values.has("token"), false);
});

test("invalid user shapes are cleared from storage", () => {
  const values = new Map([
    ["user", JSON.stringify({ name: 7 })],
    ["token", "stale-token"],
  ]);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    removeItem: (key) => values.delete(key),
  };

  assert.equal(readStoredUser(storage), null);
  assert.equal(values.has("user"), false);
  assert.equal(values.has("token"), false);
});

test("posts response validation rejects SPA HTML instead of passing it to rendering", () => {
  assert.throws(
    () => getPostsFromResponse("<!doctype html><html></html>"),
    { name: "TypeError" },
  );
  assert.deepEqual(getPostsFromResponse([]), []);
});
