import { AchievementItem, TimelineEvent } from "@/types";

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "nptel-star",
    title: "NPTEL Discipline Star (CSE — Jul–Dec 2025)",
    category: "Academic & NPTEL",
    date: "2025",
    description:
      "Recognized by IIT Madras NPTEL for completing 50+ weeks of learning across 8 CSE & AI/Cloud courses (including 82% in Cloud Computing and 79% in Programming in Java).",
    evidencePath: "/evidence/achievements/nptel-discipline-star-2025.jpg",
    verificationStatus: "verified",
  },
  {
    id: "animate-2025",
    title: "Consolation Prize — ANIMATE 2025 (IIT Bombay FOSSEE)",
    category: "Hackathons & Events",
    date: "Aug 2025",
    description:
      "Awarded Consolation Prize under the 3D Animation category in ANIMATE 2025, organized by FOSSEE Project, IIT Bombay.",
    evidencePath: "/evidence/achievements/iit-bombay-animate-2025.pdf",
    verificationUrl: "https://fossee.in/certificates/verify",
    verificationStatus: "verified",
  },
  {
    id: "leetcode-470",
    title: "470+ DSA Problems Solved on LeetCode (101 Hard)",
    category: "Competitive Programming",
    date: "2026",
    description:
      "Solved 470 problems on LeetCode (134 Easy, 235 Medium, 101 Hard; Global Rank 251,427; Contest Rating 1413) with Java solutions synced to GitHub.",
    verificationUrl: "https://leetcode.com/u/sandeep0_007/",
    verificationStatus: "verified",
  },
  {
    id: "academic-cgpa",
    title: "9.60 / 10 CGPA in B.Tech Computer Science Engineering",
    category: "Academic & NPTEL",
    date: "2023 – Present",
    description:
      "Maintaining top academic standing at Arya College of Engineering & IT, Jaipur (Rajasthan Technical University).",
    verificationStatus: "self-reported",
  },
  {
    id: "python-mentorship",
    title: "Python & Problem Solving Instructor (60–70 Students)",
    category: "Leadership & Sports",
    date: "2025 – 2026",
    description:
      "Delivered 100+ hours of hands-on training in Python, Object-Oriented Programming, File Handling, and Problem Solving.",
    verificationStatus: "self-reported",
  },
  {
    id: "hackathons-sih",
    title: "Multi-Hackathon Participant & Capital Arena Selection",
    category: "Hackathons & Events",
    date: "2024 – 2026",
    description:
      "Participated in Smart India Hackathon (2024, 2025, 2026), LNMIIT Hackathon, SKIT Hackathon, and Arya Hackverse; selected to present project at Capital Arena.",
    verificationStatus: "self-reported",
  },
  {
    id: "sports-volleyball",
    title: "RTU Inter-College Volleyball Runner-Up & Arya Cup Champion",
    category: "Leadership & Sports",
    date: "2023 – 2025",
    description:
      "Runner-Up at Rajasthan Technical University Inter-College Volleyball Tournament and winner of Arya Cup Volleyball Championship; Coordinator for Mathopedia & Scintillation Fest; NSS Volunteer.",
    evidencePath: "/evidence/achievements/nss-day-2026.png",
    verificationStatus: "verified",
  },
];

export const JOURNEY_TIMELINE: TimelineEvent[] = [
  {
    id: "tl-2023",
    date: "2023",
    title: "Started B.Tech in Computer Science & Engineering",
    subtitle: "Arya College of Engineering & IT, Jaipur (RTU)",
    type: "education",
    description: "Began undergraduate studies in CSE, building foundations in C, Java, DBMS, and Data Structures.",
  },
  {
    id: "tl-2025-oracle",
    date: "Mar – Jun 2025",
    title: "Oracle Certified Associate & Cloud Essentials",
    subtitle: "Oracle University (6 Certifications)",
    type: "achievement",
    description: "Earned MySQL Implementation Certified Associate and 5 Oracle Fusion Cloud / Navigator credentials.",
  },
  {
    id: "tl-2025-internships",
    date: "Apr – Nov 2025",
    title: "Full-Stack, Unity, C++, and AI/ML Internships",
    subtitle: "CODTECH • TechForce • CodeAlpha • AICTE/Shell/Edunet • Infosys Springboard",
    type: "internship",
    description:
      "Built Tree Species Classification CNN (MobileNetV2), Loan Eligibility Advisor (77.92% RF), Unity endless runner, and won IIT Bombay ANIMATE 2025 Consolation Prize.",
  },
  {
    id: "tl-2025-nptel",
    date: "Jul – Dec 2025",
    title: "NPTEL Discipline Star Recognition",
    subtitle: "IIT Madras • 8 CSE & AI/Cloud Certifications",
    type: "achievement",
    description: "Awarded NPTEL Discipline Star after completing 50+ weeks of certified coursework (82% Cloud Computing, 79% Java).",
  },
  {
    id: "tl-2026-research",
    date: "2026",
    title: "First-Author AI & Systems Research Manuscripts",
    subtitle: "Mixed-Precision QAT • Cloud-Edge Scheduling • Quantum-Biomedical AI",
    type: "research",
    description: "Authored 3 full technical manuscripts with faculty mentors at ACEIT Jaipur.",
  },
  {
    id: "tl-2026-devops-da",
    date: "May – Jul 2026",
    title: "DevOps (AWS) & Data Analytics Internships",
    subtitle: "TEN Network • Codec Technologies (AICTE Approved)",
    type: "internship",
    description: "Deployed Dockerized web apps on AWS EC2 + S3 and earned Data Analytics LOR.",
  },
  {
    id: "tl-2026-present",
    date: "Aug 2026 – Present",
    title: "Software Development Intern & Full-Stack Builder",
    subtitle: "Winners Creek (CnC LMS) • KaamSetu • PayTrack",
    type: "project",
    description:
      "Leading development on CnC/EEDI LMS (~80% production readiness) while shipping KaamSetu (18 modules, 100 tests) and PayTrack (Android APK/AAB, 129 tests).",
  },
];
