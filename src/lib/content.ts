// Single source of truth for the portfolio and both résumé versions.
// Every project fact below was verified against the public GitHub repositories
// (README files and source code) or the live sites; nothing is invented.

export const profile = {
  name: "Zobayer Hasan",
  firstName: "Zobayer",
  lastName: "Hasan",
  title: "Vibe Coder & Creative Technologist",
  tagline: "Turning Ideas Into Digital Experiences.",
  secondary: "Exploring technology. Building ideas. Creating experiences.",
  location: "Bogura, Bangladesh",
  education: "HSC Student · Class of 2027",
  email: "zobayerhasan3201@gmail.com",
  intro:
    "I'm an HSC student from Bogura, Bangladesh, who learns by building. I turn ideas into working digital products with modern web technologies, AI-assisted workflows and a lot of curiosity.",
  summary:
    "Aspiring creative technologist and vibe coder with hands-on experience across web development, frontend technologies, PHP-based websites, interface design and AI-assisted coding workflows. I build digital experiences that pair working functionality with considered visual design, and I learn fastest by shipping: independent projects so far include an Android productivity toolkit, a conversation-archive app with its own product site, and a Windows companion for Android devices. Currently an HSC student, focused on growing as a developer and turning creative concepts into useful products.",
  about: [
    "I'm Zobayer Hasan, an HSC student from Bogura, Bangladesh. Technology has been the thing I keep coming back to: programming, artificial intelligence, interface design and the craft of making something feel good to use.",
    "Most of what I know comes from building. I pick an idea, work out what it needs, and keep going until it runs, whether that is a product website, an Android app, a small Windows tool or an interface experiment. AI tools are part of how I work: I use them to prototype faster, explore approaches I haven't tried, and understand code I'm still learning to write on my own.",
    "I care about both halves of a product, how it works and how it looks. I'm early in this journey and honest about that, but every project teaches me something the last one didn't, and that's the part I enjoy most.",
  ],
  facts: [
    { label: "Based in", value: "Bogura, Bangladesh" },
    { label: "Currently", value: "HSC student, building independently" },
    { label: "Focus", value: "Web, interfaces and AI-assisted development" },
    { label: "Approach", value: "Learn by building, then build it better" },
  ],
} as const;

export type SocialId = "github" | "instagram" | "facebook" | "x" | "email" | "portfolio";

export const socials: ReadonlyArray<{
  id: SocialId;
  label: string;
  handle: string;
  href: string;
}> = [
  {
    id: "github",
    label: "GitHub",
    handle: "goodtobeannonymous",
    href: "https://github.com/goodtobeannonymous",
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "@hey.zobayer",
    href: "https://www.instagram.com/hey.zobayer/",
  },
  {
    id: "facebook",
    label: "Facebook",
    handle: "Zobayer1706",
    href: "https://www.facebook.com/Zobayer1706",
  },
  { id: "x", label: "X", handle: "@zobayer1706", href: "https://x.com/zobayer1706" },
];

export const skillGroups = [
  {
    id: "web",
    title: "Web Development",
    note: "Where most of my projects start.",
    skills: ["HTML5", "CSS3", "JavaScript", "PHP", "Responsive Web Design"],
  },
  {
    id: "design",
    title: "Design & Creative Technology",
    note: "How things look, read and feel.",
    skills: [
      "UI/UX Design",
      "Interface Design",
      "Visual Design",
      "Website Layout Design",
      "Design Experimentation",
    ],
  },
  {
    id: "ai",
    title: "Artificial Intelligence",
    note: "Tools I build and learn with.",
    skills: [
      "AI Tools",
      "Prompt Engineering",
      "AI-Assisted Development",
      "Vibe Coding",
      "AI-Powered Creative Workflows",
    ],
  },
  {
    id: "workflow",
    title: "Development & Workflow",
    note: "Getting projects out of my head and online.",
    skills: [
      "GitHub",
      "Repository Management",
      "Website Deployment",
      "Debugging",
      "Experimental Product Development",
    ],
  },
] as const;

export type ProjectStatus =
  "Released" | "Working utility" | "Early prototype" | "Prototype" | "Live" | "Published";

export interface Project {
  id: string;
  name: string;
  kind: string;
  status: ProjectStatus;
  statusNote: string;
  short: string;
  overview: string;
  features: string[];
  tech: string[];
  github?: string;
  live?: string;
  liveLabel?: string;
  sourceNote?: string;
}

