import type { Metadata } from "next";
import "./globals.css";
import { PROFILE, SOCIAL_LINKS } from "@/data/profile";
import { CustomCursor } from "@/components/ui/CustomCursor";

export const metadata: Metadata = {
  title: `${PROFILE.name} | Software Developer & Full Stack Developer`,
  description:
    "Software Developer portfolio of Sandeep — B.Tech Computer Science & Engineering (9.60 CGPA). Experience with Java, Python, JavaScript, TypeScript, React, Next.js, Node.js, FastAPI, PostgreSQL, MongoDB, Docker, and AWS.",
  keywords: [
    "Sandeep",
    "Software Developer",
    "Full Stack Development",
    "Java",
    "Python",
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "FastAPI",
    "REST APIs",
    "PostgreSQL",
    "MongoDB",
    "Redis",
    "Docker",
    "AWS",
    "Data Structures and Algorithms",
    "Machine Learning",
  ],
  openGraph: {
    title: `${PROFILE.name} | Software Developer & Full Stack Developer`,
    description: PROFILE.tagline,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.name,
    jobTitle: PROFILE.role,
    description: PROFILE.tagline,
    email: `mailto:${PROFILE.email}`,
    sameAs: SOCIAL_LINKS.map((s) => s.url),
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Arya College of Engineering & IT, Jaipur (Rajasthan Technical University)",
    },
  };

  const themeInitScript = `
    (function() {
      try {
        var saved = localStorage.getItem('theme');
        var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        var next = (saved === 'light' || saved === 'dark') ? saved : (prefersDark ? 'dark' : 'light');
        document.documentElement.setAttribute('data-theme', next);
        if (next === 'dark') {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      } catch (e) {
        document.documentElement.setAttribute('data-theme', 'dark');
        document.documentElement.classList.add('dark');
      }
    })();
  `;

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-background text-foreground selection:bg-accent/30">
        <CustomCursor />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
