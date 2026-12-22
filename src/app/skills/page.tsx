import { herbSkill } from "@/lib/skills";
import { cloudStats } from "@/lib/extract";
import SkillsClient from "./skills-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Herb Skill", description: "How HerbMind learns: license-verified sources, daily extraction into a pending-review queue, and human approval before anything goes live.", alternates: { canonical: "/skills" } };

export default async function SkillsPage() {
  const cloud = await cloudStats();
  return <SkillsClient cloud={cloud} skill={herbSkill} />;
}
