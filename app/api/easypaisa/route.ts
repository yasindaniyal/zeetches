import { NextRequest, NextResponse } from "next/server";
import { initEasypaisaMA, isEasypaisaSuccess, getEasypaisaErrorMessage } from "@/lib/easypaisa";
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

    const easyResponse = await initEasypaisaMA(body);

    if (isEasypaisaSuccess(easyResponse)) {
      // Update order status/payment ref in DB as "initiated"
      const adminSupabase = createAdminClient();
      await adminSupabase
        .from("orders")
        .update({
          payment_intent_id: easyResponse.transactionId,
        })
        .eq("id", body.orderId);

      return NextResponse.json({
        success: true,
        transactionRef: easyResponse.transactionId,
        message: easyResponse.responseDesc || "Payment initiated! Approve the prompt on your phone.",
      });
    } else {
      const errorMsg = getEasypaisaErrorMessage(easyResponse.responseCode);
      return NextResponse.json(
        {
          success: false,
          code: easyResponse.responseCode,
          message: errorMsg,
        },
        { status: 422 }
      );
    }
  } catch (error: any) {
    console.error("[Easypaisa] Payment error:", error);
    return NextResponse.json(
      { error: error.message || "Payment initiation failed. Please try again." },
      { status: 500 }
    );
  }
}
