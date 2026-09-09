// POST /api/shiprocket/create-shipment
// Body: { orderId: string }
//
// The order is read from Supabase using the server-side service-role
// client — the browser is never trusted for the final amount/address.
//
// Shiprocket's flow is two calls chained together:
//   1. Create an "Adhoc Order" (POST /v1/external/orders/create/adhoc)
//   2. Auto-assign the best courier + generate an AWB for it
//      (POST /v1/external/courier/assign/awb)
//
// Returns: { awb, tracking_url, status, courier_name }
//
// NOTE: exact field names/behavior should be verified against your
// Shiprocket account's live Postman collection — this follows their
// generally documented Adhoc Order + AWB Assignment shape, but Shiprocket
// has changed field names across API versions before.
import { supabaseAdmin } from "../_lib/supabaseAdmin.js";
import { getShiprocketToken } from "../_lib/shiprocketAuth.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { orderId } = req.body || {};
  if (!orderId) {
    return res.status(400).json({ error: "Missing orderId." });
  }

  const pickupLocation = process.env.SHIPROCKET_PICKUP_LOCATION;
  if (!pickupLocation) {
    return res.status(500).json({
      error:
        "SHIPROCKET_PICKUP_LOCATION is not configured on the server (the pickup address nickname you set up in your Shiprocket dashboard).",
    });
  }

  try {
    // 1. Load the real order from Supabase — never trust browser input.
    const { data: order, error: orderError } = await supabaseAdmin
      .from("orders")
      .select("*")
      .eq("order_id", orderId)
      .single();

    if (orderError || !order) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (order.awb) {
      return res.status(200).json({
        awb: order.awb,
        tracking_url: order.tracking_url || null,
        status: order.status || "Shipment Created",
        already_created: true,
      });
    }

    const address = order.address || {};
    const items = Array.isArray(order.items) ? order.items : [];

    if (!items.length) {
      return res.status(400).json({ error: "The order contains no items." });
    }
    if (!address.fullName || !address.phone || !address.pincode) {
      return res.status(400).json({
        error: "The order does not contain the required customer address information.",
      });
    }

    const token = await getShiprocketToken();

    // 2. Create the Adhoc Order.
    const orderPayload = {
      order_id: order.order_id,
      order_date: new Date(order.placed_at || Date.now()).toISOString().slice(0, 16).replace("T", " "),
      pickup_location: pickupLocation,
      billing_customer_name: address.fullName,
      billing_last_name: "",
      billing_address: address.line1 || "",
      billing_address_2: address.line2 || "",
      billing_city: address.city || "",
      billing_pincode: address.pincode || "",
      billing_state: address.state || "",
      billing_country: "India",
      billing_email: address.email || "orders@veehacollections.com",
      billing_phone: address.phone,
      shipping_is_billing: true,
      order_items: items.map((item) => ({
        name: item.name || "Veeha Jewellery",
        sku: item.id || item.name || "veeha-item",
        units: Number(item.qty || item.quantity || 1),
        selling_price: Number(item.price || 0),
      })),
      payment_method: order.payment_method === "Cash on Delivery" ? "COD" : "Prepaid",
      sub_total: Number(order.subtotal ?? order.total ?? 0),
      // These two were missing entirely — without them, Shiprocket only
      // knows the product subtotal, so the ₹75/₹85 delivery charge never
      // reaches the shipping label/invoice it generates (and total_discount
      // being absent means an applied coupon wasn't declared either).
      shipping_charges: Number(order.shipping_charge || 0),
      total_discount: Number(order.coupon_discount || 0),
      length: 10,
      breadth: 10,
      height: 2,
      weight: 0.2,
    };

    const createRes = await fetch("https://apiv2.shiprocket.in/v1/external/orders/create/adhoc", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(orderPayload),
    });

    const createData = await createRes.json();

    if (!createRes.ok) {
      console.error("Shiprocket order create failed:", createData);
      return res.status(502).json({ error: "Shiprocket order creation failed.", details: createData });
    }

    const shipmentId = createData.shipment_id;
    if (!shipmentId) {
      return res.status(502).json({
        error: "Shiprocket accepted the order but did not return a shipment_id.",
        details: createData,
      });
    }

    // 3. Auto-assign a courier and generate the AWB for that shipment.
    const awbRes = await fetch("https://apiv2.shiprocket.in/v1/external/courier/assign/awb", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ shipment_id: shipmentId }),
    });

    const awbData = await awbRes.json();

    if (!awbRes.ok) {
      console.error("Shiprocket AWB assignment failed:", awbData);
      return res.status(502).json({
        error: "Shiprocket order was created but AWB assignment failed.",
        details: awbData,
        shipment_id: shipmentId,
      });
    }

    const awb = awbData?.response?.data?.awb_code || awbData?.awb_code || null;
    const courierName = awbData?.response?.data?.courier_name || null;

    if (!awb) {
      return res.status(502).json({
        error: "Shiprocket did not return an AWB code after assignment.",
        details: awbData,
      });
    }

    const trackingUrl = `https://shiprocket.co/tracking/${awb}`;

    // 4. Save the AWB/tracking directly from the server.
    const { error: updateError } = await supabaseAdmin
      .from("orders")
      .update({ awb, tracking_url: trackingUrl, status: "Shipment Created" })
      .eq("order_id", order.order_id);

    if (updateError) {
      console.error("Shiprocket shipment created but Supabase update failed:", updateError);
      return res.status(500).json({
        error: "Shipment was created, but the order could not be updated in Supabase.",
        awb,
        tracking_url: trackingUrl,
      });
    }

    return res.status(200).json({
      awb,
      tracking_url: trackingUrl,
      status: "Shipment Created",
      courier_name: courierName,
    });
  } catch (err) {
    console.error("Create Shiprocket shipment error:", err);
    return res.status(500).json({ error: err.message || "Could not create Shiprocket shipment." });
  }
}
