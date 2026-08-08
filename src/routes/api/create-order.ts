import { createFileRoute } from "@tanstack/react-router";
import Razorpay from "razorpay";
import { resolveRazorpayConfig } from "@/lib/payments.server";

export const Route = createFileRoute("/api/create-order")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
          const amount = (body.amount as number) || 50000; // default 500.00 INR in paise if not specified
          const currency = (body.currency as string) || "INR";
          const receipt = (body.receipt as string) || `receipt_${Date.now()}`;

          const { keyId, keySecret, configured } = resolveRazorpayConfig();

          if (!configured || !keyId || !keySecret) {
            return Response.json(
              {
                error:
                  "Razorpay API keys are missing. Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Settings -> Environment Variables.",
              },
              { status: 500 },
            );
          }

          const instance = new Razorpay({
            key_id: keyId,
            key_secret: keySecret,
          });

          const options = {
            amount: Number(amount),
            currency,
            receipt,
            notes: (body.notes as Record<string, string>) || {},
          };

          const order = await instance.orders.create(options);

          return Response.json({
            success: true,
            order,
            key_id: keyId,
          });
        } catch (error: unknown) {
          console.error("Razorpay order creation error:", error);
          const message = error instanceof Error ? error.message : "Failed to create order";
          return Response.json({ error: message }, { status: 500 });
        }
      },
    },
  },
});
