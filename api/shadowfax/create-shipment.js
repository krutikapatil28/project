// POST /api/shadowfax/create-shipment
//
// Body:
// {
//   orderId: string
// }
//
// The order is read from Supabase using the server-side service-role client.
// The browser must NOT be trusted to provide the final customer, amount,
// items, or payment information.
//
// Returns:
// {
//   awb,
//   tracking_url,
//   status
// }

import { supabaseAdmin } from "../_lib/supabaseAdmin.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  const apiKey = process.env.SHADOWFAX_API_KEY;
  // IMPORTANT: Shadowfax does not publish a generic public base URL/path —
  // per their own docs, both are shared per-merchant by their team via an
  // onboarding email (or your account manager). The fallback below is an
  // unconfirmed placeholder and is known to 404 — set SHADOWFAX_BASE_URL
  // (and adjust the endpoint path a few lines down) to the real one from
  // your onboarding materials before relying on this in production.
  const baseUrl =
    process.env.SHADOWFAX_BASE_URL || "https://api.shadowfax.in";

  if (!apiKey) {
    return res.status(500).json({
      error: "Shadowfax credentials are not configured on the server.",
    });
  }

  const { orderId } = req.body || {};

  if (!orderId) {
    return res.status(400).json({
      error: "Missing orderId.",
    });
  }

  try {
    // ---------------------------------------------------------
    // 1. Load the real order from Supabase.
    // ---------------------------------------------------------
    //
    // IMPORTANT:
    // We do NOT trust amount/customer/items sent by the browser.
    //
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("order_id", orderId)
      .single();

    if (orderError || !order) {
      console.error("Order lookup failed:", orderError);

      return res.status(404).json({
        error: "Order not found.",
      });
    }

    // ---------------------------------------------------------
    // 2. Prevent duplicate shipment creation.
    // ---------------------------------------------------------
    //
    // If this order already has an AWB, don't create another
    // Shadowfax shipment accidentally.
    //
    if (order.awb) {
      return res.status(200).json({
        awb: order.awb,
        tracking_url: order.tracking_url || null,
        status: order.status || "Shipment Created",
        already_created: true,
      });
    }

    // ---------------------------------------------------------
    // 3. Extract customer address from the stored order.
    // ---------------------------------------------------------

    const address = order.address || {};

    const customer = {
      name:
        address.name ||
        address.fullName ||
        address.customerName ||
        "",
      phone:
        address.phone ||
        address.mobile ||
        "",
      address:
        address.address ||
        address.addressLine1 ||
        address.line1 ||
        "",
      city: address.city || "",
      state: address.state || "",
      pincode:
        address.pincode ||
        address.pinCode ||
        address.zip ||
        "",
    };

    if (
      !customer.name ||
      !customer.phone ||
      !customer.pincode
    ) {
      return res.status(400).json({
        error:
          "The order does not contain the required customer address information.",
      });
    }

    // ---------------------------------------------------------
    // 4. Validate the stored order amount/items.
    // ---------------------------------------------------------

    if (
      order.total === null ||
      order.total === undefined ||
      Number.isNaN(Number(order.total))
    ) {
      return res.status(400).json({
        error: "The order has an invalid total amount.",
      });
    }

    const items = Array.isArray(order.items) ? order.items : [];

    if (!items.length) {
      return res.status(400).json({
        error: "The order contains no items.",
      });
    }

    // ---------------------------------------------------------
    // 5. Build Shadowfax payload.
    //
    // IMPORTANT:
    // The exact Shadowfax field names/endpoints must be confirmed
    // against your Shadowfax account/API documentation.
    // ---------------------------------------------------------

    const payload = {
      order_details: {
        order_id: order.order_id,
        // order.total already = subtotal − discount + shipping_charge (see
        // CheckoutPage.jsx), so the ₹75/₹85 delivery fee IS included here —
        // just not broken out as its own field, since Shadowfax's exact
        // schema for that isn't confirmed (see file header note). If your
        // Shadowfax account expects a separate shipping-charge field,
        // add it here once you have the real field name from their docs.
        order_amount: Number(order.total),
        payment_mode:
          order.payment_method === "Cash on Delivery"
            ? "COD"
            : "PREPAID",
      },

      customer_details: {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        state: customer.state,
        pincode: customer.pincode,
      },

      pickup_details: {
        name:
          process.env.SHADOWFAX_PICKUP_NAME ||
          "Veeha Collections",

        phone:
          process.env.SHADOWFAX_PICKUP_PHONE ||
          "",

        address:
          process.env.SHADOWFAX_PICKUP_ADDRESS ||
          "",

        city:
          process.env.SHADOWFAX_PICKUP_CITY ||
          "",

        state:
          process.env.SHADOWFAX_PICKUP_STATE ||
          "",

        pincode:
          process.env.SHADOWFAX_PICKUP_PINCODE ||
          "",
      },

      // Return-to-Seller details: where an undelivered/returned package
      // goes back to. Shadowfax's Unified API docs list this as a
      // required top-level parameter alongside pickup_details — defaulting
      // it to the same address as pickup_details here, since that's the
      // most common setup. Confirm with your Shadowfax account manager
      // whether this should differ for your account.
      rts_details: {
        name:
          process.env.SHADOWFAX_PICKUP_NAME ||
          "Veeha Collections",
        phone: process.env.SHADOWFAX_PICKUP_PHONE || "",
        address: process.env.SHADOWFAX_PICKUP_ADDRESS || "",
        city: process.env.SHADOWFAX_PICKUP_CITY || "",
        state: process.env.SHADOWFAX_PICKUP_STATE || "",
        pincode: process.env.SHADOWFAX_PICKUP_PINCODE || "",
      },

      product_details: items.map((item) => ({
        name: item.name || "Veeha Jewellery",
        quantity: Number(item.qty || item.quantity || 1),
        price: Number(item.price || 0),
      })),
    };

    // ---------------------------------------------------------
    // 6. Send shipment request to Shadowfax.
    // ---------------------------------------------------------

    const response = await fetch(
      `${baseUrl}/api/orders/create`,
      {
        method: "POST",

        headers: {
          Authorization: `Token ${apiKey}`,
          "Content-Type": "application/json",
        },

        body: JSON.stringify(payload),
      }
    );

    const responseText = await response.text();

    let data;

    try {
      data = responseText
        ? JSON.parse(responseText)
        : {};
    } catch {
      data = {
        raw_response: responseText,
      };
    }

    if (!response.ok) {
      console.error("Shadowfax API error:", {
        status: response.status,
        response: data,
      });

      return res.status(
        response.status >= 400 && response.status < 500
          ? response.status
          : 502
      ).json({
        error: "Shadowfax order creation failed.",
        details: data,
      });
    }

    // ---------------------------------------------------------
    // 7. Extract AWB/tracking information.
    // ---------------------------------------------------------

    const awb =
      data.awb ||
      data.awb_number ||
      data.awbNumber ||
      data.shipment_awb ||
      data.shipment_id ||
      null;

    const trackingUrl =
      data.tracking_url ||
      data.trackingUrl ||
      null;

    const shadowfaxStatus =
      data.status ||
      data.shipment_status ||
      "created";

    if (!awb) {
      console.error(
        "Shadowfax response did not contain an AWB:",
        data
      );

      return res.status(502).json({
        error:
          "Shadowfax accepted the request but did not return an AWB.",
        details: data,
      });
    }

    // ---------------------------------------------------------
    // 8. Save AWB + tracking URL directly from the SERVER.
    // ---------------------------------------------------------

    const { data: updatedOrder, error: updateError } =
      await supabaseAdmin
        .from("orders")
        .update({
          awb,
          tracking_url: trackingUrl,
          status: "Shipment Created",
        })
        .eq("order_id", order.order_id)
        .select()
        .single();

    if (updateError || !updatedOrder) {
      console.error(
        "Shadowfax shipment created but Supabase update failed:",
        updateError
      );

      // IMPORTANT:
      // The shipment may already exist at Shadowfax.
      // Therefore we do NOT retry Shadowfax automatically here.
      return res.status(500).json({
        error:
          "Shipment was created, but the order could not be updated in Supabase.",
        awb,
        tracking_url: trackingUrl,
      });
    }

    // ---------------------------------------------------------
    // 9. Return shipment information to the frontend.
    // ---------------------------------------------------------

    return res.status(200).json({
      awb,
      tracking_url: trackingUrl,
      status: "Shipment Created",
      shadowfax_status: shadowfaxStatus,
    });
  } catch (err) {
    console.error("Create Shadowfax shipment error:", err);

    return res.status(500).json({
      error: "Could not create Shadowfax shipment.",
      details: err?.message || "Unknown server error.",
    });
  }
}