export const featuredProjects: Project[] = [
  {
    id: "zaily",
    name: "Zaily",
    kind: "Android app + product website",
    status: "Released",
    statusNote: "Version 2.2 published",
    short:
      "An everyday toolkit for Android that brings productivity, study and utility tools into one customizable, offline-first app.",
    overview:
      "Zaily is designed to cut down on app switching. It gathers notes, tasks, lists, a money manager, medicine reminders and a Document Vault next to study tools such as a dictionary, HSC formulas, a periodic table, a scientific calculator and a Python Student Hub for core learning exercises. Its documentation describes a native Android build with Kotlin and Jetpack Compose, supporting Android 7.0 and up. Releases 1.0.1 through 2.2 are published on GitHub, and the app has its own product website. Offline availability is feature-specific, and AI-powered or server-connected features need internet access.",
    features: [
      "Notes, tasks, lists, money manager and medicine reminders",
      "Study tools: dictionary, HSC formulas, periodic table, scientific calculator",
      "Python Student Hub with 10 curriculum presets for core exercises",
      "QR and document scanning with PDF and image utilities",
      "Appearance Studio: three visual styles and nine accent palettes",
    ],
    tech: ["Kotlin", "Jetpack Compose", "Android 7.0+", "Offline-first"],
    github: "https://github.com/goodtobeannonymous/ZAILY",
    live: "https://zaily.gt.tc/",
    liveLabel: "zaily.gt.tc",
    sourceNote:
      "The public repository holds documentation and releases; the app's source code is not public.",
  },
  {
    id: "chatreverse",
    name: "ChatReverse",
    kind: "Android app + product website",
    status: "Released",
    statusNote: "Three editions published",
    short:
      "A read-only conversation archive for Android that turns exported chats into a calm, browsable record, with its own product website.",
    overview:
      "ChatReverse lets you import supported chat exports (WhatsApp TXT and Meta JSON exports for Messenger and Instagram) and reads them back as conversations, keeping message order, senders and timestamps in context. An insights view shows activity over time, and the interface can be restyled with themes and glass appearance controls. It is an archive, not a messaging service, and imported content is designed to be handled on the device. The app is published in three editions: Lite 2.2.4, Standard 2.3.0 and Pro 2.4.3. The public repository contains the static product website, which reads download links from a release manifest and shows real app screenshots.",
    features: [
      "Imports WhatsApp, Messenger and Instagram chat exports",
      "Rebuilds conversations with senders, dates and timestamps",
      "Insights view for activity and conversation statistics",
      "Themes, glass appearance controls and launcher icon choices",
      "Product site with manifest-validated APK download links",
    ],
    tech: ["HTML", "CSS", "JavaScript", "GitHub Pages", "Android"],
    github: "https://github.com/goodtobeannonymous/ChatReverse",
    live: "https://goodtobeannonymous.github.io/ChatReverse/",
    liveLabel: "Product site",
    sourceNote:
      "The repository contains the website and release assets, not the Android build source.",
  },
  {
    id: "droiddesk",
    name: "DroidDesk",
    kind: "Windows companion for Android",
    status: "Working utility",
    statusNote: "Version 1.1, experimental",
    short:
      "A lightweight Windows interface for ADB and scrcpy that opens Android apps on the desktop over USB or Wi-Fi.",
    overview:
      "DroidDesk is a single PowerShell WinForms script that wraps ADB and scrcpy in a desktop-style workspace. It connects over USB debugging or Android Wireless Debugging, lists the apps installed on the phone, and launches them either in independent windows on a virtual display or in a compatibility mode on the phone's main display. It includes favorites, recent apps, category filters, a control center and a window manager for the current session, plus an option to turn the phone screen off while controlling it. A GitHub Actions workflow packages the script as a Windows EXE. The README is clear about its limits: scrcpy and ADB are not bundled, and behaviour varies by app and device.",
    features: [
      "USB and Wireless Debugging pairing and connection",
      "App library with favorites, recent apps and category filters",
      "Independent app windows (virtual display) or compatibility mode",
      "Control center, window manager and screen-off control",
      "GitHub Actions workflow that builds a Windows EXE",
    ],
    tech: ["PowerShell", "WinForms", "ADB", "scrcpy", "GitHub Actions"],
    github: "https://github.com/goodtobeannonymous/DroidDesk",
  },
  {
    id: "micom",
    name: "Micom Apple TV Launcher",
    kind: "Android TV launcher",
    status: "Early prototype",
    statusNote: "Version 0.1",
    short:
      "A dark, Apple TV-inspired home screen for Micom Android TVs, drawn entirely in a single custom view.",
    overview:
      "This launcher replaces the home screen on a Micom Android TV (Android 9) with a minimal dark interface. It is written in Java as one activity whose custom view draws the whole screen on a Canvas: a header with the time and date, and a grid of the TV's installed apps that adapts between three and six columns. Navigation is built for a remote, with D-pad movement and select to launch. An edit mode, opened with the menu key, lets you hide or show apps, and those choices are saved on the device. The repository includes a GitHub Actions workflow for building the APK. It is an early version 0.1 experiment rather than a finished product.",
    features: [
      "Registers as the Android TV home screen",
      "Lists installed TV apps in an adaptive 3 to 6 column grid",
      "D-pad navigation built for a TV remote",
      "Edit mode to hide or show apps, saved on the device",
      "Immersive full-screen layout with a clock and date header",
    ],
    tech: ["Java", "Android SDK", "Canvas", "Gradle", "GitHub Actions"],
    github: "https://github.com/goodtobeannonymous/Micom-AppleTV-Launcher",
  },
];

