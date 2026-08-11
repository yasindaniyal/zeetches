// ─── JazzCash Types ───────────────────────────────────────────────────────────

export interface JazzCashMWalletRequest {
  pp_Version: string;
  pp_TxnType: "MWALLET";
  pp_Language: string;
  pp_MerchantID: string;
  pp_SubMerchantID: string;
  pp_Password: string;
  pp_BankID: string;
  pp_ProductID: string;
  pp_TxnRefNo: string;       // Format: T + YYYYMMDDHHmmss + random  e.g. T202406221200004562
  pp_Amount: string;         // ⚠️ Amount must be in PAISAS. 100 PKR = 10000
  pp_TxnCurrency: "PKR";
  pp_TxnDateTime: string;    // Format: YYYYMMDDHHmmss
  pp_BillReference: string;
  pp_Description: string;
  pp_TxnExpiryDateTime: string; // Format: YYYYMMDDHHmmss
  pp_ReturnURL: string;
  pp_SecureHash: string;
  ppmpf_1: string;           // Customer's JazzCash mobile number e.g. 03001234567
  ppmpf_2: string;
  ppmpf_3: string;
  ppmpf_4: string;
  ppmpf_5: string;
}

export interface JazzCashMWalletResponse {
  pp_Amount: string;
  pp_AuthCode: string;
  pp_BankID: string;
  pp_BillReference: string;
  pp_Language: string;
  pp_MerchantID: string;
  pp_ResponseCode: string;   // "000" = success
  pp_ResponseMessage: string;
  pp_RetreivalReferenceNo: string;
  pp_SubMerchantId: string;
  pp_TxnCurrency: string;
  pp_TxnDateTime: string;
  pp_TxnRefNo: string;
  pp_SettlementExpiry: string;
  pp_TxnType: string;
  pp_Version: string;
  pp_SecureHash: string;
  ppmbf_1: string;
  ppmbf_2: string;
  ppmbf_3: string;
  ppmbf_4: string;
  ppmbf_5: string;
  ppmpf_1: string;
  ppmpf_2: string;
  ppmpf_3: string;
  ppmpf_4: string;
  ppmpf_5: string;
}

// ─── Easypaisa Types ──────────────────────────────────────────────────────────

export interface EasypaisaMARequest {
  orderId: string;           // Your unique order ID (max 20 alphanumeric chars)
  storeId: string;           // Provided by Easypaisa
  transactionAmount: string; // ⚠️ Easypaisa uses decimal PKR e.g. "100.00" NOT paisas
  transactionType: "MA";
  mobileAccountNo: string;   // Customer's Easypaisa number e.g. 03001234567
  emailAddress?: string;
}

export interface EasypaisaMAResponse {
  orderId: string;
  storeId: number;
  transactionId: string;
  transactionDateTime: string; // Format: dd/MM/yyyy hh:mm a
  responseCode: string;        // "0000" = success
  responseDesc: string;
}

export type EasypaisaResponseCode =
  | "0000" // SUCCESS
  | "0001" // SYSTEM ERROR
  | "0002" // REQUIRED FIELD MISSING
  | "0005" // MERCHANT ACCOUNT NOT ACTIVE
  | "0006" // INVALID STORE ID
  | "0007" // STORE NOT ACTIVE
  | "0008" // PAYMENT METHOD NOT ENABLED
  | "0010" // INVALID CREDENTIALS
  | "0013" // LOW BALANCE
  | "0014"; // ACCOUNT DOES NOT EXIST

// ─── Shared ───────────────────────────────────────────────────────────────────

export interface PaymentInitPayload {
  amount: number;            // Always in PKR (your app layer). Conversion handled in lib.
  mobileNumber: string;
  orderId: string;
  description?: string;
  customerEmail?: string;
}

export type PaymentGateway = "jazzcash" | "easypaisa" | "card";
