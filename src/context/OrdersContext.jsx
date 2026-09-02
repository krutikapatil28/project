import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { supabase } from "../lib/supabaseClient.js";

const OrdersContext = createContext(null);

function mapOrder(row) {
  return {
    orderId: row.order_id,
    userId: row.user_id,
    items: row.items,
    subtotal: row.subtotal,
    couponCode: row.coupon_code,
    couponDiscount: row.coupon_discount,
    gstAmount: row.gst_amount,
    shippingCharge: row.shipping_charge,
    total: row.total,
    address: row.address,
    delivery: row.delivery,
    paymentMethod: row.payment_method,
    paymentId: row.payment_id,
    status: row.status,
    awb: row.awb,
    trackingUrl: row.tracking_url,
    placedAt: row.placed_at,
  };
}

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);

    // Guests don't have an order history to load.
    // This also avoids an unnecessary public SELECT request.
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("placed_at", { ascending: false });

    if (error) {
      console.error("Failed to load orders:", error);
      setLoading(false);
      return;
    }

    setOrders((data || []).map(mapOrder));
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addOrder = async (order) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const placedAt = new Date().toISOString();

    const row = {
      order_id: order.orderId,
      user_id: user?.id ?? null,
      items: order.items,
      subtotal: order.subtotal ?? null,
      coupon_code: order.couponCode ?? null,
      coupon_discount: order.couponDiscount ?? null,
      gst_amount: order.gstAmount ?? null,
      shipping_charge: order.shippingCharge ?? null,
      total: order.total,
      address: order.address,
      delivery: order.delivery,
      payment_method: order.paymentMethod,
      payment_id: order.paymentId || null,
      status: "Pending",
      // Sent explicitly rather than relying on a DB-side default — if the
      // orders table's placed_at column doesn't have `default now()` set,
      // omitting it here would fail the insert on a NOT NULL constraint
      // (or silently store null), for every single order.
      placed_at: placedAt,
    };

    const { error } = await supabase
      .from("orders")
      .insert(row);

    if (error) {
      console.error("Order insert failed:", error);
      throw error;
    }

    const record = {
      orderId: row.order_id,
      userId: row.user_id,
      items: row.items,
      subtotal: row.subtotal,
      couponCode: row.coupon_code,
      couponDiscount: row.coupon_discount,
      gstAmount: row.gst_amount,
      shippingCharge: row.shipping_charge,
      total: row.total,
      address: row.address,
      delivery: row.delivery,
      paymentMethod: row.payment_method,
      paymentId: row.payment_id,
      status: row.status,
      awb: null,
      trackingUrl: null,
      placedAt,
    };

    setOrders((prev) => [record, ...prev]);

    return record;
  };

  const updateOrderStatus = async (orderId, status) => {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("order_id", orderId);

    if (error) {
      console.error("Order status update failed:", error);
      throw error;
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId
          ? { ...order, status }
          : order
      )
    );
  };

  const updateOrder = async (orderId, changes) => {
    const dbChanges = {};

    if ("awb" in changes) {
      dbChanges.awb = changes.awb;
    }

    if ("trackingUrl" in changes) {
      dbChanges.tracking_url = changes.trackingUrl;
    }

    if ("status" in changes) {
      dbChanges.status = changes.status;
    }

    if (Object.keys(dbChanges).length === 0) {
      return;
    }

    const { error } = await supabase
      .from("orders")
      .update(dbChanges)
      .eq("order_id", orderId);

    if (error) {
      console.error("Order update failed:", error);
      throw error;
    }

    setOrders((prev) =>
      prev.map((order) =>
        order.orderId === orderId
          ? { ...order, ...changes }
          : order
      )
    );
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        loading,
        addOrder,
        updateOrderStatus,
        updateOrder,
        refresh,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);

  if (!ctx) {
    throw new Error("useOrders must be used within OrdersProvider");
  }

  return ctx;
}

// --- Run once in Supabase SQL Editor before this works ---
// (This table's policies were missing from the project entirely — every
// other table here has its required SQL right in its own context file,
// this one didn't. That's why order-saving failed silently right after a
// successful Razorpay payment: Supabase's default is to block every write
// until a policy explicitly allows it, so with no INSERT policy, the
// insert above throws and the customer sees "payment succeeded but we
// couldn't save your order". See supabase-security-fixes.sql at the
// project root for the full, idempotent version of this — the same block
// is on order-detail.)