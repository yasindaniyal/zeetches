import { NextResponse } from "next/server";

export async function GET() {
  const jazzcashMerchantId = process.env.JAZZCASH_MERCHANT_ID || "";
  const jazzcashPassword = process.env.JAZZCASH_PASSWORD || "";
  const jazzcashSalt = process.env.JAZZCASH_INTEGRITY_SALT || "";

  const easypaisaStoreId = process.env.EASYPAISA_STORE_ID || "";
  const easypaisaUsername = process.env.EASYPAISA_USERNAME || "";
  const easypaisaPassword = process.env.EASYPAISA_PASSWORD || "";

  const jazzcashConfigured =
    jazzcashMerchantId !== "" &&
    jazzcashMerchantId !== "your_merchant_id" &&
    jazzcashPassword !== "" &&
    jazzcashPassword !== "your_password_here" &&
    jazzcashSalt !== "" &&
    jazzcashSalt !== "your_integrity_salt_here";

  const easypaisaConfigured =
    easypaisaStoreId !== "" &&
    easypaisaStoreId !== "your_store_id" &&
    easypaisaUsername !== "" &&
    easypaisaUsername !== "your_api_username" &&
    easypaisaPassword !== "" &&
    easypaisaPassword !== "your_api_password";

  return NextResponse.json({
    jazzcash: jazzcashConfigured,
    easypaisa: easypaisaConfigured,
  });
}
