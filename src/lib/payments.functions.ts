import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { FAST_TRACK_AMOUNT_PAISE, resolveRazorpayConfig } from "@/lib/payments.server";

export const getFastTrackConfig = createServerFn({ method: "GET" }).handler(async () => {
  const { keyId, mode, configured } = resolveRazorpayConfig();
  return { keyId, mode, configured };
});

export const createFastTrackOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { toolId: string }) => {
    if (!data?.toolId || typeof data.toolId !== "string") throw new Error("toolId is required");
    return { toolId: data.toolId };
  })
  .handler(async ({ data, context }) => {
    const { keyId, keySecret } = resolveRazorpayConfig();
    if (!keyId || !keySecret) throw new Error("Payments are not configured yet.");

    const { data: tool, error } = await context.supabase
      .from("tools")
      .select("id, name, submitted_by")
      .eq("id", data.toolId)
      .maybeSingle();
    if (error) throw error;
    if (!tool || tool.submitted_by !== context.userId) throw new Error("Tool not found.");

    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      },
      body: JSON.stringify({
        amount: FAST_TRACK_AMOUNT_PAISE,
        currency: "INR",
        receipt: `ft_${tool.id.slice(0, 30)}`,
        notes: { tool_id: tool.id, tool_name: tool.name, user_id: context.userId },
      }),
    });
    if (!res.ok) throw new Error(`Could not start payment (${res.status}).`);
    const order = (await res.json()) as { id: string; amount: number; currency: string };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("payments").insert({
      tool_id: tool.id,
      user_id: context.userId,
      razorpay_order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      status: "created",
    });

    return { orderId: order.id, amount: order.amount, currency: order.currency, keyId };
  });

export const confirmFastTrackPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (data: {
      toolId: string;
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    }) => {
      for (const key of [
        "toolId",
        "razorpayOrderId",
        "razorpayPaymentId",
        "razorpaySignature",
      ] as const) {
        if (!data?.[key] || typeof data[key] !== "string") throw new Error(`${key} is required`);
      }
      return data;
    },
  )
  .handler(async ({ data, context }) => {
    const { keySecret } = resolveRazorpayConfig();
    if (!keySecret) throw new Error("Payments are not configured yet.");

    const { verifyHmac, markPaymentPaid } = await import("@/lib/payments.server");
    const ok = await verifyHmac(
      keySecret,
      `${data.razorpayOrderId}|${data.razorpayPaymentId}`,
      data.razorpaySignature,
    );
    if (!ok) throw new Error("Payment signature verification failed.");

    await markPaymentPaid({
      razorpayOrderId: data.razorpayOrderId,
      razorpayPaymentId: data.razorpayPaymentId,
      toolId: data.toolId,
      userId: context.userId,
    });
    return { ok: true };
  });

/** Poll payment status — used when the checkout popup is interrupted. */
export const getPaymentStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { toolId: string }) => {
    if (!data?.toolId) throw new Error("toolId is required");
    return { toolId: data.toolId };
  })
  .handler(async ({ data, context }) => {
    const { data: rows } = await context.supabase
      .from("payments")
      .select("status, razorpay_payment_id, created_at")
      .eq("tool_id", data.toolId)
      .order("created_at", { ascending: false })
      .limit(1);
    const latest = rows?.[0];
    return { status: latest?.status ?? "none", paid: latest?.status === "paid" };
  });
