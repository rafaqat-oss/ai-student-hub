import { hashCode, seeded } from "./utils";

/* ============================================================
   Course Academy — catalog, categories, paths, badges, engines
   ============================================================ */

export interface CatDef { id: string; name: string; short: string; icon: string; c1: string; c2: string }

export const CATEGORIES: CatDef[] = [
  { id: "ai", name: "Artificial Intelligence", short: "AI", icon: "brain", c1: "#4338CA", c2: "#7C3AED" },
  { id: "genai", name: "Generative AI", short: "GenAI", icon: "sparkles", c1: "#7C3AED", c2: "#C026D3" },
  { id: "agentic", name: "Agentic AI", short: "Agents", icon: "bot", c1: "#6D28D9", c2: "#2563EB" },
  { id: "ml", name: "Machine Learning", short: "ML", icon: "cpu", c1: "#0369A1", c2: "#4338CA" },
  { id: "dl", name: "Deep Learning", short: "DL", icon: "network", c1: "#1D4ED8", c2: "#7C3AED" },
  { id: "ds", name: "Data Science", short: "Data Sci", icon: "flask", c1: "#0F766E", c2: "#0EA5E9" },
  { id: "da", name: "Data Analytics", short: "Analytics", icon: "chart", c1: "#0284C7", c2: "#059669" },
  { id: "python", name: "Python", short: "Python", icon: "terminal", c1: "#1D4ED8", c2: "#FACC15" },
  { id: "fullstack", name: "Full-Stack Web Development", short: "Full-Stack", icon: "globe", c1: "#059669", c2: "#0D9488" },
  { id: "frontend", name: "Frontend Development", short: "Frontend", icon: "monitor", c1: "#0EA5E9", c2: "#6366F1" },
  { id: "backend", name: "Backend Development", short: "Backend", icon: "server", c1: "#334155", c2: "#0EA5E9" },
  { id: "mobile", name: "Mobile App Development", short: "Mobile", icon: "phone", c1: "#0891B2", c2: "#2563EB" },
  { id: "cloud", name: "Cloud Computing", short: "Cloud", icon: "cloud", c1: "#F59E0B", c2: "#EA580C" },
  { id: "devops", name: "DevOps", short: "DevOps", icon: "refresh", c1: "#2563EB", c2: "#7C3AED" },
  { id: "security", name: "Cybersecurity", short: "Security", icon: "shield", c1: "#DC2626", c2: "#7F1D1D" },
  { id: "sql", name: "Database & SQL", short: "SQL", icon: "database", c1: "#0369A1", c2: "#0F766E" },
  { id: "se", name: "Software Engineering", short: "SE", icon: "code", c1: "#475569", c2: "#4338CA" },
  { id: "design", name: "UI/UX Design", short: "UI/UX", icon: "pen", c1: "#DB2777", c2: "#7C3AED" },
  { id: "git", name: "Git & GitHub", short: "Git", icon: "git", c1: "#EA580C", c2: "#334155" },
  { id: "automation", name: "Automation", short: "Automation", icon: "zap", c1: "#D97706", c2: "#DC2626" },
  { id: "marketing", name: "Digital Marketing", short: "Marketing", icon: "megaphone", c1: "#E11D48", c2: "#F59E0B" },
  { id: "career", name: "Freelancing & Career", short: "Career", icon: "briefcase", c1: "#059669", c2: "#0369A1" },
  { id: "microsoft", name: "Microsoft Technologies", short: "Microsoft", icon: "grid", c1: "#0EA5E9", c2: "#16A34A" },
  { id: "pm", name: "Project Management", short: "PM", icon: "list", c1: "#7C3AED", c2: "#0891B2" },
  { id: "english", name: "English & Communication", short: "English", icon: "languages", c1: "#0D9488", c2: "#4338CA" },
  { id: "javascript", name: "JavaScript", short: "JS", icon: "terminal", c1: "#FACC15", c2: "#D97706" },
  { id: "typescript", name: "TypeScript", short: "TS", icon: "shield", c1: "#2563EB", c2: "#0EA5E9" },
  { id: "react", name: "React", short: "React", icon: "atom", c1: "#0EA5E9", c2: "#22D3EE" },
  { id: "nextjs", name: "Next.js", short: "Next.js", icon: "globe", c1: "#334155", c2: "#7C3AED" },
  { id: "aws", name: "AWS", short: "AWS", icon: "cloud", c1: "#F59E0B", c2: "#B45309" },
  { id: "azure", name: "Microsoft Azure", short: "Azure", icon: "cloud", c1: "#0EA5E9", c2: "#1D4ED8" },
  { id: "gcp", name: "Google Cloud", short: "GCP", icon: "cloud", c1: "#16A34A", c2: "#0D9488" },
  { id: "docker", name: "Docker", short: "Docker", icon: "box", c1: "#2563EB", c2: "#0284C7" },
  { id: "kubernetes", name: "Kubernetes", short: "K8s", icon: "helm", c1: "#2563EB", c2: "#7C3AED" },
  { id: "ethhack", name: "Ethical Hacking", short: "EthHack", icon: "bug", c1: "#7F1D1D", c2: "#DC2626" },
  { id: "netsec", name: "Network Security", short: "NetSec", icon: "network", c1: "#0F766E", c2: "#334155" },
  { id: "aisec", name: "AI Security", short: "AI Sec", icon: "shield", c1: "#7C3AED", c2: "#DC2626" },
  { id: "databases", name: "Databases", short: "DBs", icon: "database", c1: "#0369A1", c2: "#334155" },
  { id: "sysdesign", name: "System Design", short: "Design", icon: "sitemap", c1: "#475569", c2: "#0EA5E9" },
  { id: "figma", name: "Figma", short: "Figma", icon: "pen", c1: "#DB2777", c2: "#F59E0B" },
];

export const catById = (id: string): CatDef => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

export interface Instructor { id: string; name: string; title: string; bio: string; color: string; students: number; rating: number; courses: number; channel?: string; channelUrl?: string }

export const INSTRUCTORS: Instructor[] = [
  { id: "in-1", name: "Dr. Imran Qureshi", title: "AI Research Lead · ex-DeepMind", bio: "12 years building ML systems at scale. Teaches the why before the how.", color: "#4338CA", students: 48200, rating: 4.9, courses: 6 },
  { id: "in-2", name: "Sarah Mitchell", title: "Senior GenAI Engineer", bio: "Shipped LLM products used by 2M+ people. Obsessed with practical prompting.", color: "#7C3AED", students: 39400, rating: 4.8, courses: 5 },
  { id: "in-3", name: "Ahmed Al-Farsi", title: "Full-Stack Architect", bio: "From HTML to Kubernetes — has taught 30,000 students the complete stack.", color: "#059669", students: 31800, rating: 4.8, courses: 7 },
  { id: "in-4", name: "Prof. Elena Volkov", title: "Data Science · TU Berlin", bio: "Makes statistics click with stories, not symbols.", color: "#0284C7", students: 27600, rating: 4.7, courses: 4 },
  { id: "in-5", name: "Marcus Chen", title: "Staff Security Engineer", bio: "Former red-teamer. Now teaches defenders how attackers think.", color: "#DC2626", students: 22900, rating: 4.9, courses: 5 },
  { id: "in-6", name: "Ayesha Khan", title: "Cloud & DevOps Consultant", bio: "AWS/Azure certified architect; automates everything twice.", color: "#D97706", students: 19800, rating: 4.7, courses: 6 },
  { id: "in-7", name: "Diego Ramírez", title: "Mobile Lead · Flutter GDE", bio: "Google Developer Expert. 40+ apps shipped, zero tolerance for janky UI.", color: "#0891B2", students: 17500, rating: 4.8, courses: 3 },
  { id: "in-8", name: "Hannah Lee", title: "Product Designer · ex-Figma", bio: "Design systems nerd. Believes great UX is measurable.", color: "#DB2777", students: 15200, rating: 4.8, courses: 3 },
  { id: "in-9", name: "freeCodeCamp.org", title: "Open-source learning community", bio: "Learn to code — free. Thousands of hours of full courses taught by industry experts, funded by donors.", color: "#0a0a23", students: 9500000, rating: 4.9, courses: 14, channel: "freeCodeCamp.org", channelUrl: "https://www.youtube.com/@freecodecamp" },
  { id: "in-10", name: "3Blue1Brown", title: "Visual mathematics · Grant Sanderson", bio: "Animations that build genuine intuition for neural networks, linear algebra and calculus.", color: "#1b2a4a", students: 6200000, rating: 5.0, courses: 1, channel: "3Blue1Brown", channelUrl: "https://www.youtube.com/@3blue1brown" },
];

export const instructorById = (id: string): Instructor => INSTRUCTORS.find((i) => i.id === id) ?? INSTRUCTORS[0];

/* ---------------- lesson / course models ---------------- */

