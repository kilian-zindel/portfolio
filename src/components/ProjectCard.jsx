import TagList from './TagList.jsx';
import { useRef, useState } from 'react';

const FRAME_INTERVAL_MS = 150;

function ProjectCard({ project, featured }) {

  const videoRef = useRef(null);
  const intervalRef = useRef(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const hasFrames = project.frames && project.frames.length > 0;

  const startFrames = () => {
    clearInterval(intervalRef.current);
    setFrameIndex(0);
    setIsPlaying(true);
    intervalRef.current = setInterval(() => {
      setFrameIndex((i) => (i + 1) % project.frames.length);
    }, FRAME_INTERVAL_MS);
  };

  const stopFrames = () => {
    clearInterval(intervalRef.current);
    setIsPlaying(false);
  };

  return (
    <a
      href={project.link || undefined}
      target="_blank"
      rel="noreferrer"
      className="group block"
      onMouseEnter={() => (hasFrames ? startFrames() : videoRef.current.play())}
      onMouseLeave={() => (hasFrames ? stopFrames() : videoRef.current.pause())}
    >
      {hasFrames ? (
        <img
          src={isPlaying ? project.frames[frameIndex] : project.image}
          alt={project.title}
          className="w-full aspect-video object-cover rounded-lg"
        />
      ) : (
        <video
          src={project.video}
          poster={project.image}
          ref={videoRef}
          muted
          loop
          playsInline
          className="w-full aspect-video object-cover rounded-lg"
        />
      )}
      <h4 className={`mt-4 group-hover:underline ${featured ? "text-2xl" : ""}`}>{project.title}</h4>
      <p className="mt-2">{project.desc}</p>
      <div className="mt-4">
        <TagList tags={project.tags} />
      </div>
    </a>
  )
}

export default ProjectCard
