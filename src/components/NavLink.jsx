function NavLink({ sectionName, sectionId }) {
  return <a href={sectionId} className="text-stone-700 dark:text-stone-300">{sectionName}</a>
}

export default NavLink
