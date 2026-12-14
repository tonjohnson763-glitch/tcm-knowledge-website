import type { Metadata } from "next";
import { PolicyPage } from "../policy";

export const metadata: Metadata = {
  title: "Refund Policy | HerbMind",
  description: "HerbMind refunds: unused credits refundable within 14 days; duplicate charges and failed generations refunded via Creem.",
};

export default function RefundPage() {
  return <PolicyPage slug="refund" />;
}
