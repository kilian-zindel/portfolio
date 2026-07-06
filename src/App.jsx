import './App.css'
import { Fragment } from 'react'
import { experience, education } from './data.js'

function NavLink({sectionName, sectionId}) {
  return <a href={sectionId} className="text-stone-700 dark:text-stone-300">{sectionName}</a>
}

function TagList({ tags }) {
  return (
    <ul className="flex flex-wrap gap-2">
      { tags.map((tag) => <li key={tag} className="p-1 text-sm rounded-sm bg-clay-700/10 text-clay-700 dark:bg-clay-400/10 dark:text-clay-400">{tag}</li>) }
    </ul>
  )
}

function Role({role, dates, bullets, tags, isLast}){
  return <>
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 rounded-full bg-stone-300 dark:bg-stone-600"></div>
      <div className="w-full mr-4 flex items-end place-content-between">
        <h4>{role}</h4>
        <div className="date">{dates}</div>
      </div>
    </div>
    {/* Bullet Points and Tags */}
    <div className={`ml-1 pl-8 pt-2 space-y-4 border-l border-stone-300 dark:border-stone-700 ${isLast ? "" : "pb-4"}`}>
      {/* Bullet Point List */}
      <ul className="max-w-prose list-disc list-outside text-base space-y-2 leading-relaxed text-stone-700 dark:text-stone-300">
        { bullets.map((bullet, i) => <li key={i}>{bullet}</li>) }
      </ul>
      <TagList tags={tags} />
    </div>
  </>
}

function Certification({title, dates, desc, tags, isLast}){
  return <>
    <div className="flex items-center gap-2">
      <div className="w-2 h-2 rounded-full bg-stone-300 dark:bg-stone-600"></div>
      <div className="w-full mr-4 flex items-end place-content-between">
        <h4>{title}</h4>
        <div className="date">{dates}</div>
      </div>
    </div>
    <div className={`ml-1 pl-8 pt-2 space-y-4 border-l border-stone-300 dark:border-stone-700 ${isLast ? "" : "pb-4"}`}>
      <p>{desc}</p>
      <TagList tags={tags} /> 
    </div>
  </>
}

function App() {
  return <div className="min-h-screen bg-stone-100 dark:bg-stone-900">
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
      <section id="home" className="pt-16 md:pt-24">
        <div className="space-y-2">
          <h1>Kilian Zindel</h1>
          <div className="text-xl font-medium text-stone-900 dark:text-stone-50">Software Engineer</div>
          <div className="text-sm text-stone-600 dark:text-stone-400">New York, NY</div>
        </div>
        <p className="mt-6">Full-stack generalist (JS/Python) — 3 years shipping real tools for a small business: pricing logic, a customer-facing configurator, automated outreach. I like owning a problem start to finish.</p>
        <div className="mt-6 flex flex-wrap gap-4">
          <a className="text-clay-700 dark:text-clay-400 underline" href="mailto:kilianzindel@proton.me">Email</a>
          <a className="text-clay-700 dark:text-clay-400 underline" href="https://www.linkedin.com/in/kilian-zindel-mst/">LinkedIn</a>
          <a className="text-clay-700 dark:text-clay-400 underline" href="https://github.com/kilian-zindel">GitHub</a>
          <a className="text-clay-700 dark:text-clay-400 underline" href="#">Résumé</a>
        </div>
      </section>

      <section id="skills" className="section-block">
        <h2>Skills</h2>
        <div className="mt-6">
          <TagList tags={["Python", "JavaScript", "HTML/CSS", "React", "SQL", "MongoDB", "RESTful APIs", "Claude Code"]} />
        </div>
      </section>

      <section id="projects" className="section-block">
        <h2>Projects</h2>
      </section>
      <section id="experience" className="section-block">
        <h2>Experience</h2>
        { // Work History Timeline 
          experience.map((org, i) => (
            <Fragment key={i}>
              <h3 className="mt-10">
                {org.org} <span className="location">{org.location}</span>
              </h3>
              <div className="mt-6 mx-2">
                {org.roles.map((role, j) => (
                  <Role
                    key={role.title}
                    role={role.title}
                    dates={role.dates}
                    bullets={role.bullets}
                    tags={role.tags}
                    isLast={j === org.roles.length - 1}
                  />
                ))}
              </div>
            </Fragment>
          ))
        }
      </section>
      
      <section id="education" className="section-block">
        <h2>Education</h2>
        { // Education Timeline
          education.map((org, i) => (
            <Fragment key={i}>
              <h3 className="mt-10">
                {org.org} <span className="location">{org.location}</span>
              </h3>
              <div className="mt-6">
                { org.certifications.map((cert, j) => (
                  <Certification
                    key={cert.title}
                    title={cert.title}
                    dates={cert.dates}
                    desc={cert.desc}
                    tags={cert.tags}
                    isLast={j === org.certifications.length - 1}
                  />
                ))}
              </div>
            </Fragment>
          ))
        }
      </section>
    </main>
  </div>
}

export default App
