import type {
  EasypaisaMARequest,
  EasypaisaMAResponse,
  PaymentInitPayload,
} from "@/lib/payment.types";

// ─── Config (load from env) ───────────────────────────────────────────────────

const EASYPAISA_STORE_ID = process.env.EASYPAISA_STORE_ID || "your_store_id";
const EASYPAISA_USERNAME = process.env.EASYPAISA_USERNAME || "your_api_username";
const EASYPAISA_PASSWORD = process.env.EASYPAISA_PASSWORD || "your_api_password";
const IS_SANDBOX = process.env.NODE_ENV !== "production";

const EASYPAISA_BASE_URL = IS_SANDBOX
  ? "https://easypaystg.easypaisa.com.pk/easypayservice/rest/v1/initMa"
  : "https://easypay.easypaisa.com.pk/easypayservice/rest/v1/initMa";

const EASYPAISA_INQUIRY_URL = IS_SANDBOX
  ? "https://easypaystg.easypaisa.com.pk/easypayservice/rest/v1/inquiry"
  : "https://easypay.easypaisa.com.pk/easypayservice/rest/v1/inquiry";

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Generate Base64 encoded credentials for Easypaisa Basic Auth
 */
function getEasypaisaAuthHeader(): string {
  const credentials = `${EASYPAISA_USERNAME}:${EASYPAISA_PASSWORD}`;
  return "Basic " + Buffer.from(credentials).toString("base64");
}

// ─── Main Functions ───────────────────────────────────────────────────────────

/**
 * Initiate an Easypaisa Mobile Account (MA) transaction
 */
export async function initEasypaisaMA(
  payload: PaymentInitPayload
): Promise<EasypaisaMAResponse> {
  // ⚠️ Easypaisa amount is in DECIMAL PKR (NOT paisas)
  const amount = payload.amount.toFixed(2);

  // ⚠️ orderId must be max 20 alphanumeric chars only. Let's add a unique random suffix to the order identifier if we want
  const cleanOrderId = payload.orderId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 20);

  const requestBody: EasypaisaMARequest = {
    orderId: cleanOrderId,
    storeId: EASYPAISA_STORE_ID,
    transactionAmount: amount,
    transactionType: "MA",
    mobileAccountNo: payload.mobileNumber,
    emailAddress: payload.customerEmail,
  };

  const response = await fetch(EASYPAISA_BASE_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: getEasypaisaAuthHeader(),
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    throw new Error(
      `Easypaisa API error: ${response.status} ${response.statusText}`
    );
  }

  const data: EasypaisaMAResponse = await response.json();
  return data;
}

/**
 * Inquire about a transaction status
 */
export async function inquireEasypaisaTransaction(
  storeId: string,
  orderId: string
): Promise<EasypaisaMAResponse> {
  const url = `${EASYPAISA_INQUIRY_URL}/${storeId}/${orderId}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: getEasypaisaAuthHeader(),
    },
  });

  if (!response.ok) {
    throw new Error(
      `Easypaisa inquiry error: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
}

/**
 * Check if Easypaisa response is successful
 */
export function isEasypaisaSuccess(response: EasypaisaMAResponse): boolean {
  return response.responseCode === "0000";
}

/**
 * Human-readable error messages for Easypaisa response codes
 */
export function getEasypaisaErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    "0000": "Success",
    "0001": "System error. Please try again.",
    "0002": "Required field missing.",
    "0005": "Merchant account not active.",
    "0006": "Invalid Store ID.",
    "0007": "Store not active.",
    "0008": "Payment method not enabled.",
    "0010": "Invalid credentials.",
    "0013": "Insufficient balance in customer account.",
    "0014": "Account does not exist. Check mobile number.",
  };
  return messages[code] ?? `Unknown error (code: ${code})`;
}
