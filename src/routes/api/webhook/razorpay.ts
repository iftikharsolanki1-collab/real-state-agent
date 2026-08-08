import { createFileRoute } from "@tanstack/react-router";
import crypto from "crypto";
import { resolveRazorpayConfig } from "@/lib/payments.server";

interface RazorpayWebhookPayload {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        email?: string;
      };
    };
  };
}

export const Route = createFileRoute("/api/webhook/razorpay")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { webhookSecret } = resolveRazorpayConfig();

        if (!webhookSecret) {
          return new Response("Webhook secret not configured on server", { status: 500 });
        }

        const razorpaySignature = request.headers.get("x-razorpay-signature");

        if (!razorpaySignature) {
          return new Response("Missing Razorpay signature header", { status: 400 });
        }

        const rawBody = await request.text();

        // Verify Razorpay signature using HMAC SHA256
        const expectedSignature = crypto
          .createHmac("sha256", webhookSecret)
          .update(rawBody)
          .digest("hex");

        const isValid = crypto.timingSafeEqual(
          Buffer.from(razorpaySignature),
          Buffer.from(expectedSignature),
        );

        if (!isValid) {
          console.error("Razorpay webhook signature mismatch.");
          return new Response("Invalid signature", { status: 400 });
        }

        let event: RazorpayWebhookPayload;
        try {
          event = JSON.parse(rawBody) as RazorpayWebhookPayload;
        } catch {
          return new Response("Invalid JSON payload", { status: 400 });
        }

        // Handle the 'payment.captured' event
        if (event.event === "payment.captured") {
          const paymentEntity = event.payload?.payment?.entity;
          console.log("Payment Captured successfully:", {
            id: paymentEntity?.id,
            order_id: paymentEntity?.order_id,
            amount: paymentEntity?.amount,
            email: paymentEntity?.email,
          });

          // Execute business logic (e.g. mark order paid, provision service, update DB)
        }

        return Response.json({ status: "ok" });
      },
    },
  },
});
