import {
  createAuthToken,
  getAuthConfigurationError,
  hashPassword,
  isValidEmail,
  normalizeEmail,
} from "../../lib/auth.js";
import { getUsersCollection } from "../../lib/mongodb.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ message: "Method not allowed" });
  }

  const configurationError = getAuthConfigurationError();
  if (configurationError) {
    console.error("Authentication configuration error:", configurationError);
    return res.status(503).json({ message: "Authentication service is not configured" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || name.length > 80) {
    return res.status(400).json({ message: "Name must be between 1 and 80 characters" });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ message: "Password must be between 6 and 128 characters" });
  }

  try {
    const users = await getUsersCollection();
    const passwordHash = await hashPassword(password);
    const result = await users.insertOne({
      name,
      email,
      passwordHash,
      createdAt: new Date(),
    });
    const token = createAuthToken(result.insertedId);

    return res.status(201).json({
      token,
      user: { _id: result.insertedId.toString(), name, email },
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }

    console.error("Registration API failed:", error?.name || "UnknownError");
    return res.status(503).json({ message: "Registration service is unavailable" });
  }
}
