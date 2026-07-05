import './App.css'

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
  return (
    <div>
      {/* Role Head: Job Title and Dates */}
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-stone-300 dark:bg-stone-600"></div>
        <div className="w-full mr-4 flex items-end place-content-between">
          <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-50">{role}</h3>
          <p className="text-sm text-stone-600 dark:text-stone-400">{dates}</p>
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
    </div>
  )
}

function App() {
  return <div className="min-h-screen bg-stone-100 dark:bg-stone-900">
    <header className="sticky top-0 w-full h-16 border-b border-stone-200 dark:border-stone-700">
      <div className="h-full px-4 bg-stone-100 dark:bg-stone-900 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-stone-700 dark:bg-stone-300"></div>
          <p className="text-stone-700 dark:text-stone-300">kilianzindel.dev</p>
        </div>
        <nav className="flex gap-8">
          <NavLink sectionName={"Home"} sectionId={"#home"}></NavLink>
          <NavLink sectionName={"Skills"} sectionId={"#skills"}></NavLink>
          <NavLink sectionName={"Projects"} sectionId={"#projects"}></NavLink>
          <NavLink sectionName={"Experience"} sectionId={"#experience"}></NavLink>
          <NavLink sectionName={"Education"} sectionId={"#education"}></NavLink>
          <NavLink sectionName={"About"} sectionId={"#about"}></NavLink>
        </nav>
      </div>
    </header>
    <div className="max-w-3xl mx-auto px-4 pb-16 md:pb-24 space-y-16 md:space-y-24">
      <section id="home" className="pt-16 md:pt-24">
        <div className="space-y-2">
          <h1 className="text-5xl font-bold leading-tight text-stone-900 dark:text-stone-50">Kilian Zindel</h1>
          <p className="text-xl font-medium text-stone-900 dark:text-stone-50">Software Engineer</p>
          <p className="text-sm text-stone-600 dark:text-stone-400">New York, NY</p>
        </div>
        <p className="mt-6 max-w-prose text-base text-stone-700 dark:text-stone-300">Full-stack generalist (JS/Python) — 3 years shipping real tools for a small business: pricing logic, a customer-facing configurator, automated outreach. I like owning a problem start to finish.</p>
        <div className="mt-6 flex flex-wrap gap-4">
          <a className="text-clay-700 dark:text-clay-400 underline" href="mailto:kilianzindel@proton.me">Email</a>
          <a className="text-clay-700 dark:text-clay-400 underline" href="https://www.linkedin.com/in/kilian-zindel-mst/">LinkedIn</a>
          <a className="text-clay-700 dark:text-clay-400 underline" href="https://github.com/kilian-zindel">GitHub</a>
          <a className="text-clay-700 dark:text-clay-400 underline" href="#">Résumé</a>
        </div>
      </section>
      <section id="skills" className="border-t border-stone-200 dark:border-stone-700 pt-8">
        <h2 className="text-3xl font-semibold text-stone-900 dark:text-stone-50">Skills</h2>
        <div className="mt-6">
          <TagList tags={["JavaScript", "React", "Python", "Tailwind CSS", "SQL", "MongoDB", "HTML/CSS", "RESTful APIs", "Claude Code"]} />
        </div>
      </section>
      <section id="about" className="border-t border-stone-200 dark:border-stone-700 pt-8">
        <div className="space-y-8">
          <h2 className="text-3xl font-semibold text-stone-900 dark:text-stone-50">About</h2>
          <p className="max-w-prose text-base text-stone-700 dark:text-stone-300">Full-stack generalist who ended up that way by necessity: three years at a small aquaponics manufacturer meant being the only engineer in the room, so I've built whatever the problem needed — a pricing-logic tool, a customer-facing 3D product configurator, a shipping-cost estimator, and now an LLM-based outreach tool. I like taking a messy manual process (a pile of inconsistent Excel quotes, years of ungoverned research spreadsheets) and turning it into something structured that people actually rely on.</p>
          <p className="max-w-prose text-base text-stone-700 dark:text-stone-300">Based in New York. B.S. Computer Science with a minor in Bioinformatics from Missouri University of Science and Technology.</p>
        </div>
      </section>
      <section id="experience" className="border-t border-stone-200 dark:border-stone-700 pt-8">
        <h2 className="text-3xl font-semibold text-stone-900 dark:text-stone-50">Experience</h2>
        {/* <div className="flex gap-1 items-end">
          <p className="text-2xl font-semibold text-stone-600 dark:text-stone-400">II.</p>
          <h2 className="text-3xl font-semibold text-stone-900 dark:text-stone-50">Experience</h2>
        </div> */}
 

        {/* Work History Timeline */}
         <p className="mt-8 text-base font-medium text-clay-700 dark:text-clay-400">
          Symbiotic Aquaponic <span className="font-normal text-stone-500 dark:text-stone-400">· McAlester, OK (Remote)</span>
        </p>
        <div className="mt-6 mx-2">
          <Role
            role="Software Engineer"
            dates="Aug 2025 - Present"
            bullets={[
              "Rebuilt the customer product configurator as a mobile-first v2 after diagnosing v1's mobile usability failure; leadership then asked for a repeat build for a second project.",
              "Built a shipping/install cost estimator using the TomTom and FreightQuote APIs to compare delivery distance and carrier pricing.",
              "Building an LLM-based tool with Claude Code to compile sales-outreach contacts from school websites.",
            ]}
            tags={["JavaScript", "Python", "RESTful APIs", "Claude Code"]}
          />
          <Role
            role="Software Engineering Intern (II)"
            dates="Summer 2024"
            bullets={[
              "Shipped the customer product configurator (v1) via Wix's Velo API (live 3D preview, real-time pricing, automated quote emails), while maintaining the company's broader Wix site.",
            ]}
            tags={["JavaScript", "HTML/CSS", "Wix/Velo"]}
          />
          <Role
            role="Software Engineering Intern (I)"
            dates="Summer 2023"
            bullets={[
              "Spotted inconsistencies across manual price quotes and built an automated quoting tool: ~8 options mapped to line-item pricing via conditional rules.",
              "Spent ~2 weeks learning React Native to prototype a food-barcode scanner for reducing food waste; shelved after finding no public U.S. UPC database existed to support it.",
            ]}
            tags={["JavaScript", "Excel", "React Native"]}
            isLast
          />
        </div>

        <p className="mt-10 text-base font-medium text-clay-700 dark:text-clay-400">
          Contract <span className="font-normal text-stone-500 dark:text-stone-400">· Remote</span>
        </p>
        <div className="mt-6 mx-2">
          <Role
            role="Freelance Web Developer"
            dates="Apr - May 2026"
            bullets={[
              "Delivered Webflow updates for a small business client, including custom code changes to an existing component, on a compressed timeline — managing an unfamiliar platform under time pressure.",
            ]}
            tags={["Webflow", "JavaScript"]}
            isLast
          />
        </div>

        <p className="mt-10 text-base font-medium text-clay-700 dark:text-clay-400">
          Missouri University of Science and Technology, Biology Dept. <span className="font-normal text-stone-500 dark:text-stone-400">· Rolla, MO</span>
        </p>
        <div className="mt-6 mx-2">
          <Role
            role="Student Researcher"
            dates="Jul 2024 - May 2025"
            bullets={[
              "Migrated years of sleep-study data from inconsistent spreadsheets into a structured PostgreSQL database, writing Python scripts to clean and normalize malformed data before import.",
              "Automated a pipeline (ORCID, PubMed, NIH Reporter APIs) to compile ~700 candidate contacts for the department's chair search.",
            ]}
            tags={["Python", "PostgreSQL", "RESTful APIs"]}
            isLast
          />
        </div>

        <p className="mt-10 text-base font-medium text-clay-700 dark:text-clay-400">
          St. Louis Community College, Academic Support Center <span className="font-normal text-stone-500 dark:text-stone-400">· St. Louis, MO</span>
        </p>
        <div className="mt-6 mx-2">
          <Role
            role="Math and Physics Tutor"
            dates="Jan 2020 - May 2021"
            bullets={[
              "Led individual and group tutoring sessions in math and physics, including 14 Supplemental Instruction sessions for Precalculus students, coaching them on study strategies and exam prep.",
            ]}
            tags={["Teaching", "Mentorship"]}
            isLast
          />
        </div>
      </section>
    </div>
  </div>
}

export default App
