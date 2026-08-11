import { NextRequest, NextResponse } from "next/server";
import { initJazzCashMWallet, isJazzCashSuccess } from "@/lib/jazzcash";
import type { PaymentInitPayload } from "@/lib/payment.types";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as PaymentInitPayload;

    // Basic server-side validation
    if (!body.amount || body.amount <= 0) {
      return NextResponse.json({ error: "Invalid amount." }, { status: 400 });
    }

    if (!body.mobileNumber || !/^03\d{9}$/.test(body.mobileNumber)) {
      return NextResponse.json(
        { error: "Invalid mobile number. Must be in format 03XXXXXXXXX" },
        { status: 400 }
      );
    }

    if (!body.orderId) {
      return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
    }

    const jazzResponse = await initJazzCashMWallet(body);

    if (isJazzCashSuccess(jazzResponse)) {
      // Update order status/payment ref in DB as "initiated"
      const adminSupabase = createAdminClient();
      await adminSupabase
        .from("orders")
        .update({
          payment_intent_id: jazzResponse.pp_TxnRefNo,
        })
        .eq("id", body.orderId);

      return NextResponse.json({
        success: true,
        transactionRef: jazzResponse.pp_TxnRefNo,
        authCode: jazzResponse.pp_AuthCode,
        message: jazzResponse.pp_ResponseMessage,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          code: jazzResponse.pp_ResponseCode,
          message: jazzResponse.pp_ResponseMessage,
        },
        { status: 422 }
      );
    }
  } catch (error: any) {
    console.error("[JazzCash] Payment error:", error);
    return NextResponse.json(
      { error: error.message || "Payment initiation failed. Please try again." },
      { status: 500 }
    );
  }
}
