export const FAST_TRACK_AMOUNT_PAISE = 400000;

export async function verifyHmac(secret: string, payload: string, signature: string) {
  const { createHmac, timingSafeEqual } = await import("node:crypto");
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const got = Buffer.from(signature);
  const exp = Buffer.from(expected);
  if (got.length !== exp.length) return false;
  return timingSafeEqual(got, exp);
}

export async function markPaymentPaid(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  toolId?: string | undefined;
  userId?: string | undefined;
}) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

  const { data: payment } = await supabaseAdmin
    .from("payments")
    .select("id, tool_id, status")
    .eq("razorpay_order_id", input.razorpayOrderId)
    .maybeSingle();

  const toolId = payment?.tool_id ?? input.toolId;
  if (!toolId) return { ok: false, reason: "unknown-order" as const };

  if (payment && payment.status !== "paid") {
    await supabaseAdmin
      .from("payments")
      .update({
        status: "paid",
        razorpay_payment_id: input.razorpayPaymentId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", payment.id);
  }

  const query = supabaseAdmin
    .from("tools")
    .update({ is_verified: true, status: "approved" })
    .eq("id", toolId);
  const { error } =
    input.userId && !payment ? await query.eq("submitted_by", input.userId) : await query;
  if (error) throw error;

  return { ok: true as const, toolId };
}

export type RazorpayMode = "test" | "live";

function env(name: string) {
  return process.env[name]?.trim() || "";
}

/** Resolve mode + credentials from env. Live keys are used only when RAZORPAY_MODE=live. */
export function resolveRazorpayConfig() {
  const mode: RazorpayMode = env("RAZORPAY_MODE").toLowerCase() === "live" ? "live" : "test";
  const prefix = mode === "live" ? "RAZORPAY_LIVE_" : "RAZORPAY_TEST_";

  const keyId =
    env(`${prefix}KEY_ID`) ||
    env("RAZORPAY_KEY_ID") ||
    env("RAZORPAY_TEST_KEY_ID") ||
    env("RAZORPAY_LIVE_KEY_ID");
  const keySecret =
    env(`${prefix}KEY_SECRET`) ||
    env("RAZORPAY_KEY_SECRET") ||
    env("RAZORPAY_TEST_KEY_SECRET") ||
    env("RAZORPAY_LIVE_KEY_SECRET");
  const webhookSecret =
    env(`${prefix}WEBHOOK_SECRET`) ||
    env("RAZORPAY_WEBHOOK_SECRET") ||
    env("RAZORPAY_TEST_WEBHOOK_SECRET") ||
    env("RAZORPAY_LIVE_WEBHOOK_SECRET");

  return { mode, keyId, keySecret, webhookSecret, configured: Boolean(keyId && keySecret) };
}
