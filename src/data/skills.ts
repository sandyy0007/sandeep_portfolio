export interface SkillCategory {
  category: string;
  summary: string;
  items: { name: string; level?: string }[];
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    category: "Programming Languages",
    summary: "Core languages for systems, DSA, backend services, and ML",
    items: [
      { name: "Java", level: "Proficient" },
      { name: "JavaScript", level: "Proficient" },
      { name: "TypeScript", level: "Proficient" },
      { name: "Python", level: "Intermediate" },
      { name: "C", level: "Proficient" },
      { name: "C++", level: "DSA / Learning" },
    ],
  },
  {
    category: "Frontend Development",
    summary: "Modern component architectures, state management, and responsive UI",
    items: [
      { name: "React.js" },
      { name: "Next.js 15" },
      { name: "Tailwind CSS" },
      { name: "HTML5 & CSS3" },
      { name: "Redux Toolkit" },
      { name: "Zustand" },
      { name: "TanStack Query" },
      { name: "Recharts" },
    ],
  },
  {
    category: "Backend Development",
    summary: "RESTful APIs, async services, validation, and authentication",
    items: [
      { name: "Node.js" },
      { name: "Express.js" },
      { name: "FastAPI" },
      { name: "Pydantic v2" },
      { name: "REST APIs" },
      { name: "Prisma ORM" },
      { name: "Motor (Async Mongo)" },
      { name: "Zod" },
    ],
  },
  {
    category: "Databases & Caching",
    summary: "Relational, document, and in-memory data modeling",
    items: [
      { name: "PostgreSQL" },
      { name: "MongoDB" },
      { name: "Redis" },
      { name: "MySQL" },
      { name: "SQLite" },
    ],
  },
  {
    category: "Mobile Development",
    summary: "Cross-platform Android and offline-capable mobile experiences",
    items: [
      { name: "React Native" },
      { name: "Expo" },
      { name: "Capacitor Android" },
      { name: "Offline-First Sync" },
    ],
  },
  {
    category: "AI / Machine Learning",
    summary: "Deep learning, NLP, predictive modeling, and model compression",
    items: [
      { name: "PyTorch" },
      { name: "TensorFlow / Keras" },
      { name: "Scikit-learn" },
      { name: "Pandas & NumPy" },
      { name: "CNN (MobileNetV2)" },
      { name: "Quantization-Aware Training" },
      { name: "TF-IDF & NLP" },
    ],
  },
  {
    category: "Cloud & DevOps",
    summary: "Containerization, cloud compute/storage, and CI/CD deployment",
    items: [
      { name: "AWS EC2" },
      { name: "AWS S3" },
      { name: "Docker" },
      { name: "Linux" },
      { name: "Vercel" },
      { name: "Render" },
    ],
  },
  {
    category: "Developer Tools & Testing",
    summary: "Version control, automated testing, and engineering workflows",
    items: [
      { name: "Git & GitHub" },
      { name: "Vitest" },
      { name: "Playwright" },
      { name: "Docker Compose" },
      { name: "Unity & C#" },
    ],
  },
  {
    category: "Core Computer Science",
    summary: "Foundations applied in systems design and competitive coding",
    items: [
      { name: "Data Structures & Algorithms" },
      { name: "DBMS" },
      { name: "Operating Systems" },
      { name: "Computer Networks" },
      { name: "RBAC & Security" },
    ],
  },
];

export const ENGINEERING_CAPABILITIES = [
  {
    title: "Full-Stack Web & API Architecture",
    details: [
      "Next.js App Router + React 19 + TypeScript frontends",
      "FastAPI & Node.js/Express REST backends with strict Zod/Pydantic validation",
      "Indexed MongoDB & PostgreSQL/Prisma schemas with Redis caching",
    ],
  },
  {
    title: "Mobile & Offline-First Engineering",
    details: [
      "React Native / Expo apps with UPI QR scanning & local persistence",
      "Capacitor Android builds bridging Next.js web apps to native APKs",
      "Automated test suites with Vitest and Playwright",
    ],
  },
  {
    title: "Applied AI/ML & Cloud Deployment",
    details: [
      "Computer vision (MobileNetV2), recommendation engines, and tabular ML",
      "Research in Mixed-Precision QAT and Attention-LSTM cloud-edge scheduling",
      "Dockerized deployments on AWS EC2, S3, Render, and Vercel",
    ],
  },
];
