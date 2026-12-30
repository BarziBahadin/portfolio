// All site content except the papers (data/research.json). Edit here to update the site.

export const profile = {
  name: "Barzi Bahaalddin Abdallah",
  shortName: "Barzi Bahaalddin",
  email: "barzibahadin@yahoo.com",
  phone: "+964 771 0297 793",
  linkedin: "https://www.linkedin.com/in/barzibahadin",
  github: "https://github.com/BarziBahadin",
  location: "Kurdistan Region, Iraq",
};

// ── Opening ── the language names in the headline are the language switch
export type Lang = "en" | "ku" | "ar";
type Intro = {
  code: string;
  dir: "ltr" | "rtl";
  headline: (string | { lang: Lang; word: string; after?: string })[];
  about: string;
  mail: string;
  cv: string;
};
export const intro: Record<Lang, Intro> = {
  en: {
    code: "en",
    dir: "ltr",
    headline: ["I build software that speaks ", { lang: "ku", word: "Kurdish", after: "," }, " ", { lang: "ar", word: "Arabic" }, " and ", { lang: "en", word: "English", after: "." }],
    about: "I’m Barzi. I run customer care at Ruyat Technologies, and I build apps for clinics, gyms, restaurants and weddings.",
    mail: "Email me",
    cv: "Download CV",
  },
  ku: {
    code: "ckb",
    dir: "rtl",
    headline: ["نەرمەکاڵا دروست دەکەم کە بە ", { lang: "ku", word: "کوردی", after: "،" }, " ", { lang: "ar", word: "عەرەبی" }, " و ", { lang: "en", word: "ئینگلیزی" }, " دەدوێت."],
    about: "ئەندازیاری کۆمپیوتەرم لە هەرێمی کوردستانی عێراق. هەروەها سەرپەرشتی بەشی خزمەتگوزاری کڕیاران دەکەم لە Ruyat Technologies.",
    mail: "ئیمەیڵم بۆ بنێرە",
    cv: "سیڤی دابەزێنە",
  },
  ar: {
    code: "ar",
    dir: "rtl",
    headline: ["أبني برمجيات تتحدث ", { lang: "ku", word: "الكردية" }, " و", { lang: "ar", word: "العربية" }, " و", { lang: "en", word: "الإنجليزية", after: "." }],
    about: "مهندس حاسوب من إقليم كردستان العراق. وأقود أيضًا قسم خدمة العملاء في Ruyat Technologies.",
    mail: "راسلني",
    cv: "تحميل السيرة الذاتية",
  },
};

// ── Work ── in carousel order. Each `tint` is close to the product's own colour,
// and all share one lightness so they sit together. The code samples are in data/code/.
export type Project = {
  slug: string;
  /** For the dock, where a long name does not fit */
  short?: string;
  name: string;
  tint: string;
  what: string;
  stack: string;
  /** The file the code sample was copied from */
  file: string;
  image: { src: string; alt: string };
  live?: string;
  code?: string;
};
const repo = (name: string) => `https://github.com/BarziBahadin/${name}`;

