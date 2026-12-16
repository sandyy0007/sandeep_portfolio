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
import { CustomSectionRenderer } from "@/components/sections/CustomSectionRenderer";
import { getGitHubStats, getLeetCodeStats } from "@/lib/profiles";
import { getPortfolioData } from "@/lib/portfolio-data";

export const revalidate = 60;

export default async function HomePage() {
  const [portfolio, githubStats, leetcodeStats] = await Promise.all([
    getPortfolioData(),
    getGitHubStats(),
    getLeetCodeStats(),
  ]);

  const navLinks = portfolio.sections
    .filter((s) => s.isVisible && s.showInNav)
    .map((s) => ({
      label: s.navLabel || s.label,
      href: s.href,
    }));

  const customSectionMap = new Map(
    portfolio.customSections.map((cs) => [`custom:${cs.slug}`, cs])
  );

  const renderedKeys = new Set<string>();

  const renderSection = (key: string) => {
    renderedKeys.add(key);
    switch (key) {
      case "hero":
        return (
          <HeroSection
            key={key}
            name={portfolio.profile.name}
            profileImage={portfolio.profile.profileImage}
            designations={portfolio.profile.heroDesignations}
            slideshowImages={portfolio.profile.heroSlideshowImages}
          />
        );
      case "about":
        return (
          <AboutSection
            key={key}
            about={{
              summary: portfolio.profile.aboutSummary,
              philosophy: portfolio.profile.aboutPhilosophy,
              problemSolving: portfolio.profile.aboutProblemSolving,
              goals: portfolio.profile.aboutGoals,
            }}
            capabilities={portfolio.profile.engineeringCapabilities}
            customFields={portfolio.profile.customFields}
          />
        );
      case "skills":
        return <SkillsSection key={key} categories={portfolio.skills} />;
      case "projects":
        return <ProjectsSection key={key} projects={portfolio.projects} />;
      case "experience":
        return <ExperienceSection key={key} experiences={portfolio.experiences} />;
      case "education":
        return <EducationSection key={key} education={portfolio.education} />;
      case "timeline":
        return <TimelineSection key={key} timeline={portfolio.timeline} />;
      case "evidence":
        return <EvidenceGallerySection key={key} items={portfolio.certifications} />;
      case "achievements":
        return (
          <AchievementsSection key={key} achievements={portfolio.achievements} />
        );
      case "research":
        return <ResearchSection key={key} papers={portfolio.research} />;
      case "profiles":
        return (
          <CodingProfilesSection
            key={key}
            github={githubStats}
            leetcode={leetcodeStats}
          />
        );
      case "resume":
        return (
          <ResumeSection
            key={key}
            resumePdfPath={portfolio.profile.resumePdfPath}
          />
        );
      case "contact":
        return (
          <ContactSection
            key={key}
            email={portfolio.profile.email}
            location={portfolio.profile.location}
            socialLinks={portfolio.profile.socialLinks}
          />
        );
      default: {
        const custom = customSectionMap.get(key);
        if (custom) {
          return <CustomSectionRenderer key={custom.id} section={custom} />;
        }
        return null;
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar brandName={portfolio.profile.name} navLinks={navLinks} />
      <main className="flex-1 overflow-x-clip">
        {portfolio.sections
          .filter((s) => s.isVisible)
          .map((s) => renderSection(s.key))}
        {portfolio.customSections
          .filter((cs) => !renderedKeys.has(`custom:${cs.slug}`))
          .map((cs) => (
            <CustomSectionRenderer key={cs.id} section={cs} />
          ))}
      </main>
      <Footer
        name={portfolio.profile.name}
        location={portfolio.profile.location}
      />
    </div>
  );
}
