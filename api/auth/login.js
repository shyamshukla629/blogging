import {
  createAuthToken,
  getAuthConfigurationError,
  isValidEmail,
  normalizeEmail,
  verifyPassword,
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
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  if (!isValidEmail(email) || password.length === 0 || password.length > 128) {
    return res.status(400).json({ message: "Enter a valid email address and password" });
  }

  try {
    const users = await getUsersCollection();
    const account = await users.findOne({ email });
    if (!account || !(await verifyPassword(password, account.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = createAuthToken(account._id);
    return res.status(200).json({
      token,
      user: {
        _id: account._id.toString(),
        name: account.name,
        email: account.email,
      },
    });
  } catch (error) {
    console.error("Login API failed:", error?.name || "UnknownError");
    return res.status(503).json({ message: "Login service is unavailable" });
  }
}