// cashierOS has no code link until its public repo is checked for private files
export const projects: Project[] = [
  {
    slug: "every-kurdish-voice", name: "Every Kurdish Voice", short: "Kurdish Voice", tint: "oklch(0.79 0.09 185)",
    what: "An iPhone app that turns spoken Kurdish into text without the internet, in four dialects. Built for older people who find typing hard, with Barham Khalid, for AI Olympiad 2026.",
    stack: "Swift, SwiftUI, whisper.cpp, ONNX Runtime",
    file: "KurdishText.swift",
    image: { src: "/work/every-kurdish-voice-iphone.webp", alt: "The app icon, a painted partridge, beside two iPhones showing the home screen and a family call in Kurdish" },
    code: repo("Every-Kurdish-Voice"),
  },
  {
    slug: "maindol", name: "Maindol", tint: "oklch(0.79 0.09 145)",
    what: "The website of a company growing potatoes and onions with local farmers. 27 pages in three languages, with maps and charts drawn in code that flip for right-to-left reading.",
    stack: "Astro, TypeScript",
    file: "pickLang.ts",
    image: { src: "/work/maindol.webp", alt: "The Maindol home page on a computer in English and on a phone in Kurdish" },
    live: "https://maindolcom.vercel.app",
    code: repo("maindol.com"),
  },
  {
    slug: "clinicos", name: "ClinicOS", tint: "oklch(0.79 0.08 235)",
    what: "Clinic management for any specialty, in Sorani, Arabic and English, with prices in dinars and dollars. Signed medical records can never be changed, only added to. In development.",
    stack: "React, TypeScript, Supabase, Electron",
    file: "queue.ts",
    image: { src: "/work/clinicos.webp", alt: "Today’s patient list in ClinicOS, with sample patients" },
    code: repo("ClinicOS"),
  },
  {
    slug: "roza", name: "Roza", tint: "oklch(0.79 0.09 15)",
    what: "Animated wedding and party invitations. Guests open an envelope, hear music the browser composes itself, and reply. The host sees who is coming. Prototype.",
    stack: "Next.js, React, Supabase",
    file: "audio.ts",
    image: { src: "/work/roza.webp", alt: "A sealed burgundy envelope with a wax seal and a button to open the invitation" },
    code: repo("RozaPary"),
  },
  {
    slug: "cashieros", name: "cashierOS", tint: "oklch(0.79 0.1 52)",
    what: "A restaurant till that works offline, prints to the kitchen and counts down ingredients as dishes sell. In development.",
    stack: "Electron, React, TypeScript, SQLite",
    file: "calculations.ts",
    image: { src: "/work/cashieros.webp", alt: "The order screen with a menu and a sample order" },
  },
  {
    slug: "nightframe", name: "Nightframe", tint: "oklch(0.79 0.035 75)",
    what: "A private event camera for iPhone, with a shared album on the web. Guests scan a code and take photos, and the host downloads them all. In development.",
    stack: "Swift, SwiftUI, React, Supabase",
    file: "PendingUploadStore.swift",
    image: { src: "/work/nightframe-iphone.webp", alt: "A shared album called Garden Party on a laptop, and the Nightframe camera on an iPhone, using sample pictures" },
    code: repo("Nightframe"),
  },
  {
    slug: "gymos", name: "gymOS", tint: "oklch(0.79 0.11 118)",
    what: "Front desk software for gyms. A member checks in with one scan, and every record stays on the gym’s own computer.",
    stack: "Electron, React, TypeScript, SQLite",
    file: "scan.ts",
    image: { src: "/work/gymos.webp", alt: "The gymOS dashboard with check-ins, renewals and takings, using sample data" },
    code: repo("gymOS"),
  },
  {
    slug: "harem-darsim", name: "Harem Darsim Logistics", short: "Harem Darsim", tint: "oklch(0.79 0.1 88)",
    what: "A website for a freight and bitumen company in Mersin, in English, Arabic and Turkish. In review with the owner.",
    stack: "Next.js, React, TypeScript",
    file: "contact-actions.ts",
    image: { src: "/work/harem-darsim.webp", alt: "The English home page of the Harem Darsim website" },
    code: repo("HaremDarsimLogisctic"),
  },
  {
    slug: "piramagroon", name: "Piramagroon", tint: "oklch(0.79 0.08 105)",
    what: "The coming soon site for a milk factory near Sulaymaniyah. Six views of the building you can swipe, click or move through with the keyboard.",
    stack: "HTML, CSS, JavaScript",
    file: "carousel.js",
    image: { src: "/work/piramagroon.webp", alt: "The Piramagroon Milk Factory page, with the words A fresh start, coming soon, and an aerial view of the factory" },
    live: "https://piramagroon.com",
  },
  {
    slug: "elern", name: "E-Lern", tint: "oklch(0.79 0.09 262)",
    what: "A learning app for Grade 12 students on web, iPhone and Android. One paid account plays on one device at a time. Prototype.",
    stack: "React Native, Expo, Supabase",
    file: "demoPlaybackEngine.ts",
    image: { src: "/work/elern.webp", alt: "A Grade 12 physics course with its chapters and lessons, using sample data" },
    code: repo("E-learn"),
  },
  {
    slug: "basketinsight", name: "BasketInsight", tint: "oklch(0.79 0.09 298)",
    what: "Upload a shop’s sales and it finds which products are bought together, with charts and rules to export.",
    stack: "Python, Flask, pandas, Plotly",
    file: "app.py",
    image: { src: "/work/basketinsight.webp", alt: "Results of a sample analysis, showing which products are bought together" },
    code: repo("BasketInsight"),
  },
];