export const experiments: Project[] = [
  {
    id: "zaily-core",
    name: "Zaily Core Prototype",
    kind: "Installable web app",
    status: "Prototype",
    statusNote: "v0.2.1 interface milestone",
    short:
      "The web prototype that came before the Android app: a mobile-first workspace for notes, tasks, lists, documents and money entries stored locally in the browser.",
    overview:
      "A mobile-first PWA prototype with a dashboard, adaptive navigation and local IndexedDB storage. Its README lists what is not built yet, including cloud sync, encryption and camera scanning.",
    features: [],
    tech: ["HTML", "CSS", "JavaScript", "IndexedDB", "PWA"],
    github: "https://github.com/goodtobeannonymous/Zailytemp",
    live: "https://goodtobeannonymous.github.io/Zailytemp/",
    liveLabel: "Live demo",
  },
  {
    id: "portfolio",
    name: "Personal Portfolio",
    kind: "Website",
    status: "Live",
    statusNote: "Online at zobayer.fwh.is",
    short:
      "My own site and digital identity. The repositories hold a Next.js starter exploring two visual directions for it.",
    overview:
      "A Next.js 14 and TypeScript portfolio starter with two layout concepts, alongside the live personal site.",
    features: [],
    tech: ["Next.js", "TypeScript", "React", "CSS"],
    github: "https://github.com/goodtobeannonymous/Zobayer-portfolio",
    live: "https://zobayer.fwh.is/",
    liveLabel: "zobayer.fwh.is",
  },
  {
    id: "zaily-site",
    name: "Zaily Website",
    kind: "Product website",
    status: "Live",
    statusNote: "Online at zaily.gt.tc",
    short:
      "The product site for Zaily: features, student tools, FAQ and the app download, hosted on PHP web hosting.",
    overview: "The public-facing website for the Zaily Android app.",
    features: [],
    tech: ["PHP", "HTML", "CSS"],
    live: "https://zaily.gt.tc/",
    liveLabel: "zaily.gt.tc",
    sourceNote: "Source code is not public.",
  },
];

export const journey = [
  {
    when: "The start",
    title: "Learning the web",
    body: "Began with the fundamentals: HTML, CSS and JavaScript, then PHP for websites that needed a server side. Learned by taking pages apart and rebuilding them.",
  },
  {
    when: "November 2026",
    title: "First public projects",
    body: "Published my first repositories on GitHub: an Apple TV-inspired launcher for a Micom Android TV, and DroidDesk, a Windows companion for Android built on ADB and scrcpy.",
  },
  {
    when: "December 2026",
    title: "ChatReverse",
    body: "Released a conversation-archive app for Android in three editions and built its product website, with real screenshots and download links driven by a release manifest.",
  },
  {
    when: "December 2026",
    title: "Zaily, from prototype to release",
    body: "Took Zaily from a browser-based prototype to a published Android app, moving through releases 1.0.1 to 2.2 and launching a product site alongside it.",
  },
  {
    when: "December 2026",
    title: "A digital identity",
    body: "Explored visual directions for my own portfolio and put a personal site online to bring the projects together.",
  },
  {
    when: "Now",
    title: "Building, with AI in the loop",
    body: "Refining AI-assisted workflows, experimenting with interfaces, and picking each next project to learn something I don't know yet.",
  },
] as const;

