import crypto from "crypto";
import type {
  JazzCashMWalletRequest,
  JazzCashMWalletResponse,
  PaymentInitPayload,
} from "./payment.types";

const JAZZCASH_MERCHANT_ID = process.env.JAZZCASH_MERCHANT_ID || "";
const JAZZCASH_PASSWORD = process.env.JAZZCASH_PASSWORD || "";
const JAZZCASH_INTEGRITY_SALT = process.env.JAZZCASH_INTEGRITY_SALT || "";
const JAZZCASH_API_URL =
  process.env.JAZZCASH_API_URL ||
  "https://sandbox.jazzcash.com.pk/ApplicationAPI/API/2.0/Purchase/DoMWalletTransaction";
const JAZZCASH_RETURN_URL =
  process.env.JAZZCASH_RETURN_URL || "http://localhost:3000/api/jazzcash/ipn";

/**
 * Generate JazzCash HMAC SHA256 Secure Hash
 */
export function generateJazzCashHash(params: Record<string, string>): string {
  const sortedKeys = Object.keys(params).sort();
  const sortedValues = sortedKeys
    .map((key) => params[key])
    .filter((val) => val !== "" && val !== null && val !== undefined);

  const stringToHash = [JAZZCASH_INTEGRITY_SALT, ...sortedValues].join("&");
  return crypto
    .createHmac("sha256", JAZZCASH_INTEGRITY_SALT)
    .update(stringToHash)
    .digest("hex")
    .toUpperCase();
}

/**
 * Verify JazzCash IPN/Response Secure Hash
 */
export function verifyJazzCashHash(
  params: Record<string, string>,
  receivedHash: string
): boolean {
  const computedHash = generateJazzCashHash(params);
  return computedHash === receivedHash.toUpperCase();
}

/**
 * Check if JazzCash response code is successful ("000")
 */
export function isJazzCashSuccess(response: JazzCashMWalletResponse): boolean {
  return response.pp_ResponseCode === "000";
}

/**
 * Initiate JazzCash Mobile Wallet transaction
 */
export function initJazzCashMWallet(
  payload: PaymentInitPayload
): Promise<JazzCashMWalletResponse> {
  const now = new Date();
  const formatDate = (d: Date) => d.toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);

  const txnDateTime = formatDate(now);
  const expiryDate = new Date(now.getTime() + 1 * 60 * 60 * 1000); // 1 hour expiry
  const txnExpiryDateTime = formatDate(expiryDate);

  const amountInPaisas = Math.round(payload.amount * 100).toString();
  const txnRefNo = `T${txnDateTime}${Math.floor(1000 + Math.random() * 9000)}`;

  const requestParams: Record<string, string> = {
    pp_Version: "2.0",
    pp_TxnType: "MWALLET",
    pp_Language: "EN",
    pp_MerchantID: JAZZCASH_MERCHANT_ID,
    pp_SubMerchantID: "",
    pp_Password: JAZZCASH_PASSWORD,
    pp_BankID: "",
    pp_ProductID: "",
    pp_TxnRefNo: txnRefNo,
    pp_Amount: amountInPaisas,
    pp_TxnCurrency: "PKR",
    pp_TxnDateTime: txnDateTime,
    pp_BillReference: payload.orderId.replace(/-/g, "").slice(0, 20),
    pp_Description: payload.description || `Order #${payload.orderId}`,
    pp_TxnExpiryDateTime: txnExpiryDateTime,
    pp_ReturnURL: JAZZCASH_RETURN_URL,
    ppmpf_1: payload.mobileNumber,
    ppmpf_2: payload.orderId,
    ppmpf_3: "",
    ppmpf_4: "",
    ppmpf_5: "",
  };

  const secureHash = generateJazzCashHash(requestParams);
  const fullRequest: JazzCashMWalletRequest = {
    ...(requestParams as any),
    pp_SecureHash: secureHash,
  };

  return fetch(JAZZCASH_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(fullRequest),
  }).then((res) => res.json());
}
