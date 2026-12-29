import crypto from "node:crypto";

/* Vercel Serverless Function: POST /api/paddle-webhook
 * Verifies Paddle Billing v2 HMAC-SHA256 signature (`Paddle-Signature` header)
 * using process.env.PADDLE_WEBHOOK_SECRET and handles `transaction.completed`. */

export const config = {
  api: { bodyParser: false },
};

async function readRawBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  return Buffer.concat(chunks).toString("utf8");
}

function verifyPaddleSignature(rawBody, sigHeader, secret) {
  if (!sigHeader || !secret) return false;
  const parts = Object.fromEntries(
    sigHeader.split(";").map((kv) => {
      const [k, v] = kv.split("=");
      return [k?.trim(), v?.trim()];
    })
  );
  if (!parts.ts || !parts.h1) return false;
  // Reject replays older than 5 minutes
  const ageSec = Math.abs(Date.now() / 1000 - Number(parts.ts));
  if (!Number.isFinite(ageSec) || ageSec > 300) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${parts.ts}:${rawBody}`)
    .digest("hex");

  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(parts.h1, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const rawBody = await readRawBody(req);
  const sig = req.headers["paddle-signature"];
  const secret = process.env.PADDLE_WEBHOOK_SECRET || "";

  if (!verifyPaddleSignature(rawBody, sig, secret)) {
    return res.status(401).json({ error: "Invalid Paddle signature" });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return res.status(400).json({ error: "Invalid JSON" });
  }

  if (event.event_type === "transaction.completed") {
    const tx = event.data || {};
    const product = tx.custom_data?.product || "pack";
    const customerId = tx.customer_id || "";
    const email = tx.customer?.email || tx.details?.customer?.email || "";
    console.log("[Paddle] transaction.completed", {
      transactionId: tx.id,
      product,
      customerId,
      email,
      total: tx.details?.totals?.total,
      currency: tx.currency_code,
    });
    // Optional: forward fulfillment trigger to Resend / Supabase / R2 signed download URL
    // when RESEND_API_KEY + DOWNLOAD_BASE_URL are set in Vercel env vars.
  }

  return res.status(200).json({ received: true, event: event.event_type });
}
