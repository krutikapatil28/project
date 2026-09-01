// Shiprocket's API uses email+password login (not a static API key) to
// get a bearer token valid for ~10 days. This caches that token at module
// scope, which Vercel reuses across requests on a "warm" serverless
// instance — saving a login call on every request without needing any
// external cache. On a cold start it just logs in again, which is cheap.
let cachedToken = null;
let cachedAt = 0;
const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 9; // refresh a day before the ~10 day expiry

export async function getShiprocketToken() {
  if (cachedToken && Date.now() - cachedAt < TOKEN_TTL_MS) {
    return cachedToken;
  }

  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;

  if (!email || !password) {
    throw new Error("Shiprocket credentials are not configured on the server.");
  }

  const response = await fetch("https://apiv2.shiprocket.in/v1/external/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok || !data?.token) {
    console.error("Shiprocket login failed:", data);
    throw new Error(data?.message || "Could not authenticate with Shiprocket.");
  }

  cachedToken = data.token;
  cachedAt = Date.now();
  return cachedToken;
}
