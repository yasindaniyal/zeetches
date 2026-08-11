import { NextRequest, NextResponse } from "next/server";
import { verifyJazzCashHash } from "@/lib/jazzcash";
import { createAdminClient } from "@/lib/supabase/admin";

async function handleIPN(req: NextRequest, params: Record<string, string>) {
  const receivedHash = params["pp_SecureHash"] || "";
  
  // Create a copy of params without the SecureHash to verify
  const verifyParams: Record<string, string> = {};
  Object.keys(params).forEach((key) => {
    if (key !== "pp_SecureHash") {
      verifyParams[key] = params[key];
    }
  });

  if (!verifyJazzCashHash(verifyParams, receivedHash)) {
    console.warn("[JazzCash IPN] Hash verification failed");
    return NextResponse.json({ error: "Invalid hash" }, { status: 403 });
  }

  const responseCode = params["pp_ResponseCode"];
  const txnRefNo = params["pp_TxnRefNo"];
  // ppmpf_2 holds the full order UUID; pp_BillReference is truncated (20 chars, no dashes)
  const orderId = params["ppmpf_2"] || params["pp_BillReference"];

  console.log(`[JazzCash IPN] Received code: ${responseCode} for order ${orderId}, txn ${txnRefNo}`);

  if (orderId) {
    const adminSupabase = createAdminClient();

    if (responseCode === "000") {
      // ✅ Payment successful — update order status and payment status in DB
      const { error } = await adminSupabase
        .from("orders")
        .update({
          status: "confirmed",
          payment_status: "paid",
          payment_intent_id: txnRefNo,
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId);

      if (error) {
        console.error("[JazzCash IPN] DB Update Error:", error);
        return NextResponse.json({ error: "Database update failed" }, { status: 500 });
      }
      console.log(`[JazzCash IPN] Order ${orderId} marked as PAID`);
    } else {
      // ❌ Payment failed/cancelled
      const { error } = await adminSupabase
        .from("orders")
        .update({
          status: "cancelled",
          payment_status: "failed",
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId);

      if (error) {
        console.error("[JazzCash IPN] DB Update Error on cancel:", error);
      }

      // Also release reserved inventory
      const { data: orderItems } = await adminSupabase
        .from("order_items")
        .select("variant_id, quantity")
        .eq("order_id", orderId);

      if (orderItems) {
        for (const item of orderItems) {
          if (item.variant_id) {
            await adminSupabase.rpc("release_inventory", {
              p_variant_id: item.variant_id,
              p_quantity: item.quantity,
              p_order_id: orderId,
            });
          }
        }
      }
    }
  }

  // JazzCash expects 200 OK with custom format or JSON status to acknowledge receipt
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
    console.error("[JazzCash IPN] Error parsing POST body:", err);
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  return handleIPN(req, params);
}
