import { notFound } from "next/navigation";

/**
 * Public demo checkout is strictly disabled in production & pre-production
 * while commercial bookings are coordinated manually via WhatsApp / email.
 * Underlying payment gateway code (lib/payments/*) is preserved in the
 * repository for future activation.
 */
export default function DemoCheckoutDisabledPage() {
  notFound();
}
