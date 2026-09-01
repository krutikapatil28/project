// Loads the Razorpay Checkout script if it isn't already on the page
// (it's also preloaded via a <script> tag in index.html, so this is a fallback).
import { parseJsonResponse } from "./http.js";

export function loadRazorpayScript() {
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
}

// Public key only — safe to expose in the browser. The matching secret key
// lives only in the /api serverless functions (via process.env), never here.
export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID;

async function createOrder(amountInRupees, receipt) {
  const res = await fetch("/api/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amountInRupees, currency: "INR", receipt }),
  });

  const data = await parseJsonResponse(res);
  if (!res.ok) {
    throw new Error(data?.error || "Could not create order.");
  }
  return data; // { order_id, amount, currency }
}

async function verifyPayment(payload) {
  const res = await fetch("/api/verify-payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await parseJsonResponse(res);
  if (!res.ok || !data.verified) {
    throw new Error(data?.error || "Payment verification failed.");
  }
  return data;
}

// amount is in rupees (e.g. 800 for ₹800) — converted to paise server-side.
export async function openRazorpayCheckout({ amount, receipt, name, email, contact, onSuccess, onFailure }) {
  if (!RAZORPAY_KEY_ID) {
    onFailure?.("Payments are not configured yet — missing VITE_RAZORPAY_KEY_ID.");
    return;
  }

  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    onFailure?.("Unable to load Razorpay. Please check your internet connection and try again.");
    return;
  }

  let order;
  try {
    order = await createOrder(amount, receipt);
  } catch (err) {
    onFailure?.(err.message || "Could not start payment. Please try again.");
    return;
  }

  const options = {
    key: RAZORPAY_KEY_ID,
    order_id: order.order_id,
    amount: order.amount,
    currency: order.currency,
    name: "Veeha Collections",
    description: "Order Payment",
    image: "/logo.png",
    // method: leaving this unset shows Razorpay's full method picker
    // (cards, UPI, netbanking, wallets) so customers can choose either
    // UPI or card at checkout — exactly what was asked for.
    prefill: { name, email, contact },
    theme: { color: "#6f2532" },
    handler: async function (response) {
      try {
        await verifyPayment({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
        onSuccess?.(response);
      } catch (err) {
        onFailure?.(err.message || "We couldn't verify this payment. Please contact support before retrying.");
      }
    },
    modal: {
      ondismiss: function () {
        onFailure?.("Payment was cancelled.");
      },
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on("payment.failed", function (response) {
    onFailure?.(response.error?.description || "Payment failed. Please try again.");
  });
  rzp.open();
}