export interface Lesson { id: string; title: string; minutes: number; preview?: boolean; points: string[]; yt?: string; ytCh?: string; transcript?: string }
export interface Module { id: string; title: string; lessons: Lesson[] }
export interface CatalogCourse {
  id: string; title: string; code: string; category: string; level: "Beginner" | "Intermediate" | "Advanced";
  price: number; rating: number; ratingCount: number; students: number; hours: number;
  tags: string[]; skills: string[]; about: string; learn: string[]; requirements: string[];
  faqs: { q: string; a: string }[]; instructorId: string; createdAt: string; baseHeat: number;
  modules: Module[];
}

const now = Date.now();
const daysAgo = (n: number) => new Date(now - n * 86400000).toISOString();

const POINT_TEMPLATES: Array<(t: string, c: string) => string> = [
  (t, c) => `What ${t.toLowerCase()} actually solves in ${c} — start from the problem, not the tool.`,
  (t, c) => `The core building blocks of ${t.toLowerCase()} and how they connect to the rest of ${c}.`,
  (t, c) => `A worked example: applying ${t.toLowerCase()} step by step on a realistic scenario.`,
  (t, c) => `Common mistakes beginners make with ${t.toLowerCase()} — and the fixes that stick.`,
  (t, c) => `Mental models: how experts reason about ${t.toLowerCase()} differently from novices.`,
  (t, c) => `When NOT to use ${t.toLowerCase()}: trade-offs, limits and alternatives in ${c}.`,
];

function pointsFor(lessonTitle: string, courseTitle: string): string[] {
  const h = Math.abs(hashCode(lessonTitle + courseTitle));
  const out: string[] = [];
  for (let i = 0; i < 4; i++) out.push(POINT_TEMPLATES[(h + i) % POINT_TEMPLATES.length](lessonTitle, courseTitle));
  return out;
}

/** Module helper — keeps the data readable and bracket-safe. */
const M = (title: string, ...lessons: string[]): [string, string[]] => [title, lessons];

interface CourseSpec {
  id: string; title: string; code: string; cat: string; level: CatalogCourse["level"]; price: number;
  rating: number; rc: number; students: number; hours: number; heat: number; instructor: string; age: number;
  tags: string[]; skills: string[]; modules: [string, string[]][];
  /** YouTube video attached to the first lesson (real, verified ID) + channel name */
  yt?: string; ytCh?: string; transcript?: string;
}

function mk(s: CourseSpec): CatalogCourse {
  const about = `A hands-on, project-driven course on ${s.title.toLowerCase()}. You'll build real artifacts in every module — not just watch slides — and finish with a portfolio-ready project, graded quizzes and a shareable certificate.`;
  const learn = s.skills.slice(0, 8).map((k) => `${k} — applied in guided exercises and the final project`);
  const requirements = s.level === "Beginner"
    ? ["No prior experience needed — we start from zero", "A laptop with internet access", "3–4 hours per week for 4 weeks"]
    : [`Solid basics of ${s.skills[0] ?? "the fundamentals"}`, "Comfort with a code editor or the course's main tool", "2–3 hours per week for practice"];
  const faqs = [
    { q: "Is there a certificate?", a: "Yes — pass the final assessment (70%+) and a verified certificate with a unique ID is issued instantly." },
    { q: "Can I learn at my own pace?", a: "Absolutely. Progress is saved per lesson, so you can resume exactly where you left off on any device." },
    { q: "What if I get stuck?", a: "Every lesson has an AI assistant that can explain, summarize, give examples or quiz you on that exact lesson." },
  ];
  const modules: Module[] = s.modules.map(([mt, lessons], mi) => ({
    id: `${s.id}-m${mi}`,
    title: mt,
    lessons: lessons.map((lt, li) => ({
      id: `${s.id}-m${mi}-l${li}`,
      title: lt,
      minutes: 6 + (Math.abs(hashCode(lt)) % 9),
      preview: mi === 0 && li === 0,
      points: pointsFor(lt, s.title),
      ...(mi === 0 && li === 0 && s.yt ? { yt: s.yt, ytCh: s.ytCh, transcript: s.transcript ?? `In this opening lesson of ${s.title}, we set up the full mental map for the course.\n\nWe start from the problem ${s.title.toLowerCase()} solves, define the core vocabulary, and walk through a complete worked example end-to-end.\n\nKey takeaways: the building blocks and how they connect, the most common beginner mistakes and their fixes, and a preview of the capstone project you will build by the end of the course.` } : {}),
    })),
  }));
  return {
    id: s.id, title: s.title, code: s.code, category: s.cat, level: s.level, price: s.price,
    rating: s.rating, ratingCount: s.rc, students: s.students, hours: s.hours, tags: s.tags, skills: s.skills,
    about, learn, requirements, faqs, instructorId: s.instructor, createdAt: daysAgo(s.age), baseHeat: s.heat, modules,
  };
}

/* ---------------- the catalog ---------------- */

