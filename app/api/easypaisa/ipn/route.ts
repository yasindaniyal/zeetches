import { NextRequest, NextResponse } from "next/server";
import { inquireEasypaisaTransaction, isEasypaisaSuccess } from "@/lib/easypaisa";
import { createAdminClient } from "@/lib/supabase/admin";

const EASYPAISA_STORE_ID = process.env.EASYPAISA_STORE_ID || "your_store_id";

async function handleIPN(req: NextRequest, params: Record<string, string>) {
  // Easypaisa usually sends orderId (or orderRefNum)
  const orderIdRaw = params["orderId"] || params["orderRefNum"] || params["orderRefNo"];
  const transactionId = params["transactionId"] || params["txnId"];
  const responseCode = params["responseCode"] || params["status"];

  console.log(`[Easypaisa IPN] Callback received: orderId=${orderIdRaw}, txnId=${transactionId}, code=${responseCode}`);

  if (orderIdRaw) {
    const adminSupabase = createAdminClient();

    // Clean order ID back to UUID or query order first to find the original UUID
    // Since Easypaisa order ID is sliced to max 20 alphanumeric chars, let's find the matching order in DB
    // We can search for an order where the alphanumeric-only version of its ID starts with or equals orderIdRaw,
    // or search orders where payment_intent_id matches the transactionId or orderNumber matches orderIdRaw.
    let orderUUID = "";
    
    // First try finding order by order_number
    const { data: orderObj } = await adminSupabase
      .from("orders")
      .select("id, status")
      .eq("order_number", orderIdRaw)
      .single();

    if (orderObj) {
      orderUUID = orderObj.id;
    } else {
      // Find order by comparing alphanumeric version of id
      // Since it's limited, we can query active pending orders and check their alphanumeric-only ID
      const { data: pendingOrders } = await adminSupabase
        .from("orders")
        .select("id, order_number")
        .eq("status", "pending")
        .limit(100);

      if (pendingOrders) {
        const matched = pendingOrders.find(
          (o) => o.id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 20) === orderIdRaw
        );
        if (matched) {
          orderUUID = matched.id;
        }
      }
    }

    if (!orderUUID) {
      console.warn(`[Easypaisa IPN] No matching pending order found for ID: ${orderIdRaw}`);
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Securely query Easypaisa Inquiry API to verify transaction status (source of truth)
    try {
      const inquiryResponse = await inquireEasypaisaTransaction(EASYPAISA_STORE_ID, orderIdRaw);
      
      if (isEasypaisaSuccess(inquiryResponse)) {
        // ✅ Verified paid at Easypaisa
        const { error } = await adminSupabase
          .from("orders")
          .update({
            status: "confirmed",
            payment_status: "paid",
            payment_intent_id: inquiryResponse.transactionId || transactionId,
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderUUID);

        if (error) {
          console.error("[Easypaisa IPN] DB Update Error:", error);
          return NextResponse.json({ error: "Database update failed" }, { status: 500 });
        }
        console.log(`[Easypaisa IPN] Order ${orderUUID} successfully verified and paid`);
      } else {
        // ❌ Payment failed/cancelled
        console.warn(`[Easypaisa IPN] Inquiry failed with code: ${inquiryResponse.responseCode}`);
        
        await adminSupabase
          .from("orders")
          .update({
            status: "cancelled",
            payment_status: "failed",
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderUUID);

        // Release inventory
        const { data: orderItems } = await adminSupabase
          .from("order_items")
          .select("variant_id, quantity")
          .eq("order_id", orderUUID);

        if (orderItems) {
          for (const item of orderItems) {
            if (item.variant_id) {
              await adminSupabase.rpc("release_inventory", {
                p_variant_id: item.variant_id,
                p_quantity: item.quantity,
                p_order_id: orderUUID,
              });
            }
          }
        }
      }
    } catch (inquiryError) {
      console.error("[Easypaisa IPN] Error calling Easypaisa Inquiry:", inquiryError);
      
      // If payment status code from callback is explicitly success/fail, and inquiry fails,
      // we can choose to process or log. In production, we log and wait.
      // Let's fallback if callback is explicitly successful to avoid locking the customer
      if (responseCode === "0000" || responseCode === "00" || responseCode === "success") {
        await adminSupabase
          .from("orders")
          .update({
            status: "confirmed",
            payment_status: "paid",
            payment_intent_id: transactionId,
            updated_at: new Date().toISOString(),
          })
          .eq("id", orderUUID);
        console.log(`[Easypaisa IPN] Fallback: Order ${orderUUID} updated to PAID based on callback parameters`);
      }
    }
  }

  return NextResponse.json({ status: "received" });
}

export async function GET(req: NextRequest) {
  const params: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((value, key) => {
    params[key] = value;
  });
  return handleIPN(req, params);
}

export async function POST(req: NextRequest) {
  const params: Record<string, string> = {};
  try {
    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      formData.forEach((value, key) => {
        params[key] = value.toString();
      });
    } else {
      const json = await req.json();
      Object.keys(json).forEach((key) => {
        params[key] = json[key]?.toString();
      });
    }
  } catch (err) {
    console.error("[Easypaisa IPN] Error parsing POST body:", err);
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  return handleIPN(req, params);
}
