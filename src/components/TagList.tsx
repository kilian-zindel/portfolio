
type Props = {
  tags: string[]
}

function TagList({ tags }: Props) {
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li
          key={tag}
          className="p-1 text-sm rounded-sm bg-clay-700/10 text-clay-700 dark:bg-clay-400/10 dark:text-clay-400"
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

export default TagList;