export const CATALOG: CatalogCourse[] = [
  mk({ id: "ai-fund", title: "AI Fundamentals", code: "AI101", cat: "ai", level: "Beginner", price: 0, rating: 4.9, rc: 3120, students: 28400, hours: 6, heat: 98, instructor: "in-1", age: 40, tags: ["AI", "ML basics", "trending"], skills: ["What AI is (and isn't)", "ML vs rules-based systems", "Training & inference", "Datasets & labels", "Model evaluation", "Ethics & bias", "AI project lifecycle", "Careers in AI"], modules: [M("Foundations", "Welcome & the AI landscape", "How machines learn from data", "Key vocabulary crash course"), M("Core concepts", "Supervised vs unsupervised learning", "Training, validation & testing", "Reading a confusion matrix"), M("In the real world", "Where AI wins — and where it fails", "Ethics, bias & responsible AI", "Capstone: evaluate an AI product")] }),
  mk({ id: "genai-fund", title: "Generative AI Fundamentals", code: "GEN101", cat: "genai", level: "Beginner", price: 0, rating: 4.8, rc: 2840, students: 24900, hours: 5, heat: 97, instructor: "in-2", age: 30, tags: ["GenAI", "LLMs", "trending"], skills: ["How generative models work", "Tokens & context windows", "Text, image & multimodal models", "Hallucinations & grounding", "Practical use cases", "Cost & latency trade-offs"], modules: [M("The generative shift", "From classification to generation", "Tokens, embeddings & context", "A tour of modern GenAI models"), M("Using GenAI well", "Writing your first prompts", "Hallucinations: why & how to reduce them", "Grounding with your own data"), M("Building with GenAI", "Use-case discovery workshop", "Evaluating output quality", "Capstone: GenAI workflow design")] }),
  mk({ id: "prompt-eng", title: "Prompt Engineering", code: "GEN201", cat: "genai", level: "Beginner", price: 49, rating: 4.9, rc: 2210, students: 19800, hours: 4, heat: 96, instructor: "in-2", age: 25, tags: ["prompting", "LLMs", "trending"], skills: ["Zero/few-shot prompting", "Chain-of-thought", "System & role prompts", "Structured outputs (JSON)", "Prompt testing & iteration", "Avoiding prompt injection"], modules: [M("Prompting foundations", "Anatomy of a great prompt", "Few-shot examples that work", "System prompts & personas"), M("Advanced techniques", "Chain-of-thought & reasoning", "Forcing structured JSON output", "Temperature, top-p & determinism"), M("Production prompting", "Building a prompt test suite", "Prompt injection defense", "Capstone: prompt library for a team")] }),
  mk({ id: "llm", title: "Large Language Models (LLMs)", code: "AI301", cat: "ai", level: "Intermediate", price: 79, rating: 4.8, rc: 1730, students: 14200, hours: 8, heat: 94, instructor: "in-1", age: 35, tags: ["LLM", "transformers", "trending"], skills: ["Transformer architecture", "Attention mechanism", "Pretraining & fine-tuning", "RLHF & alignment", "Inference optimization", "Tokenizers", "Model comparison"], modules: [M("Inside the model", "Transformers, explained visually", "Attention is all you need — really", "Tokenizers & embeddings"), M("Training pipelines", "Pretraining at scale", "SFT & RLHF alignment", "Fine-tuning vs prompting"), M("Running LLMs", "Inference: latency & cost", "Quantization & distillation", "Capstone: compare 3 LLMs on a task")] }),
  mk({ id: "rag", title: "RAG Applications", code: "AI401", cat: "ai", level: "Advanced", price: 99, rating: 4.9, rc: 1240, students: 9800, hours: 9, heat: 93, instructor: "in-1", age: 20, tags: ["RAG", "vector DB", "trending"], skills: ["Retrieval-augmented generation", "Vector databases", "Chunking strategies", "Embedding models", "Hybrid search", "Reranking", "Evaluation (faithfulness)", "Production RAG patterns"], modules: [M("Retrieval foundations", "Why RAG beats fine-tuning (often)", "Embeddings & vector search", "Chunking: the make-or-break step"), M("Building RAG", "Your first retrieval pipeline", "Hybrid search + reranking", "Citations & grounding UX"), M("Production RAG", "Evaluating faithfulness & recall", "Caching, cost & latency", "Capstone: docs assistant end-to-end")] }),
  mk({ id: "ai-agents", title: "AI Agents", code: "AGT201", cat: "agentic", level: "Intermediate", price: 89, rating: 4.8, rc: 1510, students: 11600, hours: 7, heat: 95, instructor: "in-2", age: 18, tags: ["agents", "tools", "trending"], skills: ["Agent architecture", "Tool use & function calling", "Planning & reflection", "Memory systems", "Guardrails & safety", "Evaluating agents"], modules: [M("Agents 101", "Chatbot vs agent: the loop", "Tool use & function calling", "Designing agent instructions"), M("Reliable agents", "Planning, reflection & self-critique", "Memory: short, long & episodic", "Guardrails that actually work"), M("Shipping agents", "Tracing & observability", "Cost control & rate limits", "Capstone: research agent")] }),
  mk({ id: "multi-agent", title: "Agentic AI: Multi-Agent Systems", code: "AGT401", cat: "agentic", level: "Advanced", price: 119, rating: 4.7, rc: 640, students: 4800, hours: 10, heat: 88, instructor: "in-1", age: 12, tags: ["multi-agent", "orchestration"], skills: ["Agent orchestration", "Roles & delegation", "Communication protocols", "Supervisor patterns", "Swarm vs hierarchical", "Failure recovery"], modules: [M("Multi-agent patterns", "Why one agent isn't enough", "Supervisor vs peer-to-peer", "Message passing & state"), M("Orchestration", "Task decomposition strategies", "Human-in-the-loop checkpoints", "Recovery from agent failure"), M("At scale", "Observability for agent teams", "Cost & token budgets", "Capstone: 4-agent newsroom")] }),
  mk({ id: "ai-automation", title: "AI Automation", code: "AUT301", cat: "automation", level: "Intermediate", price: 69, rating: 4.7, rc: 980, students: 8200, hours: 6, heat: 85, instructor: "in-6", age: 22, tags: ["automation", "no-code", "workflows"], skills: ["Workflow mapping", "Triggers & actions", "AI steps in pipelines", "Webhooks & APIs", "Error handling", "Zapier/Make/n8n patterns"], modules: [M("Automation thinking", "Finding the 20% of work worth automating", "Triggers, actions & conditions", "Mapping a workflow end-to-end"), M("AI-powered flows", "Adding LLM steps to pipelines", "Webhooks & API connectors", "Handling failures gracefully"), M("Portfolio automations", "Email triage bot", "Report generator", "Capstone: automate a real process")] }),
  mk({ id: "ai-safety", title: "AI Evaluation & Safety", code: "AI501", cat: "ai", level: "Advanced", price: 109, rating: 4.8, rc: 410, students: 3200, hours: 8, heat: 78, instructor: "in-1", age: 15, tags: ["evals", "safety", "alignment"], skills: ["Eval design", "Red teaming", "Jailbreak taxonomy", "Bias measurement", "Guardrail layers", "Model cards & reporting"], modules: [M("Evaluation", "Why vibes-based testing fails", "Building an eval dataset", "LLM-as-judge: promises & traps"), M("Safety", "Jailbreaks & prompt attacks", "Bias & fairness metrics", "Layered guardrail design"), M("Governance", "Model cards & incident reports", "Regulation landscape (EU AI Act)", "Capstone: safety review of an app")] }),
  mk({ id: "ai-appdev", title: "AI Application Development", code: "AI350", cat: "ai", level: "Intermediate", price: 89, rating: 4.7, rc: 1105, students: 9100, hours: 9, heat: 87, instructor: "in-3", age: 28, tags: ["LLM apps", "APIs", "streaming"], skills: ["LLM API integration", "Streaming UX", "Context management", "Caching & retries", "Observability", "Deploying AI features"], modules: [M("LLM APIs", "Your first completion call", "Streaming & token budgets", "Structured outputs in production"), M("App patterns", "Chat UX that feels instant", "Context windows & summarization", "Caching, retries & fallbacks"), M("Ship it", "Observability & tracing", "Prompt versioning", "Capstone: AI feature in a real app")] }),
  mk({ id: "python", title: "Python Programming", code: "PY101", cat: "python", level: "Beginner", price: 0, rating: 4.9, rc: 5210, students: 41200, hours: 10, heat: 96, instructor: "in-3", age: 90, tags: ["python", "programming", "trending"], skills: ["Variables & types", "Control flow", "Functions", "Lists, dicts & sets", "File handling", "Error handling", "OOP basics", "Virtual environments"], modules: [M("First steps", "Installing Python & your editor", "Variables, types & print", "Conditionals & loops"), M("Data & functions", "Lists, tuples & dictionaries", "Writing clean functions", "Modules & imports"), M("Real programs", "Files & CSV data", "Errors & exceptions", "OOP: classes in practice", "Capstone: CLI budget tracker")] }),
  mk({ id: "adv-python", title: "Advanced Python", code: "PY301", cat: "python", level: "Intermediate", price: 59, rating: 4.8, rc: 1820, students: 12700, hours: 8, heat: 82, instructor: "in-3", age: 70, tags: ["python", "decorators", "async"], skills: ["Decorators & closures", "Generators & iterators", "Type hints", "Async/await", "Packaging", "Testing with pytest", "Performance profiling"], modules: [M("Pythonic power", "Closures & decorators", "Generators & comprehensions", "Type hints that help"), M("Concurrency", "Async/await from scratch", "Tasks, queues & timeouts", "When async is the wrong tool"), M("Professional code", "Testing with pytest", "Packaging & publishing", "Capstone: async web scraper")] }),
  mk({ id: "js", title: "JavaScript Essentials", code: "JS101", cat: "frontend", level: "Beginner", price: 0, rating: 4.8, rc: 4470, students: 35600, hours: 9, heat: 90, instructor: "in-3", age: 85, tags: ["javascript", "web", "trending"], skills: ["Syntax & types", "DOM manipulation", "Events", "ES6+ features", "Async & promises", "Fetch & APIs", "Debugging"], modules: [M("The language", "Values, variables & operators", "Functions & scope", "Arrays & objects in depth"), M("The browser", "DOM selection & manipulation", "Events & forms", "Fetch: talking to APIs"), M("Modern JS", "Promises & async/await", "Modules & tooling", "Capstone: interactive dashboard")] }),
  mk({ id: "ts", title: "TypeScript", code: "TS201", cat: "frontend", level: "Intermediate", price: 49, rating: 4.8, rc: 2015, students: 16300, hours: 6, heat: 84, instructor: "in-3", age: 60, tags: ["typescript", "types"], skills: ["Type system basics", "Interfaces & generics", "Narrowing", "Utility types", "Strict mode", "Migrating JS projects"], modules: [M("Thinking in types", "Why types change how you code", "Primitives, arrays & objects", "Interfaces vs type aliases"), M("The advanced toolkit", "Generics that stay readable", "Narrowing & type guards", "Utility types cheat-sheet"), M("In production", "Strict mode survival guide", "Typing APIs & JSON", "Capstone: migrate a JS app")] }),
  mk({ id: "dsa", title: "Data Structures & Algorithms", code: "CS250", cat: "se", level: "Intermediate", price: 79, rating: 4.9, rc: 3380, students: 26800, hours: 12, heat: 92, instructor: "in-4", age: 75, tags: ["DSA", "interviews", "trending"], skills: ["Big-O analysis", "Arrays & linked lists", "Stacks & queues", "Trees & BSTs", "Heaps", "Hash tables", "Graphs & BFS/DFS", "Dynamic programming"], modules: [M("Complexity", "Big-O without tears", "Space vs time trade-offs", "Analyzing real code"), M("Linear structures", "Arrays vs linked lists", "Stacks, queues & deques", "Hash tables & collisions"), M("Trees & graphs", "BSTs, heaps & balancing", "BFS, DFS & shortest paths", "Intro to dynamic programming", "Capstone: interview problem set")] }),
  mk({ id: "htmlcss", title: "HTML & CSS Mastery", code: "FE101", cat: "frontend", level: "Beginner", price: 0, rating: 4.7, rc: 3920, students: 30100, hours: 8, heat: 80, instructor: "in-8", age: 95, tags: ["html", "css", "responsive"], skills: ["Semantic HTML", "Selectors & specificity", "Flexbox", "Grid", "Responsive design", "Animations", "Accessibility basics"], modules: [M("Structure", "Semantic HTML that means something", "Forms, media & links", "Accessibility from day one"), M("Style", "Selectors, cascade & specificity", "The box model, done right", "Colors, type & spacing systems"), M("Layout", "Flexbox deep dive", "CSS Grid layouts", "Responsive without frameworks", "Capstone: portfolio site")] }),
  mk({ id: "react", title: "React.js", code: "FE301", cat: "frontend", level: "Intermediate", price: 69, rating: 4.9, rc: 2910, students: 22400, hours: 11, heat: 93, instructor: "in-3", age: 55, tags: ["react", "hooks", "trending"], skills: ["Components & JSX", "Props & state", "Hooks in depth", "Effects & data fetching", "Forms", "React Router", "State management", "Performance"], modules: [M("React mental model", "Components, JSX & props", "State & the render cycle", "Events & controlled inputs"), M("Hooks mastery", "useState/useEffect patterns", "Custom hooks", "Data fetching & caching"), M("Real apps", "Routing & layouts", "Global state strategies", "Performance: memo & profiling", "Capstone: full SPA")] }),
  mk({ id: "nextjs", title: "Next.js", code: "FE401", cat: "fullstack", level: "Intermediate", price: 79, rating: 4.8, rc: 1610, students: 12900, hours: 9, heat: 86, instructor: "in-3", age: 40, tags: ["nextjs", "ssr", "app router"], skills: ["App Router", "Server components", "Data fetching", "Server actions", "Auth patterns", "SEO & metadata", "Deployment"], modules: [M("App Router", "Pages, layouts & templates", "Server vs client components", "Routing & navigation"), M("Data & mutations", "Fetching in server components", "Server actions & forms", "Caching & revalidation"), M("Production", "Auth & middleware", "SEO, metadata & OG images", "Capstone: deploy a SaaS shell")] }),
  mk({ id: "node", title: "Node.js & REST APIs", code: "BE201", cat: "backend", level: "Intermediate", price: 69, rating: 4.7, rc: 2210, students: 17800, hours: 10, heat: 83, instructor: "in-3", age: 65, tags: ["node", "express", "api"], skills: ["Event loop", "Express routing", "Middleware", "Validation", "Auth with JWT", "Databases & ORMs", "Error handling", "API design"], modules: [M("Node foundations", "The event loop, visualized", "Modules & npm", "Async patterns & streams"), M("REST APIs", "Express routing & middleware", "Validation & error handling", "Auth: sessions vs JWT"), M("Data & scale", "Postgres & ORMs", "Caching & rate limiting", "Capstone: production REST API")] }),
  mk({ id: "fullstack-boot", title: "Full-Stack Development Bootcamp", code: "FS501", cat: "fullstack", level: "Beginner", price: 149, rating: 4.8, rc: 1980, students: 15600, hours: 20, heat: 89, instructor: "in-3", age: 50, tags: ["full-stack", "bootcamp", "project"], skills: ["HTML/CSS/JS refresh", "React", "Node & Express", "PostgreSQL", "Auth", "Deployment", "Git workflows"], modules: [M("Frontend base", "HTML, CSS & JS refresh", "React essentials", "Styling systems"), M("Backend base", "Node & Express", "PostgreSQL & data modeling", "Auth & security basics"), M("Ship it", "Connecting the stack", "Testing & CI basics", "Deployment to the cloud", "Capstone: full-stack app")] }),
  mk({ id: "sql", title: "SQL & PostgreSQL", code: "DB101", cat: "sql", level: "Beginner", price: 0, rating: 4.9, rc: 4120, students: 33500, hours: 7, heat: 91, instructor: "in-4", age: 80, tags: ["sql", "postgres", "trending"], skills: ["SELECT & filtering", "Joins", "Aggregation", "Schema design", "Indexes", "Transactions", "CTEs & window functions"], modules: [M("Querying", "SELECT, WHERE & ORDER BY", "Joins: the one diagram you need", "GROUP BY & aggregation"), M("Designing", "Schema design & normalization", "Keys, constraints & indexes", "Transactions & ACID"), M("Advanced SQL", "CTEs & subqueries", "Window functions", "Capstone: analytics queries on real data")] }),
  mk({ id: "mongodb", title: "MongoDB", code: "DB301", cat: "sql", level: "Intermediate", price: 59, rating: 4.6, rc: 910, students: 7400, hours: 6, heat: 68, instructor: "in-4", age: 55, tags: ["nosql", "mongodb", "atlas"], skills: ["Document model", "CRUD operations", "Aggregation pipeline", "Indexes", "Atlas & deployment", "Data modeling patterns"], modules: [M("Documents", "SQL vs document thinking", "CRUD in the shell", "Modeling embedded vs referenced"), M("Power queries", "The aggregation pipeline", "Indexes & explain plans", "Atlas: clusters & backups"), M("In apps", "Drivers & ODMs", "Transactions in Mongo", "Capstone: event logging system")] }),
  mk({ id: "excel-da", title: "Excel for Data Analysis", code: "DA101", cat: "da", level: "Beginner", price: 0, rating: 4.7, rc: 3240, students: 27800, hours: 6, heat: 79, instructor: "in-4", age: 88, tags: ["excel", "analytics", "pivot"], skills: ["Formulas & functions", "XLOOKUP", "Pivot tables", "Charts", "Data cleaning", "What-if analysis"], modules: [M("Foundations", "Tables, references & formulas", "XLOOKUP & friends", "Cleaning messy data"), M("Analysis", "Pivot tables that answer questions", "Slicers & dashboards", "Charts that don't lie"), M("Decision tools", "What-if & scenarios", "Automation with macros (safely)", "Capstone: sales dashboard")] }),
  mk({ id: "powerbi", title: "Power BI", code: "DA301", cat: "da", level: "Intermediate", price: 69, rating: 4.7, rc: 1420, students: 11200, hours: 8, heat: 76, instructor: "in-4", age: 48, tags: ["power bi", "dashboards", "dax"], skills: ["Data modeling", "Power Query", "DAX measures", "Visualizations", "Dashboards", "Row-level security"], modules: [M("Modeling", "Get & transform with Power Query", "Star schemas & relationships", "Your data model, reviewed"), M("DAX", "Measures vs columns", "Time intelligence", "CALCULATE, demystified"), M("Storytelling", "Visuals & interactivity", "Dashboards & publishing", "Capstone: executive dashboard")] }),
  mk({ id: "py-ds", title: "Python for Data Science", code: "DS201", cat: "ds", level: "Intermediate", price: 79, rating: 4.8, rc: 2610, students: 20900, hours: 12, heat: 88, instructor: "in-4", age: 68, tags: ["pandas", "numpy", "jupyter"], skills: ["NumPy arrays", "Pandas dataframes", "Data cleaning", "Exploratory analysis", "Matplotlib & Seaborn", "Feature engineering", "Jupyter workflows"], modules: [M("The toolkit", "NumPy thinking", "Pandas dataframes A–Z", "Reading & joining messy data"), M("Analysis", "Cleaning & imputation", "Exploratory data analysis", "Visualization with Seaborn"), M("Projects", "Feature engineering", "Time series basics", "Capstone: end-to-end EDA")] }),
  mk({ id: "stats", title: "Statistics for Data Science", code: "DS150", cat: "ds", level: "Beginner", price: 59, rating: 4.7, rc: 1830, students: 14600, hours: 9, heat: 74, instructor: "in-4", age: 72, tags: ["statistics", "probability"], skills: ["Descriptive statistics", "Probability", "Distributions", "Hypothesis testing", "Confidence intervals", "Regression", "A/B testing"], modules: [M("Describing data", "Mean, median & when each lies", "Variance & standard deviation", "Visualizing distributions"), M("Inference", "Probability & Bayes' rule", "Hypothesis tests without tears", "Confidence intervals"), M("Modeling", "Linear regression", "Correlation vs causation", "Capstone: A/B test analysis")] }),
  mk({ id: "ml", title: "Machine Learning", code: "ML301", cat: "ml", level: "Intermediate", price: 99, rating: 4.9, rc: 2920, students: 19700, hours: 14, heat: 94, instructor: "in-1", age: 62, tags: ["scikit-learn", "models", "trending"], skills: ["Train/test discipline", "Linear & logistic regression", "Trees & ensembles", "Cross-validation", "Feature scaling", "Metrics that matter", "Model selection", "MLE workflow"], modules: [M("ML discipline", "The train/test contract", "Bias, variance & overfitting", "Cross-validation done right"), M("Models", "Regression & classification", "Trees, forests & boosting", "Clustering & dimensionality"), M("Practice", "Feature engineering pipelines", "Metrics: precision/recall/ROC", "Model selection & tuning", "Capstone: Kaggle-style project")] }),
  mk({ id: "dl", title: "Deep Learning", code: "ML501", cat: "dl", level: "Advanced", price: 129, rating: 4.8, rc: 1310, students: 8900, hours: 16, heat: 85, instructor: "in-1", age: 58, tags: ["pytorch", "neural nets", "cnn"], skills: ["Neural network basics", "Backpropagation", "PyTorch", "CNNs", "Regularization", "Transfer learning", "Training diagnostics"], modules: [M("Neural foundations", "Neurons, layers & activations", "Loss & backpropagation", "Your first PyTorch loop"), M("Architectures", "CNNs for vision", "Sequence models & attention", "Transfer learning in practice"), M("Training well", "Regularization & dropout", "Learning-rate schedules", "Capstone: image classifier")] }),
  mk({ id: "aws", title: "AWS Fundamentals", code: "CLD101", cat: "cloud", level: "Beginner", price: 79, rating: 4.7, rc: 2110, students: 16800, hours: 10, heat: 84, instructor: "in-6", age: 52, tags: ["aws", "ec2", "s3", "certification"], skills: ["IAM & security", "EC2 & compute", "S3 & storage", "VPC networking", "RDS databases", "CloudWatch", "Cost management"], modules: [M("Cloud thinking", "Why cloud & the shared model", "IAM: users, roles, policies", "Regions, AZs & edge"), M("Core services", "EC2 & auto scaling", "S3 & storage classes", "VPC networking basics"), M("Operate", "RDS & DynamoDB", "Monitoring with CloudWatch", "Capstone: 3-tier architecture")] }),
  mk({ id: "azure", title: "Microsoft Azure Fundamentals", code: "MS201", cat: "microsoft", level: "Beginner", price: 79, rating: 4.6, rc: 1240, students: 9800, hours: 9, heat: 72, instructor: "in-6", age: 45, tags: ["azure", "az-900", "microsoft"], skills: ["Azure architecture", "Entra ID", "VMs & App Service", "Azure SQL", "Storage accounts", "Cost management", "AZ-900 prep"], modules: [M("Azure basics", "Cloud concepts & Azure regions", "Entra ID & RBAC", "Subscriptions & billing"), M("Services", "VMs, App Service & containers", "Azure SQL & Cosmos DB", "Storage & CDN"), M("Cert prep", "AZ-900 exam walkthrough", "Practice questions", "Capstone: architecture diagram")] }),
  mk({ id: "gcp", title: "Google Cloud Fundamentals", code: "CLD150", cat: "cloud", level: "Beginner", price: 79, rating: 4.6, rc: 860, students: 6900, hours: 8, heat: 66, instructor: "in-6", age: 42, tags: ["gcp", "bigquery"], skills: ["GCP architecture", "Compute Engine", "Cloud Storage", "BigQuery", "IAM", "Networking"], modules: [M("GCP foundations", "Projects, IAM & billing", "Compute Engine & Cloud Run", "Cloud Storage patterns"), M("Data & net", "BigQuery basics", "VPC & load balancing", "Capstone: data pipeline")] }),
  mk({ id: "docker-k8s", title: "Docker & Kubernetes", code: "DO301", cat: "devops", level: "Intermediate", price: 89, rating: 4.8, rc: 1720, students: 13400, hours: 11, heat: 87, instructor: "in-6", age: 47, tags: ["docker", "kubernetes", "containers", "trending"], skills: ["Containers vs VMs", "Dockerfiles", "Images & registries", "Compose", "Pods & deployments", "Services & ingress", "Helm basics"], modules: [M("Docker", "Why containers win", "Writing great Dockerfiles", "Compose for local dev"), M("Kubernetes", "Pods, deployments & replicas", "Services, ingress & DNS", "Config, secrets & health checks"), M("Operating", "Helm & rolling updates", "Observability & logs", "Capstone: deploy a microservice")] }),
  mk({ id: "terraform-cicd", title: "Terraform & CI/CD", code: "DO401", cat: "devops", level: "Advanced", price: 99, rating: 4.7, rc: 720, students: 5600, hours: 9, heat: 73, instructor: "in-6", age: 30, tags: ["iac", "terraform", "github actions"], skills: ["Infrastructure as code", "Terraform state", "Modules", "GitHub Actions", "Pipelines", "Secrets management", "Blue-green deploys"], modules: [M("IaC", "Why infrastructure as code", "Terraform resources & state", "Modules & workspaces"), M("Pipelines", "GitHub Actions from zero", "Test, build, deploy stages", "Secrets & environments"), M("Reliability", "Blue-green & canary deploys", "Rollbacks that work", "Capstone: full pipeline")] }),
  mk({ id: "cyber-fund", title: "Cybersecurity Fundamentals", code: "SEC101", cat: "security", level: "Beginner", price: 0, rating: 4.9, rc: 3610, students: 29800, hours: 8, heat: 92, instructor: "in-5", age: 57, tags: ["security", "networking", "trending"], skills: ["CIA triad", "Threat landscape", "Networking for security", "Authentication", "Encryption basics", "Phishing & social engineering", "Security hygiene", "Careers in security"], modules: [M("The landscape", "CIA triad & threat models", "Attackers: motives & methods", "Social engineering & phishing"), M("Defenses", "Networking through an attacker's eyes", "Authentication & passwords", "Encryption, hashing & PKI"), M("Practice", "Securing your own devices", "Intro to SIEM & logs", "Capstone: home security audit")] }),
  mk({ id: "eth-hacking", title: "Ethical Hacking", code: "SEC301", cat: "security", level: "Intermediate", price: 109, rating: 4.8, rc: 1980, students: 15900, hours: 14, heat: 89, instructor: "in-5", age: 50, tags: ["pentesting", "kali", "recon"], skills: ["Reconnaissance", "Scanning & enumeration", "Exploitation basics", "Web attacks", "Privilege escalation", "Report writing", "Legal & ethics"], modules: [M("Methodology", "Rules of engagement & law", "Recon: OSINT & footprinting", "Scanning with Nmap"), M("Attacks", "Web app attacks (OWASP)", "Password attacks", "Privilege escalation paths"), M("Professional work", "Post-exploitation & pivoting", "Writing reports clients read", "Capstone: lab pentest report")] }),
  mk({ id: "web-sec", title: "Web Application Security & OWASP Top 10", code: "SEC350", cat: "security", level: "Intermediate", price: 89, rating: 4.8, rc: 1120, students: 8700, hours: 9, heat: 81, instructor: "in-5", age: 33, tags: ["owasp", "web security", "burp"], skills: ["Injection", "Broken auth", "XSS", "CSRF", "SSRF", "Secure headers", "Dependency risk", "Burp Suite"], modules: [M("OWASP deep dive", "Injection & input handling", "Auth failures & session attacks", "XSS & CSRF in practice"), M("Modern risks", "SSRF & deserialization", "Dependencies & supply chain", "Security headers & CSP"), M("Testing", "Burp Suite workflow", "Automated vs manual testing", "Capstone: vulnerable app assessment")] }),
  mk({ id: "soc", title: "SOC Analyst & Incident Response", code: "SEC401", cat: "security", level: "Intermediate", price: 99, rating: 4.7, rc: 840, students: 6500, hours: 10, heat: 77, instructor: "in-5", age: 27, tags: ["soc", "siem", "ir", "forensics"], skills: ["SIEM & log analysis", "Alert triage", "Playbooks", "Containment", "Digital forensics basics", "Threat intel", "Post-incident review"], modules: [M("The SOC", "SOC tiers & tooling", "Reading logs like an analyst", "Triage: signal vs noise"), M("Incidents", "Playbooks & containment", "Forensics: evidence that holds up", "Threat intelligence feeds"), M("Mastery", "Hunting basics", "Post-incident reviews", "Capstone: simulate & respond")] }),
  mk({ id: "flutter", title: "Flutter & Dart", code: "MOB201", cat: "mobile", level: "Beginner", price: 79, rating: 4.8, rc: 1620, students: 12800, hours: 12, heat: 82, instructor: "in-7", age: 44, tags: ["flutter", "dart", "mobile"], skills: ["Dart language", "Widget tree", "State management", "Navigation", "REST integration", "Firebase", "Animations", "App store release"], modules: [M("Dart & widgets", "Dart in one module", "The widget tree mindset", "Layouts that adapt"), M("Real apps", "State management patterns", "Navigation & routing", "APIs & persistence"), M("Polish & ship", "Animations & theming", "Firebase auth & Firestore", "Capstone: publish an app")] }),
  mk({ id: "react-native", title: "React Native", code: "MOB301", cat: "mobile", level: "Intermediate", price: 89, rating: 4.6, rc: 780, students: 6100, hours: 10, heat: 64, instructor: "in-7", age: 38, tags: ["react native", "expo"], skills: ["Expo workflow", "Core components", "Navigation", "Native modules", "Performance", "OTA updates"], modules: [M("Foundations", "Expo vs bare workflow", "Core components & styling", "Navigation patterns"), M("Going deeper", "State, storage & APIs", "Performance profiling", "OTA updates & releases"), M("Capstone", "Build a production app", "Store submission", "Review & polish")] }),
  mk({ id: "firebase", title: "Firebase", code: "MOB150", cat: "mobile", level: "Beginner", price: 49, rating: 4.7, rc: 940, students: 8300, hours: 5, heat: 67, instructor: "in-7", age: 41, tags: ["firebase", "auth", "firestore"], skills: ["Auth", "Firestore", "Storage", "Cloud Functions", "Push notifications", "Security rules"], modules: [M("Backend in a day", "Auth: email, Google, phone", "Firestore data modeling", "Storage & CDN"), M("Scale", "Security rules that protect you", "Cloud Functions triggers", "Capstone: real-time chat")] }),
  mk({ id: "se-fund", title: "Software Engineering Fundamentals", code: "SE101", cat: "se", level: "Beginner", price: 0, rating: 4.7, rc: 2410, students: 18900, hours: 7, heat: 75, instructor: "in-4", age: 66, tags: ["engineering", "clean code"], skills: ["Code readability", "Version control habits", "Testing mindset", "Code review", "Debugging", "Technical debt", "Requirements"], modules: [M("Craft", "Naming & readability", "Functions that do one thing", "Comments: when & never"), M("Process", "Branching strategies", "Code review etiquette", "Debugging systematically"), M("Quality", "Testing mindset (not just tools)", "Tech debt: borrow wisely", "Capstone: refactor a messy app")] }),
  mk({ id: "sysdesign", title: "System Design", code: "SE501", cat: "se", level: "Advanced", price: 119, rating: 4.9, rc: 1510, students: 10400, hours: 12, heat: 90, instructor: "in-3", age: 36, tags: ["system design", "interviews", "architecture"], skills: ["Requirements scoping", "Load estimation", "Caching", "Sharding", "Message queues", "Consistency trade-offs", "Interview frameworks"], modules: [M("Frameworks", "How to open any design question", "Estimation without a calculator", "CAP, PACELC & trade-offs"), M("Building blocks", "Caching layers that help", "Queues, events & async", "Sharding & replication"), M("Interviews", "Design a URL shortener", "Design a chat system", "Capstone: full mock interview")] }),
  mk({ id: "git", title: "Git & GitHub", code: "GIT101", cat: "git", level: "Beginner", price: 0, rating: 4.8, rc: 3810, students: 31200, hours: 4, heat: 83, instructor: "in-3", age: 92, tags: ["git", "github", "collaboration"], skills: ["Commits & history", "Branching", "Merging & conflicts", "Pull requests", "Rebase vs merge", "GitHub Actions intro", ".gitignore"], modules: [M("Git core", "Thinking in snapshots", "Commits, branches & HEAD", "Undoing things safely"), M("Collaboration", "Pull requests & reviews", "Resolving merge conflicts", "Rebase vs merge, settled"), M("Workflows", "Trunk-based development", ".gitignore & secrets hygiene", "Capstone: open-source contribution")] }),
  mk({ id: "qa", title: "Testing & QA", code: "SE350", cat: "se", level: "Intermediate", price: 59, rating: 4.6, rc: 620, students: 4900, hours: 6, heat: 58, instructor: "in-4", age: 29, tags: ["testing", "jest", "e2e"], skills: ["Test pyramid", "Unit testing", "Integration testing", "E2E with Playwright", "TDD", "CI testing"], modules: [M("Strategy", "The test pyramid in practice", "What to test, what to skip", "TDD without religion"), M("Execution", "Unit & integration tests", "E2E with Playwright", "Testing in CI")] }),
  mk({ id: "agile", title: "Agile & Scrum", code: "PM201", cat: "pm", level: "Beginner", price: 49, rating: 4.6, rc: 1110, students: 9700, hours: 5, heat: 62, instructor: "in-8", age: 54, tags: ["agile", "scrum", "kanban"], skills: ["Agile mindset", "Scrum roles & events", "User stories", "Estimation", "Kanban", "Retrospectives"], modules: [M("Mindset", "Agile vs waterfall thinking", "Scrum roles & events", "Writing real user stories"), M("Flow", "Estimation & velocity", "Kanban & WIP limits", "Retrospectives that change things")] }),
  mk({ id: "uiux", title: "UI/UX Fundamentals", code: "DES101", cat: "design", level: "Beginner", price: 0, rating: 4.8, rc: 2710, students: 21600, hours: 7, heat: 86, instructor: "in-8", age: 61, tags: ["ux", "ui", "figma", "trending"], skills: ["Design thinking", "User research", "Wireframing", "Visual hierarchy", "Typography", "Color systems", "Usability testing", "Accessibility"], modules: [M("UX thinking", "Design is problem-solving", "Research: 5 users is enough", "Flows & wireframes"), M("UI craft", "Hierarchy, spacing & grids", "Type & color systems", "Accessible by default"), M("Validate", "Usability testing scripts", "Iterating on feedback", "Capstone: redesign a real app screen")] }),
  mk({ id: "figma-ds", title: "Figma & Design Systems", code: "DES301", cat: "design", level: "Intermediate", price: 69, rating: 4.8, rc: 1210, students: 9400, hours: 8, heat: 71, instructor: "in-8", age: 39, tags: ["figma", "design systems", "tokens"], skills: ["Auto layout", "Components & variants", "Variables & tokens", "Prototyping", "Documentation", "Dev handoff"], modules: [M("Figma power", "Auto layout mastery", "Components & variants", "Variables & design tokens"), M("Systems", "Token architecture", "Documenting components", "Handoff developers love")] }),
  mk({ id: "ai-design", title: "AI-Assisted Design", code: "DES150", cat: "design", level: "Beginner", price: 49, rating: 4.6, rc: 480, students: 3900, hours: 4, heat: 70, instructor: "in-8", age: 14, tags: ["ai design", "midjourney", "figma ai"], skills: ["AI ideation", "Generative imagery", "AI plugins in Figma", "Prompt-driven UI", "Keeping the human in the loop"], modules: [M("AI in the workflow", "Ideation at 10x speed", "Generative imagery that fits brand", "Figma AI features tour"), M("Taste & judgment", "When AI output is wrong", "Editing, not accepting", "Capstone: AI-assisted concept")] }),
  mk({ id: "digi-marketing", title: "Digital Marketing", code: "MKT101", cat: "marketing", level: "Beginner", price: 59, rating: 4.6, rc: 1520, students: 13100, hours: 8, heat: 69, instructor: "in-8", age: 59, tags: ["seo", "ads", "content"], skills: ["Funnels", "SEO", "Content strategy", "Paid ads", "Email marketing", "Analytics", "A/B testing"], modules: [M("Foundations", "Funnels & positioning", "SEO that still works", "Content strategy"), M("Channels", "Paid ads without burning money", "Email that gets opened", "Analytics & attribution"), M("Growth", "A/B testing everything", "Retention beats acquisition", "Capstone: 90-day growth plan")] }),
  mk({ id: "freelance", title: "Freelancing & Remote Work", code: "CAR101", cat: "career", level: "Beginner", price: 0, rating: 4.7, rc: 2110, students: 17400, hours: 5, heat: 78, instructor: "in-2", age: 49, tags: ["freelancing", "upwork", "remote"], skills: ["Positioning", "Pricing", "Proposals", "Client communication", "Contracts", "Time zones & async", "Getting paid"], modules: [M("Setup", "Picking a niche that pays", "Pricing: hourly vs value", "Profiles that win work"), M("Delivery", "Proposals & discovery calls", "Contracts & scope creep", "Async communication mastery"), M("Scale", "Retainers & repeat clients", "Invoicing & taxes basics", "Capstone: land a practice client")] }),
  mk({ id: "interview", title: "Resume, LinkedIn & Interview Prep", code: "CAR201", cat: "career", level: "Beginner", price: 49, rating: 4.8, rc: 1810, students: 15200, hours: 6, heat: 85, instructor: "in-2", age: 34, tags: ["resume", "linkedin", "interviews", "career"], skills: ["ATS-friendly resumes", "LinkedIn optimization", "STAR stories", "Technical interviews", "Salary negotiation", "Portfolio building"], modules: [M("On paper", "Resumes that pass ATS", "LinkedIn as a landing page", "Portfolios for non-designers"), M("In person", "STAR stories bank", "Technical interview drills", "Salary negotiation scripts")] }),
  mk({ id: "ms365", title: "Microsoft 365 & Power Platform", code: "MS301", cat: "microsoft", level: "Beginner", price: 69, rating: 4.5, rc: 690, students: 5800, hours: 7, heat: 60, instructor: "in-6", age: 37, tags: ["power apps", "power automate", "teams"], skills: ["Teams & SharePoint", "Power Automate", "Power Apps", "Power BI basics", "Copilot at work"], modules: [M("The suite", "Teams, SharePoint & OneDrive", "Copilot for daily work", "Security & sharing basics"), M("Low-code", "Power Automate flows", "Power Apps first app", "Capstone: automate a workflow")] }),
  mk({ id: "pm-essentials", title: "Project Management Essentials", code: "PM101", cat: "pm", level: "Beginner", price: 59, rating: 4.6, rc: 980, students: 8600, hours: 6, heat: 61, instructor: "in-4", age: 46, tags: ["project management", "planning", "stakeholders"], skills: ["Scoping", "WBS", "Risk registers", "Stakeholder maps", "Status reporting", "Tools & boards"], modules: [M("Planning", "Scope & success criteria", "WBS & scheduling", "Risk: identify, rank, respond"), M("Running", "Stakeholders & communication", "Status reports people read", "Capstone: full project plan")] }),
  mk({ id: "english-pro", title: "English for Professionals", code: "ENG101", cat: "english", level: "Beginner", price: 0, rating: 4.7, rc: 2610, students: 20100, hours: 6, heat: 74, instructor: "in-8", age: 63, tags: ["english", "writing", "meetings"], skills: ["Business writing", "Emails", "Meetings & small talk", "Presentations", "Grammar refresh", "Vocabulary building"], modules: [M("Writing", "Emails that get replies", "Reports & summaries", "Grammar: the 10 fixes that matter"), M("Speaking", "Meetings & small talk", "Presentations with structure", "Capstone: record a 3-min pitch")] }),
  mk({ id: "speaking", title: "Public Speaking & Communication", code: "ENG201", cat: "english", level: "Beginner", price: 49, rating: 4.7, rc: 1210, students: 9900, hours: 5, heat: 68, instructor: "in-8", age: 26, tags: ["speaking", "storytelling", "confidence"], skills: ["Structure & hooks", "Storytelling", "Body language", "Handling Q&A", "Nerves", "Slide design"], modules: [M("Craft", "Structure: hook, map, payoff", "Stories that stick", "Slides that support, not distract"), M("Delivery", "Voice, pace & pauses", "Body language on camera", "Capstone: deliver a talk")] }),
  mk({ id: "java", title: "Java Programming", code: "SE201", cat: "se", level: "Beginner", price: 59, rating: 4.6, rc: 1710, students: 13700, hours: 10, heat: 70, instructor: "in-4", age: 74, tags: ["java", "oop"], skills: ["Syntax & JVM", "OOP in Java", "Collections", "Streams", "Exceptions", "Maven", "JUnit"], modules: [M("Java basics", "JVM, JDK & your first class", "Types, arrays & control flow", "Objects & classes"), M("OOP & APIs", "Inheritance & interfaces", "Collections framework", "Streams & lambdas"), M("Real Java", "Exceptions & logging", "Maven & JUnit", "Capstone: console banking app")] }),
  mk({ id: "cpp", title: "C++ Programming", code: "SE250", cat: "se", level: "Intermediate", price: 69, rating: 4.6, rc: 1110, students: 8900, hours: 11, heat: 65, instructor: "in-4", age: 71, tags: ["c++", "memory", "systems"], skills: ["Pointers & references", "Memory management", "OOP in C++", "STL", "Templates", "RAII & smart pointers"], modules: [M("Close to the metal", "Pointers, references & the stack", "Manual memory & leaks", "RAII & smart pointers"), M("Modern C++", "The STL in practice", "Templates & generics", "Capstone: build a small engine loop")] }),
];

