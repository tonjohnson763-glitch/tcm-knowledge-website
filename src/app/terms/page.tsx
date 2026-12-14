import type { Metadata } from "next";
import { PolicyPage } from "../policy";

export const metadata: Metadata = {
  title: "Terms of Service | HerbMind",
  description: "HerbMind terms: education only, 1 free preview answer a day, full answers $3.99 per use, no subscription or auto-renewal.",
};

export default function TermsPage() {
  return <PolicyPage slug="terms" />;
}
