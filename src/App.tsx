import { useEffect, useRef, useState } from "react";
import { projects, experience, education } from "./data";
import NavLink from "./components/NavLink";
import TagList from "./components/TagList";
import ProjectCard from "./components/ProjectCard";
import Timeline from "./components/Timeline";

const SECTIONS = [
  { id: "home", name: "Home" },
  { id: "skills", name: "Skills", hideOnMobile: true },
  { id: "projects", name: "Projects" },
  { id: "experience", name: "Experience" },
  { id: "education", name: "Education" },
];

const SCROLL_THRESHOLD_PX = 96; // clears the sticky header; a section counts as "current" once its top scrolls above this line

function App() {
  const [activeId, setActiveId] = useState(SECTIONS[0].id);
  const [barStyle, setBarStyle] = useState({ left: 0, width: 0 });
  const [emailCopied, setEmailCopied] = useState(false);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("kilianzindel@proton.me");
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      window.location.href = "mailto:kilianzindel@proton.me";
    }
  };

  useEffect(() => {
    const lastSectionId = SECTIONS[SECTIONS.length - 1].id;
    const handleScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) {
        setActiveId(lastSectionId);
        return;
      }
      let current = SECTIONS[0].id;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= SCROLL_THRESHOLD_PX) {
          current = id;
        }
      }
      setActiveId(current);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const activeLink = linkRefs.current[activeId];
    if (activeLink && activeLink.offsetWidth > 0) {
      setBarStyle({
        left: activeLink.offsetLeft,
        width: activeLink.offsetWidth,
      });
    }
  }, [activeId]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 w-full h-16 border-b border-stone-200 dark:border-stone-700">
        <div className="h-full px-4 md:pr-12 bg-stone-100 dark:bg-stone-900 flex md:justify-between items-center">
          <div className="hidden md:flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-stone-700 dark:bg-stone-300"></div>
            <div className="text-stone-700 dark:text-stone-300">
              kilianzindel.dev
            </div>
          </div>
          <nav className="relative flex gap-4 md:gap-8 h-full items-stretch overflow-scroll scrollbar-none">
            {SECTIONS.map(({ id, name, hideOnMobile }) => (
              <NavLink
                key={id}
                ref={(el) => {
                linkRefs.current[id] = el;
              }}
                sectionName={name}
                sectionId={`#${id}`}
                isActive={activeId === id}
                hideOnMobile={hideOnMobile}
              />
            ))}
            <span
              className="absolute bottom-0 h-0.5 bg-clay-700 dark:bg-clay-400 transition-all duration-300"
              style={{ left: barStyle.left, width: barStyle.width }}
            />
          </nav>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pb-16 md:pb-24 space-y-16 md:space-y-24">
        {/* HOME SECTION */}
        <section id="home" className="pt-16 md:pt-24">
          <div className="space-y-2">
            <h1>Kilian Zindel</h1>
            <div className="text-xl font-medium text-stone-900 dark:text-stone-50">
              Software Engineer
            </div>
            <div className="text-sm text-stone-600 dark:text-stone-400">
              New York, NY
            </div>
          </div>
          <p className="mt-6">
            I build and ship customer-facing web apps and LLM-powered tools.
            I'm currently building a headless e-commerce store with Medusa and Next.js. I work best on small teams where I wear many hats. I like owning a problem start to finish.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            <button
              type="button"
              className="text-clay-700 dark:text-clay-400 underline"
              onClick={handleCopyEmail}
            >
              Email
            </button>
            <a
              className="text-clay-700 dark:text-clay-400 underline"
              href="https://www.linkedin.com/in/kilian-zindel-mst/"
              target="_blank"
            >
              LinkedIn
            </a>
            <a
              className="text-clay-700 dark:text-clay-400 underline"
              href="https://github.com/kilian-zindel"
              target="_blank"
            >
              GitHub
            </a>
            <a
              className="text-clay-700 dark:text-clay-400 underline"
              href="/Kilian_Zindel_Resume.pdf"
              target="_blank"
            >
              Resume
            </a>
          </div>
        </section>

        {/* SKILLS SECTION */}
        <section id="skills" className="section-block">
          <h2>Skills</h2>
          <div className="mt-6">
            <TagList
              tags={[
                "TypeScript",
                "React",
                "Next.js",
                "Node.js",
                "Python",
                "PostgreSQL",
                "Tailwind CSS",
                "LLM APIs",
              ]}
            />
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section id="projects" className="section-block">
          <h2>Projects</h2>
          <div className="mt-8 space-y-8">
            <div className="grid sm:grid-cols-2 gap-8">
              {projects.map((project) => (
                <ProjectCard key={project.title} project={project} />
              ))}
            </div>
          </div>
        </section>

        {/* EXPERIENCE SECTION */}
        <section id="experience" className="section-block">
          <h2>Experience</h2>
          <Timeline orgs={experience} />
        </section>

        {/* EDUCATION SECTION */}
        <section id="education" className="section-block">
          <h2>Education</h2>
          <Timeline orgs={education} />
        </section>
      </main>

      <div
        className={`fixed bottom-6 right-6 flex items-center gap-3 rounded-lg bg-stone-800 dark:bg-stone-200 text-stone-50 dark:text-stone-900 text-lg px-5 py-4 shadow-lg transition-all duration-300 ${emailCopied ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-2 scale-95 pointer-events-none"}`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-7 h-7 text-green-500 shrink-0"
        >
          <path
            fillRule="evenodd"
            d="M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.5-4.9z"
            clipRule="evenodd"
          />
        </svg>
        Copied to clipboard!
      </div>
    </div>
  );
}

export default App;