export const educationEntry = {
  qualification: "Higher Secondary Certificate (HSC)",
  institution: "Bogura Government College",
  group: "Science Group",
  status: "HSC Student",
  expectedYear: "2027",
  place: "Bogura, Bangladesh",
  note: "Studying alongside independent, self-directed learning in creative web development, interface design and AI-assisted workflows.",
} as const;

export const languages = [
  {
    code: "bn",
    name: "Bengali",
    native: "বাংলা",
    script: "Bengali script",
    dir: "ltr" as const,
    greeting: "স্বাগতম — চলুন দারুণ কিছু তৈরি করি",
    transliteration: "Shagotom — cholun darun kichu toiri kori",
    meaning: "Welcome — let's build something great.",
    sampleWord: "সৃজনশীলতা",
    sampleMeaning: "Creativity",
  },
  {
    code: "en",
    name: "English",
    native: "English",
    script: "Latin script",
    dir: "ltr" as const,
    greeting: "Welcome — let's turn ideas into real work.",
    transliteration: "Direct & expressive",
    meaning: "The language I write code, docs, and interfaces in.",
    sampleWord: "Craft",
    sampleMeaning: "Attention to detail",
  },
  {
    code: "ur",
    name: "Urdu",
    native: "اردو",
    script: "Perso-Arabic · RTL",
    dir: "rtl" as const,
    greeting: "خوش آمدید — آئیے کچھ نیا اور خوبصورت بنائیں",
    transliteration: "Khush aamdeed — aaiye kuch naya aur khoobsurat banayein",
    meaning: "Welcome — let's create something new and beautiful.",
    sampleWord: "تخلیق",
    sampleMeaning: "Creation",
  },
  {
    code: "hi",
    name: "Hindi",
    native: "हिन्दी",
    script: "Devanagari script",
    dir: "ltr" as const,
    greeting: "स्वागत है — चलिए कुछ सार्थक और नया बनाएँ",
    transliteration: "Swagat hai — chaliye kuch sarthak aur naya banayein",
    meaning: "Welcome — let's build something meaningful and new.",
    sampleWord: "रचनात्मकता",
    sampleMeaning: "Creativity",
  },
  {
    code: "ar",
    name: "Arabic",
    native: "العربية",
    script: "Arabic script · RTL",
    dir: "rtl" as const,
    greeting: "أهلاً وسهلاً — لنصنع معاً تجارب رقمية مميزة",
    transliteration: "Ahlan wa sahlan — linasna' ma'an tajarib raqmiyyah mumayyazah",
    meaning: "Welcome — let's craft distinctive digital experiences together.",
    sampleWord: "إبداع",
    sampleMeaning: "Innovation",
  },
] as const;

export const interests = [
  {
    name: "Artificial Intelligence",
    body: "Following how AI models change what one person can build, and testing that in my own projects.",
  },
  {
    name: "Web Development",
    body: "The web is still the fastest way to put an idea in front of someone. It's where I start.",
  },
  {
    name: "Creative Coding",
    body: "Code as a material: motion, type and interaction used to make something feel alive.",
  },
  {
    name: "UI/UX Design",
    body: "Interfaces that are clear first and beautiful second, and ideally both.",
  },
  {
    name: "Digital Product Development",
    body: "Taking something from a rough idea to a release that other people can install and use.",
  },
  {
    name: "Modern Website Experiences",
    body: "Sites that feel considered: fast, responsive, and with a point of view.",
  },
  {
    name: "Technology Exploration",
    body: "Trying tools, platforms and devices just to understand how they work.",
  },
  {
    name: "Prompt Engineering",
    body: "Learning to describe a problem precisely enough that an AI model becomes a real collaborator.",
  },
  {
    name: "AI-Assisted Workflows",
    body: "Combining my own judgment with AI tools to prototype, debug and learn faster.",
  },
] as const;

export const navItems = [
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
] as const;

export const resumeFiles = {
  creative: "/resume/Zobayer-Hasan-Resume-Creative.pdf",
  ats: "/resume/Zobayer-Hasan-Resume-ATS.pdf",
} as const;

export const SITE_URL = "https://zobayerh.vercel.app";