// ── Experience ── months are YYYY-MM; leave out `end` for a current role
export type Job = { title: string; company: string; start: string; end?: string; startLabel?: string; summary: string };
export const experiences: Job[] = [
  { title: "Customer Care Lead", company: "Ruyat Technologies", start: "2024-12", summary: "I run the call center and its daily complaints, report to commercial managers in Power BI, and build the pipelines that turn system logs into data they can measure." },
  { title: "Data Analyst", company: "Ruyat Technologies", start: "2024-01", end: "2024-12", summary: "Collected and cleaned company data, then built the Power BI and Power Automate reports managers used." },
  { title: "Database Administrator", company: "Ruyat Technologies", start: "2023-12", end: "2024-12", summary: "Looked after the customer care and billing databases, tested new releases before they could damage data, and trained staff on new features." },
  { title: "IT Help Desk Support", company: "Ruyat Technologies", start: "2022-12", end: "2023-12", summary: "Supported staff with networks, computers and IP phones, and administered Linux systems and the Microsoft domain controller." },
  { title: "Academic Writer and Editor", company: "Freelance", start: "2020-01", startLabel: "2020", summary: "Writing and editing across business, accounting, medicine, engineering and science." },
];

// ── Skills ── each one is used in a project above, in a repo on GitHub, or in a job
export const skills: { label: string; items: string[] }[] = [
  { label: "Apps and sites", items: ["TypeScript", "React", "Next.js", "Astro", "React Native", "Expo", "Swift", "SwiftUI", "Electron", "three.js", "Tailwind CSS"] },
  { label: "Behind them", items: ["Python", "Flask", "Supabase", "PostgreSQL", "SQLite", "SQL", "Go", "Docker", "Linux", "Git"] },
  { label: "AI", items: ["Prompt engineering with Claude", "Running many coding agents at once", "Claude Code", "Speech to text on the phone", "whisper.cpp", "ONNX Runtime", "Cutting token use"] },
  { label: "Data", items: ["Power BI", "Power Automate", "Excel", "Pandas", "Plotly", "SPSS", "Data pipelines", "Market basket analysis"] },
  { label: "Things I care about", items: ["Right-to-left design", "Apps in three languages", "Working offline", "Big, simple buttons", "Testing with Vitest and Playwright"] },
  { label: "Running a team", items: ["Call center management", "Handling complaints", "Training staff", "Reporting to managers", "Dynamics 365", "IT support"] },
];

// ── Notes ── in Barzi's own voice. Barzi must approve these before the site goes live.
export const adhd = "I have ADHD. I like ten things moving more than one thing waiting, so I work in short bursts, keep checklists, and decide by looking at a real version. It shows in what I build: one big button, one scan, no manual.";
export const notes: { title: string; text: string }[] = [
  { title: "My head", text: adhd },
  { title: "My job", text: "I run a call center. People call when something is broken, and I see the same problems come back every day. I turn those calls and system logs into numbers that managers can act on." },
  { title: "How I build", text: "I have spent the past year learning to work with Claude. I write the brief, run many agents at once, look at everything they make, and throw out what is boring. This website is the fourth design. I said no to the first three." },
  { title: "What I look for", text: "Everyday work that still runs on paper, or on software that doesn’t speak Kurdish. A clinic’s waiting list. A gym’s front desk. A restaurant till when the internet is down. A grandmother who can’t type." },
];
export const smaller: { name: string; what: string; code: string }[] = [
  { name: "PingPong", what: "3D table tennis in the browser. First to 11 wins.", code: repo("PingPong") },
  { name: "Text Preprocessor", what: "Shortens text before it goes to an AI model, so it costs less.", code: repo("Text-Preprocessor") },
  { name: "Trader Bot", what: "A practice trading desk with fake money by default, and an emergency stop.", code: repo("Trader-Bot") },
];

// ── Background ──
export const background: { label: string; items: string[] }[] = [
  { label: "Languages", items: ["Kurdish, native", "English, IELTS 6.5 (B2)", "Arabic, upper intermediate", "Persian, reading and listening"] },
  { label: "Education", items: ["BSc Computer Engineering", "Komar University of Science and Technology", "2018 to 2022"] },
  { label: "Training", items: ["Customer Service, 2024", "Strategic Communication, 2024", "Project Management (PMP), 2024", "Business English, 2023", "All at PDI, American University of Iraq, Sulaimani"] },
];