/* ---------------- verified YouTube attachments ----------------
   Only real, well-known video IDs are seeded, with the factual
   channel that owns each video. Everything else stays without a
   video until an admin attaches + verifies one via the YouTube
   manager (oEmbed / Data API). We never invent channel names.   */

const YT_SEED: Record<string, { yt: string; ch: string; ins?: string }> = {
  "python-m0-l0": { yt: "rfscVS0vtbw", ch: "freeCodeCamp.org", ins: "in-9" },
  "js-m0-l0": { yt: "W6NZfCO5SIk", ch: "Programming with Mosh" },
  "htmlcss-m0-l0": { yt: "UB1O30fR-EE", ch: "freeCodeCamp.org", ins: "in-9" },
  "react-m0-l0": { yt: "bMknfKXIFA8", ch: "freeCodeCamp.org", ins: "in-9" },
  "nextjs-m0-l0": { yt: "wm5gMKuwSYk", ch: "freeCodeCamp.org", ins: "in-9" },
  "node-m0-l0": { yt: "Oe421EPjeBE", ch: "freeCodeCamp.org", ins: "in-9" },
  "ts-m0-l0": { yt: "30LWjhZzg50", ch: "freeCodeCamp.org", ins: "in-9" },
  "sql-m0-l0": { yt: "HXV3zeQKqGY", ch: "freeCodeCamp.org", ins: "in-9" },
  "mongodb-m0-l0": { yt: "-56x56UppqQ", ch: "freeCodeCamp.org", ins: "in-9" },
  "excel-da-m0-l0": { yt: "rwbho0CgEAE", ch: "freeCodeCamp.org", ins: "in-9" },
  "powerbi-m0-l0": { yt: "AGrl-H87PAA", ch: "freeCodeCamp.org", ins: "in-9" },
  "py-ds-m0-l0": { yt: "r-uOLxNrNk8", ch: "freeCodeCamp.org", ins: "in-9" },
  "stats-m0-l0": { yt: "xxpc-HPKN28", ch: "freeCodeCamp.org", ins: "in-9" },
  "aws-m0-l0": { yt: "SOTamWNgDKc", ch: "freeCodeCamp.org", ins: "in-9" },
  "azure-m0-l0": { yt: "NKEFWyqJ5XA", ch: "freeCodeCamp.org", ins: "in-9" },
  "docker-k8s-m0-l0": { yt: "fqMOX6JJhGo", ch: "freeCodeCamp.org", ins: "in-9" },
  "eth-hacking-m0-l0": { yt: "3Kq1MIfTWCE", ch: "freeCodeCamp.org", ins: "in-9" },
  "flutter-m0-l0": { yt: "x0uinJvhNxI", ch: "freeCodeCamp.org", ins: "in-9" },
  "dsa-m0-l0": { yt: "B31LgI4Y4DQ", ch: "freeCodeCamp.org", ins: "in-9" },
  "java-m0-l0": { yt: "A74TOX803D0", ch: "freeCodeCamp.org", ins: "in-9" },
  "cpp-m0-l0": { yt: "vLnPwxZdW4Y", ch: "freeCodeCamp.org", ins: "in-9" },
  "dl-m0-l0": { yt: "aircAruvnKk", ch: "3Blue1Brown", ins: "in-10" },
};

