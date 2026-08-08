import React, { useState } from "react";
import { CreditCard, Loader2 } from "lucide-react";

declare global {
  interface Window {
    Razorpay: unknown;
  }
}

interface RazorpayPayButtonProps {
  amount?: number; // Amount in INR (e.g. 500)
  currency?: string;
  buttonText?: string;
  onSuccess?: (paymentId: string, orderId: string, signature: string) => void;
  onError?: (error: unknown) => void;
}

export const RazorpayPayButton: React.FC<RazorpayPayButtonProps> = ({
  amount = 500,
  currency = "INR",
  buttonText = "Pay Now",
  onSuccess,
  onError,
}) => {
  const [loading, setLoading] = useState(false);

  // Helper to dynamically load the Razorpay checkout script
  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setLoading(true);
    try {
      // 1. Load Razorpay Checkout SDK script dynamically
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        alert("Failed to load Razorpay SDK. Please check your network connection.");
        setLoading(false);
        return;
      }

      // 2. Call backend /api/create-order route to create order
      const amountInPaise = amount * 100;
      const response = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: amountInPaise, currency }),
      });

      const data = await response.json();

      if (!response.ok || !data.order) {
        throw new Error(data.error || "Failed to create order");
      }

      const { order, key_id } = data;

      // 3. Open Razorpay Checkout modal
      const options = {
        key: key_id || (import.meta.env.VITE_RAZORPAY_KEY_ID as string),
        amount: order.amount,
        currency: order.currency,
        name: "Acme Corp",
        description: "Payment Transaction",
        order_id: order.id,
        handler: function (resPayload: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          if (onSuccess) {
            onSuccess(
              resPayload.razorpay_payment_id,
              resPayload.razorpay_order_id,
              resPayload.razorpay_signature,
            );
          } else {
            alert(`Payment Successful!\nPayment ID: ${resPayload.razorpay_payment_id}`);
          }
        },
        prefill: {
          name: "Customer Name",
          email: "customer@example.com",
          contact: "9999999999",
        },
        theme: {
          color: "#2563EB", // Tailwind blue-600
        },
      };

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const RazorpayConstructor = window.Razorpay as any;
      const paymentObject = new RazorpayConstructor(options);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      paymentObject.on("payment.failed", function (response: any) {
        alert(`Payment failed: ${response?.error?.description || "Unknown error"}`);
        if (onError) onError(response?.error);
      });

      paymentObject.open();
    } catch (err: unknown) {
      console.error("Payment Error:", err);
      const errorMessage =
        err instanceof Error ? err.message : "An unexpected error occurred during payment setup.";
      alert(errorMessage);
      if (onError) onError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={loading}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow-md transition-all hover:bg-blue-700 active:scale-95 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? (
        <>
          <Loader2 className="h-5 w-5 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <CreditCard className="h-5 w-5" />
          {buttonText} (₹{amount})
        </>
      )}
    </button>
  );
};
