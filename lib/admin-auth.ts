import { cookies } from "next/headers";

/**
 * Server-side helper to verify if the request contains a valid admin session cookie.
 */
export async function verifyAdminSession(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get("admin_session");
    return session?.value === "true";
  } catch {
    return false;
  }
}