for (const c of CATALOG) {
  c.modules.forEach((m) =>
    m.lessons.forEach((l) => {
      const seed = YT_SEED[l.id];
      if (seed) {
        l.yt = seed.yt;
        l.ytCh = seed.ch;
        l.transcript = l.transcript ?? `This lesson is taught through the official YouTube video by ${seed.ch}, embedded in the course player.\n\nIn this opening lesson of ${c.title}, we build the mental map for the whole course: what ${c.title.toLowerCase()} solves, the core vocabulary, and a complete worked example end-to-end.\n\nKey takeaways: the building blocks and how they connect, the most common beginner mistakes and their fixes, and a preview of the capstone project you will build by the end of the course.\n\nUse the AI tutor below the video to summarize this lesson, generate notes, quiz yourself, or turn it into flashcards.`;
        if (seed.ins) c.instructorId = seed.ins;
      }
    })
  );
}

export const courseById = (id: string): CatalogCourse | undefined => CATALOG.find((c) => c.id === id);
export const lessonCount = (c: CatalogCourse): number => c.modules.reduce((a, m) => a + m.lessons.length, 0);
export const flatLessons = (c: CatalogCourse): { module: Module; lesson: Lesson; index: number }[] => {
  const out: { module: Module; lesson: Lesson; index: number }[] = [];
  let i = 0;
  c.modules.forEach((m) => m.lessons.forEach((l) => out.push({ module: m, lesson: l, index: i++ })));
  return out;
};

