import { projects, experience, education } from './data.js'
import NavLink from './components/NavLink.jsx'
import TagList from './components/TagList.jsx'
import ProjectCard from './components/ProjectCard.jsx'
import Timeline from './components/Timeline.jsx'

function App() {
  return <div className="min-h-screen">
    <header className="sticky top-0 w-full h-16 border-b border-stone-200 dark:border-stone-700">
      <div className="h-full px-4 bg-stone-100 dark:bg-stone-900 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-stone-700 dark:bg-stone-300"></div>
          <div className="text-stone-700 dark:text-stone-300">kilianzindel.dev</div>
        </div>
        <nav className="flex gap-8">
          <NavLink sectionName={"Home"} sectionId={"#home"}></NavLink>
          <NavLink sectionName={"Skills"} sectionId={"#skills"}></NavLink>
          <NavLink sectionName={"Projects"} sectionId={"#projects"}></NavLink>
          <NavLink sectionName={"Experience"} sectionId={"#experience"}></NavLink>
          <NavLink sectionName={"Education"} sectionId={"#education"}></NavLink>
        </nav>
      </div>
    </header>

    <main className="max-w-3xl mx-auto px-4 pb-16 md:pb-24 space-y-16 md:space-y-24">

      {/* HOME SECTION */}
      <section id="home" className="pt-16 md:pt-24">
        <div className="space-y-2">
          <h1>Kilian Zindel</h1>
          <div className="text-xl font-medium text-stone-900 dark:text-stone-50">Software Engineer</div>
          <div className="text-sm text-stone-600 dark:text-stone-400">New York, NY</div>
        </div>
        <p className="mt-6">Full-stack generalist (JS/Python) — 3 years shipping real tools for a small business: pricing logic, a customer-facing configurator, automated outreach. I like owning a problem start to finish.</p>
        <div className="mt-6 flex flex-wrap gap-4">
          <a className="text-clay-700 dark:text-clay-400 underline" href="mailto:kilianzindel@proton.me">Email</a>
          <a className="text-clay-700 dark:text-clay-400 underline" href="https://www.linkedin.com/in/kilian-zindel-mst/" target="_blank">LinkedIn</a>
          <a className="text-clay-700 dark:text-clay-400 underline" href="https://github.com/kilian-zindel" target="_blank">GitHub</a>
          <a className="text-clay-700 dark:text-clay-400 underline" href="#">Résumé</a>
        </div>
      </section>

      {/* SKILLS SECTION */}
      <section id="skills" className="section-block">
        <h2>Skills</h2>
        <div className="mt-6">
          <TagList tags={["Python", "JavaScript", "HTML/CSS", "React", "SQL", "MongoDB", "RESTful APIs"]} />
        </div>
      </section>

      {/* PROJECTS SECTION */}
      <section id="projects" className="section-block">
        <h2>Projects</h2>
        <div className="mt-8 space-y-8">
          <div className="grid sm:grid-cols-2 gap-8">
            {projects.map((project) => <ProjectCard key={project.title} project={project} />)}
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
  </div>
}

export default App
