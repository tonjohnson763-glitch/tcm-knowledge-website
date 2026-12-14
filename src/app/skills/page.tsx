import { herbSkill } from "@/lib/skills";
import { cloudStats } from "@/lib/extract";
import SkillsClient from "./skills-client";

export const dynamic = "force-dynamic";
export const metadata = { title: "Herb Skill | HerbMind" };

export default async function SkillsPage() {
  const cloud = await cloudStats();
  return <SkillsClient cloud={cloud} skill={herbSkill} />;
}
