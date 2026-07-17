import TagList from './TagList.jsx'

function ProjectCard({ project, featured }) {
  return (
    <a href={project.link || undefined} target="_blank" rel="noreferrer" className="group block">
      <img src={project.image} alt={project.title} className="w-full aspect-video object-cover rounded-lg" />
      <h4 className={`mt-4 group-hover:underline ${featured ? "text-2xl" : ""}`}>{project.title}</h4>
      <p className="mt-2">{project.desc}</p>
      <div className="mt-4">
        <TagList tags={project.tags} />
      </div>
    </a>
  )
}

export default ProjectCard
