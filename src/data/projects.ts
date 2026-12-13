import { ProjectCaseStudy } from "@/types";

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: "cnc-eedi-lms",
    title: "CnC LMS / EEDI LMS",
    subtitle: "Employability, Soft-Skills & Personality Development LMS",
    category: "Full-Stack",
    featured: true,
    overview:
      "A full-stack Web and Mobile Learning Management System built to run alongside an academic LMS—focusing on student practice, assessment, and measurable employability growth across Students, HODs, Trainers, and Administrators.",
    problemStatement:
      "Traditional college ERPs track marks and attendance, leaving soft-skills training, timed assessments, trainer feedback, and offline-capable practice fragmented across spreadsheets and ad-hoc forms.",
    proposedSolution:
      "Engineered a role-based employability platform ('Practise -> Assess -> Improve -> Become Employable') with timed quiz engines, trainer profiles, real-time messaging, offline-first sync, and S3 media pipelines.",
    architecture: [
      "Next.js 15 (App Router) + React 19 + Redux Toolkit frontend with Radix UI & Recharts analytics",
      "FastAPI (Python 3.11+) async backend with Pydantic v2 contracts and Motor driver",
      "MongoDB primary store (56 collections, 95 compound indexes) + Redis caching + Amazon S3 private media",
    ],
    techStack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "FastAPI",
      "Python",
      "MongoDB",
      "Redis",
      "AWS S3",
      "Redux Toolkit",
      "Tailwind CSS",
    ],
    keyFeatures: [
      "Multi-role dashboards for Students, HODs, Trainers, and Admins",
      "Timed quiz & assessment engine with mobile-responsive controls",
      "In-app messaging, trainer profile management, and offline-first resilience",
      "End-to-end regression & security verification suites",
    ],
    myContribution:
      "Leading technical development as Software Development Intern at Winners Creek—implementing full-stack features, resolving bugs across quiz/messaging/offline modules, and driving the platform to ~80% production readiness.",
    teamType: "Internship Team",
    challenges:
      "Synchronizing quiz timers, offline state, and multi-role relationship queries across 56 MongoDB collections while maintaining responsive mobile UX.",
    status: "Production Ready (~80%)",
    githubUrl: "https://github.com/sandyy0007/CnC_web_and_app_LMS",
    liveUrl: "https://cn-c-web-and-app-lms.vercel.app",
    highlights: ["56 MongoDB Collections", "95 Compound Indexes", "~80% Production Ready"],
  },
  {
    id: "kaamsetu",
    title: "KaamSetu",
    subtitle: "18-Module Professional Network for Skilled & Local Workers",
    category: "Mobile",
    featured: true,
    overview:
      "A mobile-first professional network and service marketplace connecting seven user categories—skilled artisans, technicians, mechanics, drivers, and farmers (preserving KisanSetu farm modules)—through verified profiles and opportunities.",
    problemStatement:
      "Independent and local skilled workers lack a unified digital identity to showcase capabilities, manage service requests, track work history, and build verifiable reputation.",
    proposedSolution:
      "Built an 18-module Next.js + Prisma + Capacitor Android platform featuring typed REST services, Zod contracts, RBAC, messaging, service marketplace, and a dedicated Farm Health Score module.",
    architecture: [
      "Next.js 15 + React 19 + TypeScript + TanStack React Query + React Hook Form + Zod",
      "Prisma ORM + PostgreSQL relational schema with strict RBAC middleware",
      "Capacitor Android (@capacitor/android) wrapper for native mobile distribution + Vitest & Playwright",
    ],
    techStack: [
      "Next.js 15",
      "React 19",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "TanStack Query",
      "Zod",
      "Capacitor Android",
      "Vitest",
      "Playwright",
    ],
    keyFeatures: [
      "18 modular workflows serving 7 distinct worker & client categories",
      "Role-Based Access Control (RBAC), service marketplace, and direct messaging",
      "KisanSetu agricultural sub-modules (crops, costs/profit, Farm Health Score)",
      "100 automated tests covering contracts, services, and UI flows",
    ],
    myContribution:
      "Independently architected and built the full-stack application, Prisma schema, Zod validation layer, Capacitor Android build pipeline, and 100 automated tests.",
    teamType: "Individual",
    challenges:
      "Evolving KisanSetu into a universal 7-category network without breaking existing farm-management workflows or type safety.",
    status: "Demo Complete",
    githubUrl: "https://github.com/sandyy0007/kaamsetu",
    highlights: ["18 Modules", "7 User Categories", "100 Automated Tests"],
  },
  {
    id: "paytrack",
    title: "PayTrack",
    subtitle: "Offline-First Expense & UPI QR Tracking Mobile App",
    category: "Mobile",
    featured: true,
    overview:
      "A full-stack monorepo personal finance and expense tracking application for Android and Web featuring UPI QR scanning, offline transaction queuing, budget monitoring, and duplicate transaction detection.",
    problemStatement:
      "Everyday UPI payments happen in low-connectivity environments and across multiple accounts, leading to missed entries, duplicate logs, and delayed budget visibility.",
    proposedSolution:
      "Designed a TypeScript monorepo combining a React Native / Expo mobile app with a Node.js + PostgreSQL backend, offline storage sync, smart duplicate detection, and 129 automated tests.",
    architecture: [
      "Monorepo (apps/ & packages/) sharing typed schemas and business logic",
      "React Native + Expo mobile client with compiled Android release builds (.apk / .aab)",
      "Node.js API + PostgreSQL + Docker Compose + Render deployment config",
    ],
    techStack: [
      "React Native",
      "Expo",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "Docker Compose",
      "Render",
    ],
    keyFeatures: [
      "UPI QR code scanning and 8 major expense/feature categories",
      "Offline-first transaction recording with automatic conflict-safe sync",
      "Real-time budget threshold monitoring and duplicate transaction detection",
      "129 automated tests + production-signed Android APK/AAB artifacts",
    ],
    myContribution:
      "Independently designed and implemented the monorepo architecture, mobile UPI QR workflows, offline sync engine, SQL seed/backup scripts, Docker setup, and 129 automated tests.",
    teamType: "Individual",
    challenges:
      "Ensuring deterministic duplicate detection when reconciling offline-created transactions with server records.",
    status: "Completed",
    githubUrl: "https://github.com/sandyy0007/paytrack",
    highlights: ["UPI QR Scanning", "129 Automated Tests", "Android APK/AAB"],
  },
  {
    id: "flowport",
    title: "Flowport",
    subtitle: "4-Role Full-Stack Escrow Trading Platform",
    category: "Full-Stack",
    featured: true,
    overview:
      "A collaborative full-stack escrow trading platform designed for cross-border/B2B trade workflows, supporting four distinct user roles with document verification and simulated escrow payment milestones.",
    problemStatement:
      "Importers and exporters face trust gaps around shipment documentation, milestone-based fund release, and multi-party auditability.",
    proposedSolution:
      "Built a 4-role escrow workflow platform with dedicated importer/exporter dashboards, document verification states, and milestone-gated payment simulations.",
    architecture: [
      "React.js role-aware frontend with protected dashboard routes",
      "Node.js + Express REST API handling trade state transitions",
      "MongoDB document store for trade records, milestones, and verification logs",
    ],
    techStack: ["React.js", "Node.js", "Express.js", "MongoDB", "REST APIs"],
    keyFeatures: [
      "Four distinct role portals (Importer, Exporter, Verifier, Admin)",
      "Document upload and verification state machine",
      "Simulated escrow payment release tied to verified trade milestones",
    ],
    myContribution:
      "Developed in a 3-member team; contributed to full-stack role dashboards, document verification flows, and simulated escrow payment state transitions.",
    teamType: "Team (3 Members)",
    challenges:
      "Coordinating strict state transitions across 4 user roles so funds cannot be released before document verification.",
    status: "Active Development",
    githubUrl: "https://github.com/sandyy0007",
    highlights: ["4 User Roles", "3-Member Team", "Escrow Workflow"],
  },
  {
    id: "financial-dashboard",
    title: "Financial Dashboard",
    subtitle: "Interactive Analytics & State-Managed Finance UI",
    category: "Systems & Web",
    featured: true,
    overview:
      "A clean, responsive financial analytics dashboard built with React, Zustand, Recharts, and Tailwind CSS v4, focused on crisp visual hierarchy and predictable client state.",
    problemStatement:
      "Financial metrics often overwhelm users when charts, filters, and summary KPIs are not synchronized through a lightweight, predictable state layer.",
    proposedSolution:
      "Implemented a centralized Zustand store driving interactive Recharts visualizations, responsive cards, and fast client-side filtering.",
    architecture: [
      "React component architecture with Tailwind CSS v4",
      "Zustand global state management for filters and active views",
      "Recharts responsive data visualizations deployed on Vercel",
    ],
    techStack: ["React.js", "Zustand", "Recharts", "Tailwind CSS", "JavaScript"],
    keyFeatures: [
      "Interactive time-series and category breakdown charts",
      "Zero-boilerplate Zustand state synchronization",
      "Responsive layout deployed live on Vercel",
    ],
    myContribution:
      "Independently designed UI architecture, Zustand store, and Recharts visualizations.",
    teamType: "Individual",
    challenges:
      "Keeping chart responsiveness and state updates smooth across mobile and desktop viewports.",
    status: "Completed",
    githubUrl: "https://github.com/sandyy0007/financial-dashboard",
    highlights: ["Zustand + Recharts", "Tailwind CSS v4", "Clean UI Architecture"],
  },
  {
    id: "tree-species-classification",
    title: "Tree Species Classification",
    subtitle: "Deep Learning CNN (MobileNetV2) Leaf Classifier",
    category: "AI/ML",
    featured: true,
    overview:
      "An automated computer vision system built during the AICTE / Shell India / Edunet Foundation Skills4Future internship to classify tree species from leaf images.",
    problemStatement:
      "Manual botanical identification for biodiversity conservation and forest management is slow and requires domain expertise.",
    proposedSolution:
      "Trained a transfer-learning CNN leveraging MobileNetV2 to classify species from visual leaf features including shape, venation, and texture.",
    architecture: [
      "Image preprocessing & augmentation pipeline in Python",
      "MobileNetV2 transfer-learning backbone with custom classification head",
      "Lightweight inference suitable for edge/web deployment",
    ],
    techStack: ["Python", "TensorFlow / Keras", "MobileNetV2", "CNN", "Computer Vision"],
    keyFeatures: [
      "Transfer learning with MobileNetV2 for fast convergence",
      "Feature extraction across leaf venation, shape, and texture",
      "Automated inference pipeline for ecological datasets",
    ],
    myContribution:
      "Built the data preprocessing, MobileNetV2 training pipeline, and evaluation scripts during the 4-week AICTE/Edunet Green Skills internship.",
    teamType: "Individual",
    challenges:
      "Handling intra-class leaf variations and lighting differences across field images.",
    status: "Completed",
    githubUrl: "https://github.com/sandyy0007/AICTE-internship",
    highlights: ["MobileNetV2 CNN", "AICTE / Shell / Edunet", "Green Skills AI"],
  },
  {
    id: "loan-eligibility-advisor",
    title: "AI Loan Eligibility Advisor",
    subtitle: "Random Forest Creditworthiness Prediction System",
    category: "AI/ML",
    featured: false,
    overview:
      "An AI-powered loan eligibility advisory system developed during Infosys Springboard Internship 6.0 (B3) to predict applicant approval likelihood.",
    problemStatement:
      "Manual preliminary loan screening is time-consuming and inconsistent across multi-factor applicant profiles.",
    proposedSolution:
      "Built a structured tabular ML pipeline using Pandas preprocessing and a Random Forest classifier, achieving 77.92% accuracy.",
    architecture: [
      "Jupyter/Python feature engineering & missing-value imputation with Pandas",
      "Random Forest classification model with evaluation metrics",
    ],
    techStack: ["Python", "Pandas", "Scikit-learn", "Random Forest", "Jupyter"],
    keyFeatures: [
      "End-to-end data cleaning, encoding, and feature selection",
      "77.92% classification accuracy with Random Forest",
    ],
    myContribution:
      "Developed the preprocessing pipeline, trained and evaluated the Random Forest model, and completed the Infosys Springboard mandatory assignment.",
    teamType: "Individual",
    challenges:
      "Balancing class distributions and handling missing income/credit history fields cleanly.",
    status: "Completed",
    githubUrl: "https://github.com/sandyy0007/Ai_powered_loan_Aliligiblity_advisor",
    highlights: ["77.92% Accuracy", "Infosys Springboard 6.0", "Random Forest"],
  },
  {
    id: "movie-recommendation-system",
    title: "Hybrid Movie Recommendation System",
    subtitle: "TF-IDF Content + Collaborative Filtering + Genre Predictor",
    category: "AI/ML",
    featured: false,
    overview:
      "A Python-based hybrid recommendation engine combining content-based TF-IDF cosine similarity, user-rating collaborative filtering, and plot-based genre prediction.",
    problemStatement:
      "Pure collaborative filtering suffers from cold-start issues, while pure content filtering lacks personalization from user ratings.",
    proposedSolution:
      "Unified TF-IDF similarity, collaborative filtering, and a genre classifier into a hybrid ranking engine exposed via both CLI and web UI.",
    architecture: [
      "TF-IDF vectorizer + cosine similarity matrix for plot/metadata matching",
      "Collaborative filtering module + hybrid ranker + web/CLI interface",
    ],
    techStack: ["Python", "Scikit-learn", "TF-IDF", "NLP", "Collaborative Filtering"],
    keyFeatures: [
      "Hybrid ranking combining content similarity and user ratings",
      "Genre prediction directly from movie plot descriptions",
      "Search by title, genre, or keywords via Web UI and CLI",
    ],
    myContribution:
      "Independently built the NLP vectorization, hybrid scoring logic, genre predictor, and web interface.",
    teamType: "Individual",
    challenges:
      "Tuning hybrid weights so cold-start queries still return relevant recommendations.",
    status: "Completed",
    githubUrl: "https://github.com/sandyy0007/movie_recomand_system",
    highlights: ["Hybrid Ranking", "TF-IDF + Cosine", "Genre Prediction"],
  },
  {
    id: "smart-attendance-qr",
    title: "ABSE Smart Attendance",
    subtitle: "Lightweight Python Meeting Attendance System",
    category: "Systems & Web",
    featured: false,
    overview:
      "A zero-friction Python-based online meeting and classroom attendance system designed to replace manual Google Forms.",
    problemStatement:
      "Collecting attendance in live classes via Google Forms interrupts sessions and invites proxy submissions.",
    proposedSolution:
      "Built a locally hostable Python web utility with one-click startup (`run.bat`) for instant browser-based attendance capture.",
    architecture: [
      "Python local web server with browser-accessible teacher dashboard",
      "QR/session-based check-in workflow without external form dependencies",
    ],
    techStack: ["Python", "HTML/CSS", "QR Workflow"],
    keyFeatures: [
      "One-command local launch for instructors",
      "Eliminates Google Forms dependency during live sessions",
    ],
    myContribution: "Independently built the Python server and attendance workflow.",
    teamType: "Individual",
    challenges: "Making setup effortless for non-technical instructors on Windows laptops.",
    status: "Completed",
    githubUrl: "https://github.com/sandyy0007/attendenceqr",
    highlights: ["Zero Google Forms", "One-Click Launch", "Python"],
  },
];
