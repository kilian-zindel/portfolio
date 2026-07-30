
type Props = {
  sectionName: string
  sectionId: string 
  isActive: boolean 
  hideOnMobile?: boolean
  ref?: React.Ref<HTMLAnchorElement>
}

const NavLink = function NavLink(
  { sectionName, sectionId, isActive, hideOnMobile, ref }: Props,
) {
  return (
    <a
      ref={ref}
      href={sectionId}
      className={`shrink-0 items-center ${hideOnMobile ? "hidden md:flex" : "flex"} ${isActive ? "text-clay-700 dark:text-clay-400" : "text-stone-700 dark:text-stone-300"}`}
    >
      {sectionName}
    </a>
  );
};

export default NavLink;
