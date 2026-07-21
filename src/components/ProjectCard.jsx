import TagList from './TagList.jsx';
import { useEffect, useRef, useState } from 'react';

const FRAME_INTERVAL_MS = 150;

function ProjectCard({ project, featured }) {

  const intervalRef = useRef(null);
  const [frameIndex, setFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [framesLoaded, setFramesLoaded] = useState(false);

  useEffect(() => {
    setFramesLoaded(false);
    let cancelled = false;
    const loads = project.frames.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = resolve;
          img.onerror = resolve;
          img.src = src;
        })
    );
    Promise.all(loads).then(() => {
      if (!cancelled) setFramesLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, [project.frames]);

  const startFrames = () => {
    if (!framesLoaded) return;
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
      onMouseEnter={startFrames}
      onMouseLeave={stopFrames}
      onTouchStart={startFrames}
      onTouchEnd={stopFrames}
    >
      <img
        src={isPlaying ? project.frames[frameIndex] : project.image}
        alt={project.title}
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
