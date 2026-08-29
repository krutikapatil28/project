// Safely parses a fetch Response as JSON, turning the cryptic
// "Unexpected end of JSON input" (which happens when the body is empty —
// almost always because the request never actually reached a serverless
// function, e.g. you're running `npm run dev` instead of `vercel dev`,
// or the function crashed before sending a response) into a clear,
// actionable error instead.
export async function parseJsonResponse(res) {
  const text = await res.text();

  if (!text) {
    throw new Error(
      `${res.url} returned an empty response (status ${res.status}). ` +
        `This usually means the /api route isn't running — make sure you're using ` +
        `"vercel dev" locally, not "npm run dev", and that it's deployed on Vercel.`
    );
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      `${res.url} did not return valid JSON (status ${res.status}). ` +
        `Got: "${text.slice(0, 120)}${text.length > 120 ? "…" : ""}" — ` +
        `this often means the request hit your Vite dev server instead of the ` +
        `serverless function. Use "vercel dev" instead of "npm run dev" locally.`
    );
  }
}
