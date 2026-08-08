import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/razorpay-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { verifyHmac, markPaymentPaid, resolveRazorpayConfig } =
          await import("@/lib/payments.server");
        const { webhookSecret: secret } = resolveRazorpayConfig();
        if (!secret) return new Response("Webhook not configured", { status: 503 });

        const signature = request.headers.get("x-razorpay-signature") ?? "";
        const raw = await request.text();

        if (!signature || !(await verifyHmac(secret, raw, signature))) {
          return new Response("Invalid signature", { status: 401 });
        }

        let event: {
          event?: string;
          payload?: {
            payment?: {
              entity?: { id?: string; order_id?: string; notes?: Record<string, string> };
            };
            order?: { entity?: { id?: string; notes?: Record<string, string> } };
          };
        };
        try {
          event = JSON.parse(raw);
        } catch {
          return new Response("Bad payload", { status: 400 });
        }

        const name = event.event ?? "";
        if (name !== "payment.captured" && name !== "order.paid") {
          return new Response("ignored", { status: 200 });
        }

        const payment = event.payload?.payment?.entity;
        const order = event.payload?.order?.entity;
        const orderId = payment?.order_id ?? order?.id;
        const paymentId = payment?.id ?? "";
        const toolId = payment?.notes?.["tool_id"] ?? order?.notes?.["tool_id"];

        if (!orderId) return new Response("ignored", { status: 200 });

        try {
          await markPaymentPaid({
            razorpayOrderId: orderId,
            razorpayPaymentId: paymentId,
            toolId,
          });
        } catch (error) {
          console.error("[razorpay-webhook]", error);
          return new Response("Processing failed", { status: 500 });
        }

        return new Response("ok", { status: 200 });
      },
    },
  },
});