/* ---------------- course quizzes ---------------- */

export interface CQ { id: string; kind: "mcq" | "tf"; prompt: string; options: string[]; answer: string; explanation: string }

const trim = (s: string) => (s.length > 90 ? s.slice(0, 87).trimEnd() + "…" : s);

export function lessonQuiz(c: CatalogCourse, lesson: Lesson): CQ[] {
  const all = flatLessons(c);
  const others = all.filter((x) => x.lesson.id !== lesson.id).map((x) => x.lesson.points[0]).filter(Boolean);
  const rnd = seeded(Math.abs(hashCode(lesson.id)));
  const distractors: string[] = [];
  while (distractors.length < 3 && others.length) {
    const pick = others.splice(Math.floor(rnd() * others.length), 1)[0];
    if (pick !== lesson.points[0] && !distractors.includes(pick)) distractors.push(pick);
  }
  while (distractors.length < 3) distractors.push("None of the above");
  const opts = [trim(lesson.points[0]), ...distractors.map(trim)];
  const answer = opts[0];
  const shuffled = [...opts];
  for (let i = shuffled.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]; }
  return [
    { id: `${lesson.id}-q1`, kind: "mcq", prompt: `Which idea is central to “${lesson.title}”?`, options: shuffled, answer, explanation: lesson.points[0] },
    { id: `${lesson.id}-q2`, kind: "tf", prompt: `“${lesson.title}” matters mostly because it changes how you approach ${c.title} problems.`, options: ["True", "False"], answer: "True", explanation: lesson.points[1] },
    { id: `${lesson.id}-q3`, kind: "mcq", prompt: "When applying this lesson, what should you do first?", options: ["Start from the problem it solves", "Memorize every detail", "Skip to the advanced parts", "Copy an example verbatim"], answer: "Start from the problem it solves", explanation: lesson.points[2] },
  ];
}

