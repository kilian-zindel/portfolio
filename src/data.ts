import productConfiguratorImg from "./assets/product_configurator_demo.webp";
import alexPortfolioImg from "./assets/alex_portfolio.webp";
import alpSummerImg from "./assets/alp_summer.webp";

export type Project = {
  title: string;
  desc: string;
  tags: string[];
  image: string;
  frames: string[];
  link?: string;
}

export type Role = {
  title: string;
  dates: string;
  desc: string[];
  tags: string[];
}

export type Org = {
  org: string;
  location: string;
  roles: Role[];
}

const productConfiguratorFrameModules = import.meta.glob<string>(
  "./assets/product_configurator_img_seq/*.webp",
  { eager: true, import: "default" },
);
const productConfiguratorFrames = Object.keys(productConfiguratorFrameModules)
  .sort()
  .map((path) => productConfiguratorFrameModules[path]);

const alexPortfolioFrameModules = import.meta.glob<string>(
  "./assets/alex_portfolio_img_seq/*.webp",
  { eager: true, import: "default" },
);
const alexPortfolioFrames = Object.keys(alexPortfolioFrameModules)
  .sort()
  .map((path) => alexPortfolioFrameModules[path]);

const alpSummerFrameModules = import.meta.glob<string>(
  "./assets/alp_summer_img_seq/*.webp",
  { eager: true, import: "default" },
);
const alpSummerFrames = Object.keys(alpSummerFrameModules)
  .sort()
  .map((path) => alpSummerFrameModules[path]);

export const projects: Project[] = [
  {
    title: "Alp Summer",
    desc: "A game inspired by my hometown in Switzerland.",
    tags: ["JavaScript", "HTML/CSS", "Claude Code"],
    image: alpSummerImg,
    frames: alpSummerFrames,
    link: "https://kilianzindel.dev/alpsummer/",
  },
  {
    title: "Product Configurator",
    desc: "Mobile-first rebuild of a customer-facing 3D product configurator with live pricing and automated quote emails.",
    tags: ["JavaScript", "HTML/CSS", "Wix/Velo API", "REST APIs"],
    image: productConfiguratorImg,
    frames: productConfiguratorFrames,
    link: "https://symbconfiguratordemo.netlify.app/",
  },
  {
    title: "Ceramic Artist Portfolio",
    desc: "A portfolio site for my friend Alex and her ceramics.",
    tags: ["JavaScript", "HTML/CSS", "Python"],
    image: alexPortfolioImg,
    frames: alexPortfolioFrames,
    link: "https://alexceramics.art",
  },
  // {
  //   title: "React.js Portfolio Case Study",
  //   desc: "This portfolio was built with React.js and TailwindCSS, hosted on netlify.",
  //   tags: ["JavaScript", "React.js", "TailwindCSS"],
  //   image: alexPortfolioImg,
  //   link: "https://alexceramics.art",
  // },
];

export const experience: Org[] = [
  {
    org: "Contract",
    location: "Remote",
    roles: [
      {
        title: "Freelance Full-Stack Engineer",
        dates: "Jun 2026 - Present",
        desc: [
          "Building a headless e-commerce store with Medusa: a Node.js and TypeScript backend on PostgreSQL, with a Next.js and React.js storefront styled with Tailwind CSS.",
        ],
        tags: [
          "TypeScript",
          "React.js",
          "Next.js",
          "Node.js",
          "PostgreSQL",
          "Tailwind CSS",
          "Medusa",
        ],
      },
      {
        title: "Freelance Web Developer",
        dates: "Apr - May 2026",
        desc: [
          "Delivered Webflow updates for a small business client, including custom code changes to an existing component, on a compressed timeline.",
        ],
        tags: ["Webflow", "JavaScript"],
      },
    ],
  },
  {
    org: "Symbiotic Aquaponic",
    location: "McAlester, OK (Remote)",
    roles: [
      {
        title: "Software Engineer",
        dates: "Aug 2025 - Present",
        desc: [
          "Rebuilt the customer product configurator as a mobile-first v2 after diagnosing v1's mobile usability failure; leadership then asked for a repeat build for a second project.",
          "Built a shipping/install cost estimator using the TomTom and FreightQuote APIs to compare delivery distance and carrier pricing.",
          "Building a Python tool that uses an LLM API to find and compile sales-outreach contacts from school websites.",
        ],
        tags: ["React.js", "TypeScript", "Python", "REST APIs", "LLM APIs"],
      },
      {
        title: "SWE Intern (II)",
        dates: "Summer 2024",
        desc: [
          "Shipped the customer product configurator (v1) via Wix's Velo API (live 3D preview, real-time pricing, automated quote emails), while maintaining the company's broader Wix site.",
        ],
        tags: ["JavaScript", "HTML/CSS", "Wix/Velo"],
      },
      {
        title: "SWE Intern (I)",
        dates: "Summer 2023",
        desc: [
          "Spotted inconsistencies across manual price quotes and built an automated quoting tool: ~8 options mapped to line-item pricing via conditional rules.",
          "Spent ~2 weeks learning React Native to prototype a food-barcode scanner for reducing food waste; shelved after finding no public U.S. UPC database existed to support it.",
        ],
        tags: ["JavaScript", "Excel", "React Native"],
      },
    ],
  },
  {
    org: "Missouri University of Science and Technology, Biology Dept.",
    location: "Rolla, MO",
    roles: [
      {
        title: "Student Researcher",
        dates: "Jul 2024 - May 2025",
        desc: [
          "Migrated years of sleep-study data from inconsistent spreadsheets into a structured PostgreSQL database, writing Python scripts to clean and normalize malformed data before import.",
          "Automated a pipeline (ORCID, PubMed, NIH Reporter APIs) to compile ~700 candidate contacts for the department's chair search.",
        ],
        tags: ["Python", "PostgreSQL", "REST APIs"],
      },
    ],
  },
  {
    org: "St. Louis Community College, Academic Support Center",
    location: "St. Louis, MO",
    roles: [
      {
        title: "Math & Physics Tutor",
        dates: "Jan 2020 - May 2021",
        desc: [
          "Led individual and group tutoring sessions in math and physics, including 14 Supplemental Instruction sessions for Precalculus students, coaching them on study strategies and exam prep.",
        ],
        tags: ["Teaching", "Mentorship"],
      },
    ],
  },
];

export const education: Org[] = [
  {
    org: "Missouri University of Science and Technology",
    location: "Rolla, MO",
    roles: [
      {
        title: "B.S. Computer Science",
        dates: "May 2025",
        desc: [
          "Minor in Bioinformatics. Scored ~90th percentile on the program's end-of-degree CS assessment. Coursework weighted toward math and computer engineering.",
        ],
        tags: [
          "Data Structures (C++)",
          "Advanced Algorithms",
          "Embedded Systems (C/Assembly)",
          "Intro to AI",
        ],
      },
    ],
  },
];
