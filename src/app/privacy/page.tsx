import type { Metadata } from "next";
import { PolicyPage } from "../policy";

export const metadata: Metadata = {
  title: "Privacy Policy | HerbMind",
  description: "How HerbMind handles your questions, local data and payments. Educational TCM knowledge assistant; payments processed by Creem.",
};

export default function PrivacyPage() {
  return <PolicyPage slug="privacy" />;
}