export function moduleQuiz(c: CatalogCourse, m: Module): CQ[] {
  const qs: CQ[] = [];
  m.lessons.slice(0, 3).forEach((l) => qs.push(lessonQuiz(c, l)[0]));
  qs.push({ id: `${m.id}-qf`, kind: "tf", prompt: `The lessons in “${m.title}” build on each other — order matters.`, options: ["True", "False"], answer: "True", explanation: "Modules are sequenced so each lesson assumes the previous one." });
  return qs;
}

export function finalQuiz(c: CatalogCourse): CQ[] {
  const qs: CQ[] = [];
  c.modules.forEach((m) => {
    const mq = moduleQuiz(c, m);
    qs.push(mq[0]);
    if (mq[1]) qs.push(mq[1]);
  });
  qs.push({ id: `${c.id}-qcap`, kind: "mcq", prompt: `What's the best way to cement everything in “${c.title}”?`, options: ["Complete the capstone project", "Rewatch every lesson", "Skim the slides once", "Wait until the exam"], answer: "Complete the capstone project", explanation: "Retrieval + application beats passive review — the capstone forces both." });
  return qs.slice(0, 10);
}

/* ---------------- learning paths ---------------- */

export interface LearningPath { id: string; role: string; blurb: string; c1: string; c2: string; icon: string; courseIds: string[] }

