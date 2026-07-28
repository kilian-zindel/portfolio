import TagList from "./TagList";
import type { Role } from "../data";

type Props = Role & {
  isOnly: boolean
  isLast: boolean
}

function TimelineItem({ title, dates, desc, tags, isOnly, isLast }: Props) {
  return (
    <>
      <div className="flex items-center gap-2">
        {!isOnly && (
          <div className="w-2 h-2 rounded-full bg-stone-300 dark:bg-stone-600"></div>
        )}
        <div className="w-full mr-4 flex items-end place-content-between">
          <h4>{title}</h4>
          <div className="date">{dates}</div>
        </div>
      </div>
      <div
        className={`pt-2 space-y-4 ${!isOnly ? "ml-1 pl-8" : ""} ${isOnly && desc.length > 1 ? "pl-4" : ""} ${isLast ? "" : "pb-4 border-l border-stone-300 dark:border-stone-700"}`}
      >
        {/* Description: either a paragraph or bullet points */}
        {desc.length === 1 && <p>{desc[0]}</p>}
        {desc.length > 1 && (
          <ul className="max-w-prose list-disc list-outside text-base space-y-2 leading-relaxed text-stone-700 dark:text-stone-300">
            {desc.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        )}
        <TagList tags={tags} />
      </div>
    </>
  );
}

export default TimelineItem;
