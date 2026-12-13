import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { ProjectsSection } from "@/components/projects/ProjectsSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { TimelineSection } from "@/components/sections/TimelineSection";
import { EvidenceGallerySection } from "@/components/certificates/EvidenceGallerySection";
import { AchievementsSection } from "@/components/achievements/AchievementsSection";
import { ResearchSection } from "@/components/research/ResearchSection";
import { CodingProfilesSection } from "@/components/profiles/CodingProfilesSection";
import { ResumeSection } from "@/components/sections/ResumeSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { getGitHubStats, getLeetCodeStats } from "@/lib/profiles";

export default async function HomePage() {
  const [githubStats, leetcodeStats] = await Promise.all([
    getGitHubStats(),
    getLeetCodeStats(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1 overflow-x-clip">
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <ExperienceSection />
        <EducationSection />
        <TimelineSection />
        <EvidenceGallerySection />
        <AchievementsSection />
        <ResearchSection />
        <CodingProfilesSection
          github={githubStats}
          leetcode={leetcodeStats}
        />
        <ResumeSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
