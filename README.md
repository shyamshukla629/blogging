# Blogging

## Authentication API

Vercel serves the authentication endpoints at `/api/auth/register` and
`/api/auth/login`. Production requests use the same origin as the frontend;
`VITE_API_URL` is only used for local development.

Configure these Vercel project environment variables for Production:

- `MONGODB_URI`: MongoDB Atlas connection string. Use a database user with
  access only to the app database.
- `MONGODB_DB`: database name (defaults to `blogging`).
- `JWT_SECRET`: a randomly generated secret with at least 32 bytes.

Do not commit database credentials or JWT secrets. After adding or changing
these variables, redeploy the Vercel project.
