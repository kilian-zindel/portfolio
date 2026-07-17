import TagList from './TagList.jsx';
import { useRef } from 'react';

function ProjectCard({ project, featured }) {

  const videoRef = useRef(null);

  return (
    <a 
      href={project.link || undefined} 
      target="_blank" 
      rel="noreferrer" 
      className="group block"
      onMouseEnter={() => videoRef.current.play()}
      onMouseLeave={() => videoRef.current.pause()}
    >
      <video 
        src={project.video}
        poster={project.image}
        ref={videoRef} 
        muted 
        loop 
        playsInline
        className="w-full aspect-video object-cover rounded-lg" 
      /> 
      <h4 className={`mt-4 group-hover:underline ${featured ? "text-2xl" : ""}`}>{project.title}</h4>
      <p className="mt-2">{project.desc}</p>
      <div className="mt-4">
        <TagList tags={project.tags} />
      </div>
    </a>
  )
}

export default ProjectCard