export const PATHS: LearningPath[] = [
  { id: "path-ai", role: "AI Engineer", blurb: "From Python to deployed AI agents.", c1: "#4338CA", c2: "#7C3AED", icon: "brain", courseIds: ["python", "stats", "py-ds", "ml", "dl", "genai-fund", "llm", "rag", "ai-agents", "ai-appdev"] },
  { id: "path-fs", role: "Full-Stack Developer", blurb: "HTML to production deployments.", c1: "#059669", c2: "#0EA5E9", icon: "globe", courseIds: ["htmlcss", "js", "ts", "react", "nextjs", "node", "sql", "docker-k8s", "terraform-cicd"] },
  { id: "path-sec", role: "Cybersecurity Engineer", blurb: "Think like an attacker, defend like a pro.", c1: "#DC2626", c2: "#7C3AED", icon: "shield", courseIds: ["cyber-fund", "eth-hacking", "web-sec", "soc"] },
  { id: "path-ds", role: "Data Scientist", blurb: "Statistics to deep learning, with real projects.", c1: "#0284C7", c2: "#0D9488", icon: "chart", courseIds: ["python", "stats", "sql", "excel-da", "powerbi", "py-ds", "ml", "dl"] },
  { id: "path-cloud", role: "Cloud/DevOps Engineer", blurb: "Automate everything, ship with confidence.", c1: "#D97706", c2: "#2563EB", icon: "cloud", courseIds: ["aws", "git", "docker-k8s", "terraform-cicd", "azure"] },
  { id: "path-mob", role: "Mobile Developer", blurb: "One codebase, every device.", c1: "#0891B2", c2: "#4338CA", icon: "phone", courseIds: ["flutter", "firebase", "react-native"] },
];

/* ---------------- badges & gamification ---------------- */

export interface BadgeDef { id: string; name: string; desc: string; icon: string; target: number; metric: "lessons" | "courses" | "quizzes" | "streak" | "xp" | "certs" | "aiLessons" }
export const BADGES: BadgeDef[] = [
  { id: "b-first", name: "First Steps", desc: "Complete your first lesson", icon: "footprints", target: 1, metric: "lessons" },
  { id: "b-book", name: "Bookworm", desc: "Complete 25 lessons", icon: "book", target: 25, metric: "lessons" },
  { id: "b-scholar", name: "Scholar", desc: "Complete 100 lessons", icon: "grad", target: 100, metric: "lessons" },
  { id: "b-champ", name: "Course Champion", desc: "Finish your first course", icon: "trophy", target: 1, metric: "courses" },
  { id: "b-master", name: "Code Master", desc: "Complete 3 programming courses", icon: "code", target: 3, metric: "courses" },
  { id: "b-quiz", name: "Quiz Champion", desc: "Pass 5 quizzes with 80%+", icon: "target", target: 5, metric: "quizzes" },
  { id: "b-flame", name: "7-Day Streak", desc: "Learn 7 days in a row", icon: "flame", target: 7, metric: "streak" },
  { id: "b-ai", name: "AI Explorer", desc: "Complete 10 AI-track lessons", icon: "spark", target: 10, metric: "aiLessons" },
  { id: "b-cert", name: "Certified", desc: "Earn your first certificate", icon: "award", target: 1, metric: "certs" },
  { id: "b-star", name: "Rising Star", desc: "Reach 500 XP", icon: "star", target: 500, metric: "xp" },
  { id: "b-legend", name: "Learning Legend", desc: "Reach 2,000 XP", icon: "zap", target: 2000, metric: "xp" },
];

export interface Persona { name: string; track: string; xp: number; streak: number; courses: number }
export const LEADERBOARD_PERSONAS: Persona[] = [
  { name: "Zara Ahmed", track: "AI Engineer", xp: 3420, streak: 41, courses: 9 },
  { name: "Daniel Kim", track: "Full-Stack Developer", xp: 2980, streak: 23, courses: 8 },
  { name: "Fatima Noor", track: "Data Scientist", xp: 2610, streak: 18, courses: 7 },
  { name: "Lucas Weber", track: "Cybersecurity Engineer", xp: 2240, streak: 12, courses: 6 },
  { name: "Priya Sharma", track: "AI Engineer", xp: 1980, streak: 15, courses: 6 },
  { name: "Tomás Silva", track: "Mobile Developer", xp: 1750, streak: 9, courses: 5 },
  { name: "Amara Okafor", track: "Cloud/DevOps Engineer", xp: 1520, streak: 7, courses: 5 },
  { name: "Yuki Tanaka", track: "Full-Stack Developer", xp: 1280, streak: 6, courses: 4 },
  { name: "Sofia Rossi", track: "UI/UX Design", xp: 1040, streak: 4, courses: 4 },
  { name: "Omar Haddad", track: "Data Scientist", xp: 860, streak: 5, courses: 3 },
  { name: "Grace Lin", track: "AI Engineer", xp: 640, streak: 3, courses: 2 },
  { name: "Noah Fischer", track: "Cybersecurity Engineer", xp: 430, streak: 2, courses: 2 },
  { name: "Aisha Bello", track: "Digital Marketing", xp: 240, streak: 1, courses: 1 },
  { name: "Mateo Cruz", track: "Full-Stack Developer", xp: 90, streak: 1, courses: 1 },
];

/* ---------------- engines: trending & recommendations ---------------- */

export function trendingScore(c: CatalogCourse, recentEnrolls: number, completionRate: number, featured: boolean, avgRating: number): number {
  const ageDays = Math.max(1, (Date.now() - new Date(c.createdAt).getTime()) / 86400000);
  const recency = Math.max(0, 30 - ageDays / 3);
  return (
    c.baseHeat * 0.5 +
    recentEnrolls * 6 +
    completionRate * 25 +
    (avgRating || c.rating) * 7 +
    Math.min(15, c.students / 4000) +
    recency +
    (featured ? 35 : 0)
  );
}

const DEGREE_CATS: [RegExp, string[]][] = [
  [/computer|software|cs|it\b|informatics/i, ["ai", "ml", "python", "fullstack", "se", "genai", "agentic"]],
  [/data|statistics|math/i, ["ds", "da", "ml", "sql", "python"]],
  [/cyber|security|network/i, ["security"]],
  [/business|marketing|mba|commerce/i, ["marketing", "career", "pm", "da"]],
  [/design|media|art/i, ["design", "frontend", "genai"]],
  [/psych|social|english|linguist/i, ["english", "da", "career"]],
  [/electrical|mechanical|civil|engineering/i, ["python", "automation", "pm", "cloud"]],
];

export function recommendFor(
  degree: string, goals: string[], interests: string[],
  enrolledIds: string[], completedIds: string[], completedCats: string[], xp: number
): { course: CatalogCourse; reason: string }[] {
  const wanted = new Map<string, number>();
  const bump = (cats: string[], w: number) => cats.forEach((c) => wanted.set(c, (wanted.get(c) ?? 0) + w));
  for (const [re, cats] of DEGREE_CATS) if (re.test(degree ?? "")) bump(cats, 3);
  [...goals, ...interests].forEach((g) => {
    const hit = CATEGORIES.filter((c) => new RegExp(c.name.split(" ")[0].slice(0, 5), "i").test(g ?? ""));
    if (hit.length) bump(hit.map((h) => h.id), 2);
    else if (/ai|machine|gen/i.test(g ?? "")) bump(["ai", "genai", "ml"], 2);
    else if (/web|code|dev/i.test(g ?? "")) bump(["fullstack", "frontend", "python"], 2);
    else if (/data/i.test(g ?? "")) bump(["ds", "da"], 2);
  });
  completedCats.forEach((c) => bump([c], 1.5));
  PATHS.forEach((p) => {
    const idx = p.courseIds.findIndex((id) => enrolledIds.includes(id) && !completedIds.includes(id));
    if (idx >= 0 && idx + 1 < p.courseIds.length) {
      const next = p.courseIds[idx + 1];
      const cat = courseById(next)?.category;
      if (cat) bump([cat], 2.5);
    }
  });
  const skip = new Set([...enrolledIds, ...completedIds]);
  return CATALOG
    .filter((c) => !skip.has(c.id))
    .map((c) => ({
      course: c,
      score: (wanted.get(c.category) ?? 0) * 10 + c.rating * 4 + Math.min(10, c.students / 5000) + (xp < 100 && c.level === "Beginner" ? 8 : 0),
      reason: wanted.get(c.category) ? `Matches your ${catById(c.category).name.toLowerCase()} focus` : "Popular with students like you",
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ course, reason }) => ({ course, reason }));
}

export function certNumber(certId: string, courseId: string): string {
  const h = Math.abs(hashCode(certId + courseId));
  return `AISH-${new Date().getFullYear()}-${h.toString(36).toUpperCase().padStart(6, "0").slice(0, 6)}`;
}
